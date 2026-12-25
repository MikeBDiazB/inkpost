const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const HttpError = require("./HttpError");

const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// The extension comes from the first bytes of the file, not from the name or type the browser sends.
const imageExtension = (data) => {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (data.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
};

const saveImage = async (file, maxBytes) => {
  if (Array.isArray(file)) throw new HttpError("Choose a single image.", 422);
  if (file.size > maxBytes) {
    throw new HttpError(`The image is too big. The limit is ${maxBytes / 1000} KB.`, 422);
  }
  const extension = imageExtension(file.data);
  if (!extension) throw new HttpError("The image must be a JPG, PNG or WebP file.", 422);

  const filename = `${randomUUID()}.${extension}`;
  await file.mv(path.join(UPLOADS_DIR, filename));
  return filename;
};

const deleteImage = async (filename) => {
  if (filename) await fs.promises.rm(path.join(UPLOADS_DIR, filename), { force: true });
};

module.exports = { UPLOADS_DIR, saveImage, deleteImage };
