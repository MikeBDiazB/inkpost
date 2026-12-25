const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const bcrypt = require("bcryptjs");
const Image = require("../models/imageModel");
const Post = require("../models/postModel");
const User = require("../models/userModel");
const { isDemo } = require("../utils/demo");
const { authors, posts, password } = require("./data");

const HOUR = 60 * 60 * 1000;

// Fills an empty database with sample authors and posts. Returns false if it already had users.
const addSamples = async () => {
  if (await User.exists({})) return false;

  // On a public demo nobody can log in as a sample author.
  const hash = await bcrypt.hash(isDemo() ? randomUUID() : password, 10);
  const users = await User.create(
    authors.map((author, index) => ({ ...author, password: hash, posts: posts.filter((post) => post.author === index).length }))
  );

  for (const { author, image, hoursAgo, ...post } of posts) {
    const data = fs.readFileSync(path.join(__dirname, "images", image));
    const { _id: thumbnail } = await Image.create({ data, type: "image/webp" });
    await Post.create({ ...post, thumbnail, creator: users[author]._id, createdAt: new Date(Date.now() - hoursAgo * HOUR) });
  }
  return true;
};

module.exports = addSamples;
