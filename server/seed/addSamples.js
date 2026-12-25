const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const bcrypt = require("bcryptjs");
const { Types } = require("mongoose");
const Image = require("../models/imageModel");
const Post = require("../models/postModel");
const User = require("../models/userModel");
const { isDemo } = require("../utils/demo");
const { authors, posts, password } = require("./data");

const HOUR = 60 * 60 * 1000;
const DUPLICATE_KEY = 11000;

// Every sample keeps the same id wherever it is added, so it is never added twice.
const sampleId = (index) => new Types.ObjectId(String(index + 1).padStart(24, "0"));

const addIfMissing = async (Model, filter, fields) => {
  try {
    await Model.updateOne(filter, { $setOnInsert: fields }, { upsert: true, timestamps: false });
  } catch (error) {
    if (error.code !== DUPLICATE_KEY) throw error; // Another server has just added it.
  }
};

/* Adds the sample authors and posts that are missing. Several servers can run it at the same time,
   as happens on Vercel, and a run that was cut short is completed by the next one. */
const addSamples = async () => {
  const ids = posts.map((_, index) => sampleId(index));
  if ((await Post.countDocuments({ _id: { $in: ids } })) === posts.length) return;

  await User.init(); // The unique email has to be in place before adding authors.
  // On a public demo nobody can log in as a sample author.
  const hash = await bcrypt.hash(isDemo() ? randomUUID() : password, 10);
  const creators = await Promise.all(
    authors.map(async ({ name, email }, index) => {
      const count = posts.filter((post) => post.author === index).length;
      await addIfMissing(User, { email }, { name, password: hash, posts: count });
      return User.findOne({ email });
    })
  );

  await Promise.all(
    posts.map(async ({ author, image, hoursAgo, ...post }, index) => {
      const _id = ids[index];
      const data = await fs.promises.readFile(path.join(__dirname, "images", image));
      const createdAt = new Date(Date.now() - hoursAgo * HOUR);
      await addIfMissing(Image, { _id }, { data, type: "image/webp" });
      await addIfMissing(Post, { _id }, { ...post, thumbnail: _id, creator: creators[author]._id, createdAt, updatedAt: createdAt });
    })
  );
};

module.exports = addSamples;
