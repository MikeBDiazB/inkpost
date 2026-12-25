// Fills an empty database with sample authors and posts, so the app has something to show.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Post = require("../models/postModel");
const User = require("../models/userModel");
const { UPLOADS_DIR } = require("../utils/images");
const { authors, posts, password } = require("./data");

const HOUR = 60 * 60 * 1000;

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (await User.exists({})) throw new Error("The database already has users. The seed only runs on an empty one.");

  const hash = await bcrypt.hash(password, 10);
  const users = await User.create(
    authors.map((author, index) => ({ ...author, password: hash, posts: posts.filter((post) => post.author === index).length }))
  );

  await Post.create(
    posts.map(({ author, image, hoursAgo, ...post }) => {
      const thumbnail = `seed-${image}`;
      fs.copyFileSync(path.join(__dirname, "images", image), path.join(UPLOADS_DIR, thumbnail));
      return { ...post, thumbnail, creator: users[author]._id, createdAt: new Date(Date.now() - hoursAgo * HOUR) };
    })
  );

  console.log(`Added ${users.length} authors and ${posts.length} posts. Log in as ${authors[0].email} / ${password}`);
};

seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
