const Image = require("../models/imageModel");
const HttpError = require("./HttpError");

const MAX_TEMPORARY_IMAGES = 150; // Keeps a public demo inside a small free database.

// The type comes from the first bytes of the file, not from the name or type the browser sends.
const imageType = (data) => {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (data.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
};

const saveImage = async (file, maxBytes, expiresAt) => {
  if (Array.isArray(file)) throw new HttpError("Choose a single image.", 422);
  if (file.size > maxBytes) {
    throw new HttpError(`The image is too big. The limit is ${maxBytes / 1000} KB.`, 422);
  }
  const type = imageType(file.data);
  if (!type) throw new HttpError("The image must be a JPG, PNG or WebP file.", 422);
  if (expiresAt && (await Image.countDocuments({ expiresAt: { $exists: true } })) >= MAX_TEMPORARY_IMAGES) {
    throw new HttpError("The demo is full right now. Try again tomorrow.", 503);
  }

  const image = await Image.create({ data: file.data, type, expiresAt });
  return image._id;
};

const deleteImage = (id) => Image.deleteOne({ _id: id });

module.exports = { saveImage, deleteImage };
