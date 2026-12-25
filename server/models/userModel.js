const { Schema, model } = require("mongoose");
const { expiresAt } = require("../utils/demo");

const userSchema = new Schema({
  name: { type: String, required: [true, "Enter your name."], trim: true, maxlength: 60 },
  email: {
    type: String,
    required: [true, "Enter your email."],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email."],
  },
  password: { type: String, required: true, select: false },
  avatar: { type: Schema.Types.ObjectId, ref: "Image" },
  posts: { type: Number, default: 0 },
  expiresAt,
});

module.exports = model("User", userSchema);
