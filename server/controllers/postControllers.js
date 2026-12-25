const Post = require("../models/postModel");
const User = require("../models/userModel");
const HttpError = require("../utils/HttpError");
const asyncHandler = require("../utils/asyncHandler");
const { saveImage, deleteImage } = require("../utils/images");

const THUMBNAIL_LIMIT = 2_000_000;

const listPosts = (filter) => Post.find(filter).sort({ createdAt: -1 }).populate("creator", "name avatar");

const findOwnPost = async (req) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new HttpError("Post not found.", 404);
  if (post.creator.toString() !== req.user.id) throw new HttpError("Only the author can change this post.", 403);
  return post;
};

// POST /api/posts (protected)
const createPost = asyncHandler(async (req, res) => {
  const { title, category, description } = req.body;
  if (!req.files?.thumbnail) throw new HttpError("Choose an image for the post.", 422);

  const post = new Post({ title, category, description, creator: req.user.id, thumbnail: "pending" });
  await post.validate(); // Before saving the image, so a rejected post leaves no file behind.
  post.thumbnail = await saveImage(req.files.thumbnail, THUMBNAIL_LIMIT);
  await post.save();
  await User.findByIdAndUpdate(req.user.id, { $inc: { posts: 1 } });
  res.status(201).json(post);
});

// GET /api/posts
const getPosts = asyncHandler(async (req, res) => {
  res.json(await listPosts({}));
});

// GET /api/posts/categories/:category
const getCatPosts = asyncHandler(async (req, res) => {
  res.json(await listPosts({ category: req.params.category }));
});

// GET /api/posts/users/:id
const getUserPosts = asyncHandler(async (req, res) => {
  res.json(await listPosts({ creator: req.params.id }));
});

// GET /api/posts/:id
const getPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate("creator", "name avatar");
  if (!post) throw new HttpError("Post not found.", 404);
  res.json(post);
});

// PATCH /api/posts/:id (protected). The image is optional.
const editPost = asyncHandler(async (req, res) => {
  const { title, category, description } = req.body;
  const post = await findOwnPost(req);

  post.set({ title, category, description });
  await post.validate();
  const previous = post.thumbnail;
  if (req.files?.thumbnail) post.thumbnail = await saveImage(req.files.thumbnail, THUMBNAIL_LIMIT);
  await post.save();
  if (post.thumbnail !== previous) await deleteImage(previous);
  res.json(post);
});

// DELETE /api/posts/:id (protected)
const deletePost = asyncHandler(async (req, res) => {
  const post = await findOwnPost(req);
  await post.deleteOne();
  await User.findByIdAndUpdate(req.user.id, { $inc: { posts: -1 } });
  await deleteImage(post.thumbnail);
  res.json({ message: "Post deleted." });
});

module.exports = { createPost, getPosts, getPost, getCatPosts, getUserPosts, editPost, deletePost };
