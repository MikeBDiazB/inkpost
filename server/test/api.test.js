// Runs the API against a real MongoDB. Set TEST_MONGO_URI to use a different one.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "test-secret";
process.env.UPLOADS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "blogspot-"));
const app = require("../app");

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const uploads = () => fs.readdirSync(process.env.UPLOADS_DIR).length;

let server, base;
const call = async (method, url, { token, json, form } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  const res = await fetch(base + url, { method, headers, body: json ? JSON.stringify(json) : form });
  return { status: res.status, body: await res.json() };
};
const postForm = (fields = {}, image = PNG) => {
  const form = new FormData();
  const values = { title: "First post", category: "Business", description: "Long enough to be a post.", ...fields };
  Object.entries(values).forEach(([key, value]) => form.append(key, value));
  if (image) form.append("thumbnail", new Blob([image], { type: "image/png" }), "photo.png");
  return form;
};
const newUser = async (name) => {
  const email = `${name}@example.com`;
  await call("POST", "/users/register", { json: { name, email, password: "secret1", password2: "secret1" } });
  return (await call("POST", "/users/login", { json: { email, password: "secret1" } })).body;
};

before(async () => {
  await mongoose.connect(process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/blogspot-test");
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
  fs.rmSync(process.env.UPLOADS_DIR, { recursive: true });
});

test("registration rejects weak, mismatched and repeated data", async () => {
  const user = { name: "Ana", email: "ana@example.com", password: "secret1", password2: "secret1" };
  assert.equal((await call("POST", "/users/register", { json: { ...user, password: "123", password2: "123" } })).status, 422);
  assert.equal((await call("POST", "/users/register", { json: { ...user, password2: "other12" } })).status, 422);
  assert.equal((await call("POST", "/users/register", { json: user })).status, 201);
  assert.equal((await call("POST", "/users/register", { json: { ...user, email: "ANA@example.com" } })).status, 422);
});

test("login fails the same way for a wrong password and an unknown email", async () => {
  const wrong = await call("POST", "/users/login", { json: { email: "ana@example.com", password: "nope12" } });
  const unknown = await call("POST", "/users/login", { json: { email: "nobody@example.com", password: "nope12" } });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong, unknown);
  assert.equal((await call("POST", "/users/login", { json: { email: { $gt: "" }, password: { $gt: "" } } })).status, 422);
});

test("public user data never includes the email or the password", async () => {
  const { body } = await call("GET", "/users");
  assert.deepEqual(Object.keys(body[0]).sort(), ["_id", "name", "posts"]);
});

test("only the author can edit or delete a post", async () => {
  const owner = await newUser("owner");
  const other = await newUser("other");
  assert.equal((await call("POST", "/posts", { form: postForm() })).status, 401);

  const { status, body: post } = await call("POST", "/posts", { token: owner.token, form: postForm() });
  assert.equal(status, 201);
  assert.equal((await call("GET", `/users/${owner.id}`)).body.posts, 1);

  assert.equal((await call("PATCH", `/posts/${post._id}`, { token: other.token, form: postForm() })).status, 403);
  assert.equal((await call("DELETE", `/posts/${post._id}`, { token: other.token })).status, 403);

  const files = uploads();
  const edited = await call("PATCH", `/posts/${post._id}`, { token: owner.token, form: postForm({ title: "New title" }) });
  assert.equal(edited.body.title, "New title");
  assert.equal(uploads(), files, "the old image is replaced, not kept");

  assert.equal((await call("DELETE", `/posts/${post._id}`, { token: owner.token })).status, 200);
  assert.equal(uploads(), files - 1);
  assert.equal((await call("GET", `/posts/${post._id}`)).status, 404);
  assert.equal((await call("GET", `/users/${owner.id}`)).body.posts, 0);
});

test("a rejected post leaves no image behind", async () => {
  const { token } = await newUser("careful");
  const files = uploads();
  assert.equal((await call("POST", "/posts", { token, form: postForm({ category: "Nope" }) })).status, 422);
  assert.equal((await call("POST", "/posts", { token, form: postForm({}, null) })).status, 422);
  assert.equal((await call("POST", "/posts", { token, form: postForm({}, Buffer.from("<script>")) })).status, 422);
  assert.equal(uploads(), files);
});

test("the profile changes only with the current password", async () => {
  const { token } = await newUser("editor");
  const change = { name: "Editor", email: "editor@example.com" };
  assert.equal((await call("PATCH", "/users/me", { token, json: { ...change, currentPassword: "wrong1" } })).status, 422);
  const { status, body } = await call("PATCH", "/users/me", { token, json: { ...change, currentPassword: "secret1" } });
  assert.equal(status, 200);
  assert.equal(body.name, "Editor");
  assert.equal(body.password, undefined);
});

test("unknown addresses answer 404", async () => {
  assert.equal((await call("GET", "/posts/not-an-id")).status, 404);
  assert.equal((await call("GET", "/nothing")).status, 404);
});
