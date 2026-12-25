// Runs the API against a real MongoDB. Set TEST_MONGODB_URI to use a different one.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "test-secret";
const app = require("../app");
const Image = require("../models/imageModel");
const User = require("../models/userModel");
const addSamples = require("../seed/addSamples");
const { authors, posts } = require("../seed/data");

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const uploads = () => Image.countDocuments();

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
  await mongoose.connect(process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/inkpost-test");
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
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

  const files = await uploads();
  const edited = await call("PATCH", `/posts/${post._id}`, { token: owner.token, form: postForm({ title: "New title" }) });
  assert.equal(edited.body.title, "New title");
  assert.equal(await uploads(), files, "the old image is replaced, not kept");

  assert.equal((await call("DELETE", `/posts/${post._id}`, { token: owner.token })).status, 200);
  assert.equal(await uploads(), files - 1);
  assert.equal((await call("GET", `/posts/${post._id}`)).status, 404);
  assert.equal((await call("GET", `/users/${owner.id}`)).body.posts, 0);
});

test("a rejected post leaves no image behind", async () => {
  const { token } = await newUser("careful");
  const files = await uploads();
  assert.equal((await call("POST", "/posts", { token, form: postForm({ category: "Nope" }) })).status, 422);
  assert.equal((await call("POST", "/posts", { token, form: postForm({}, null) })).status, 422);
  assert.equal((await call("POST", "/posts", { token, form: postForm({}, Buffer.from("<script>")) })).status, 422);
  assert.equal(await uploads(), files);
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

test("on a demo, only visitors see what they create, and it expires", async (t) => {
  process.env.DEMO = "true";
  t.after(() => delete process.env.DEMO);
  const visitor = await newUser("visitor");
  const { token, id } = visitor;
  const { body: post } = await call("POST", "/posts", { token, form: postForm({ title: "Private draft", category: "Art" }) });

  const day = 24 * 60 * 60 * 1000;
  assert.ok(Math.abs(new Date(post.expiresAt) - Date.now() - day) < 60_000);
  assert.ok((await Image.findById(post.thumbnail)).expiresAt);

  for (const url of ["/posts", "/posts/categories/Art", `/posts/users/${id}`]) {
    assert.equal((await call("GET", url)).body.some((p) => p._id === post._id), false, url);
    assert.equal((await call("GET", url, { token })).body.some((p) => p._id === post._id), true, url);
  }
  assert.equal((await call("GET", `/posts/${post._id}`)).status, 404);
  assert.equal((await call("GET", `/posts/${post._id}`, { token })).status, 200);
  assert.equal((await call("GET", `/users/${id}`)).status, 404);
  assert.equal((await call("GET", "/users")).body.some((user) => user._id === id), false);
});

test("the session of a deleted account stops working", async () => {
  const { token, id } = await newUser("gone");
  await mongoose.model("User").deleteOne({ _id: id });
  assert.equal((await call("GET", "/users/me", { token })).status, 401);
  assert.equal((await call("POST", "/posts", { token, form: postForm() })).status, 401);
});

test("unknown addresses answer 404", async () => {
  assert.equal((await call("GET", "/posts/not-an-id")).status, 404);
  assert.equal((await call("GET", "/nothing")).status, 404);
});

test("the samples are added once, even if several servers start together or one was cut short", async () => {
  await User.create({ ...authors[0], password: "x" }); // What an interrupted run leaves behind.
  await Promise.all(Array.from({ length: 5 }, addSamples));
  await addSamples();

  const { body } = await call("GET", "/posts");
  const titles = body.map((post) => post.title);
  posts.forEach(({ title }) => assert.equal(titles.filter((other) => other === title).length, 1));
  assert.equal(await User.countDocuments({ email: { $in: authors.map(({ email }) => email) } }), authors.length);
  assert.equal((await fetch(`${base}/images/${body.at(-1).thumbnail}`)).status, 200);
});
