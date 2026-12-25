const { Schema, model } = require("mongoose");
const { expiresAt } = require("../utils/demo");

const imageSchema = new Schema({
  data: { type: Buffer, required: true },
  type: { type: String, required: true },
  expiresAt,
});

module.exports = model("Image", imageSchema);
