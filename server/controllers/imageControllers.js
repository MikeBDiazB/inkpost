const Image = require("../models/imageModel");
const HttpError = require("../utils/HttpError");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/images/:id. An image never changes: a new one gets a new address.
const getImage = asyncHandler(async (req, res) => {
  const image = await Image.findById(req.params.id);
  if (!image) throw new HttpError("Image not found.", 404);
  res.set({
    "Content-Type": image.type,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  });
  res.send(image.data);
});

module.exports = { getImage };
