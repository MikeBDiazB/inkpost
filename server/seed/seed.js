require("dotenv").config();
const mongoose = require("mongoose");
const connectDatabase = require("../db");
const User = require("../models/userModel");
const addSamples = require("./addSamples");
const { authors, password } = require("./data");

const seed = async () => {
  await connectDatabase();
  if (await User.exists({})) return console.log("The database already has users. The seed only runs on an empty one.");
  await addSamples();
  console.log(`Samples added. Log in as ${authors[0].email} / ${password}`);
};

seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
