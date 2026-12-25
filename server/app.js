const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const upload = require("express-fileupload");

const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const { getImage } = require("./controllers/imageControllers");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(upload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }));

app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.get("/api/images/:id", getImage);
app.use("/api", notFound);

// In production the same server also delivers the built React app.
const clientBuild = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get("*", (req, res) => res.sendFile(path.join(clientBuild, "index.html")));
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
