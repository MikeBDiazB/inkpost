// Vercel runs the whole API as this one function.
const app = require("../server/app");
const connectDatabase = require("../server/db");

module.exports = async (req, res) => {
  try {
    await connectDatabase();
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    return res.status(503).json({ message: "The database is not available. Try again in a minute." });
  }
  return app(req, res);
};
