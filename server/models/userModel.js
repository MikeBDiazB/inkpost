const { Schema, model } = require("mongoose");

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
  avatar: String,
  posts: { type: Number, default: 0 },
});

module.exports = model("User", userSchema);
