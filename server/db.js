const mongoose = require("mongoose");
const { isDemo } = require("./utils/demo");

let connection;

const connect = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  if (isDemo()) await require("./seed/addSamples")();
};

// Connects once and reuses the connection. After a failure, the next call tries again.
const connectDatabase = () => {
  connection ??= connect().catch((error) => {
    connection = undefined;
    throw error;
  });
  return connection;
};

module.exports = connectDatabase;
