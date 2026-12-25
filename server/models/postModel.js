const { Schema, model } = require("mongoose");
const { expiresAt } = require("../utils/demo");

const CATEGORIES = [
  "Agriculture",
  "Business",
  "Education",
  "Entertainment",
  "Art",
  "Investment",
  "Uncategorized",
  "Weather",
];

const postSchema = new Schema(
  {
    title: { type: String, required: [true, "Enter a title."], trim: true, maxlength: [120, "Keep the title under 120 characters."] },
    category: { type: String, required: [true, "Choose a category."], enum: { values: CATEGORIES, message: "Choose a category from the list." } },
    description: { type: String, required: [true, "Write the post."], trim: true, minlength: [12, "The post needs at least 12 characters."] },
    creator: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    thumbnail: { type: Schema.Types.ObjectId, ref: "Image", required: true },
    expiresAt,
  },
  { timestamps: true }
);

module.exports = model("Post", postSchema);
