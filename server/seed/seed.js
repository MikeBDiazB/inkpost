require("dotenv").config();
const mongoose = require("mongoose");
const connectDatabase = require("../db");
const addSamples = require("./addSamples");
const { authors, password } = require("./data");

connectDatabase()
  .then(addSamples)
  .then((added) =>
    console.log(added ? `Samples added. Log in as ${authors[0].email} / ${password}` : "The database already has users. The seed only runs on an empty one.")
  )
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
