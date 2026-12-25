const Post = require("../models/postModel");
const User = require("../models/userModel");
const HttpError = require("../utils/HttpError");
const asyncHandler = require("../utils/asyncHandler");
const { visibleTo } = require("../utils/demo");
const { saveImage, deleteImage } = require("../utils/images");

const THUMBNAIL_LIMIT = 2_000_000;

const listPosts = (req, filter) => Post.find({ ...filter, ...visibleTo(req.user?.id, "creator") }).sort({ createdAt: -1 }).populate("creator", "name avatar");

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

  const author = await User.findById(req.user.id).select("expiresAt");
  if (!author) throw new HttpError("This account no longer exists.", 401);

  const { expiresAt } = author;
  const post = new Post({ title, category, description, creator: author._id, expiresAt });
  await post.validate(["title", "category", "description"]); // Before saving the image, so a rejected post leaves none behind.
  post.thumbnail = await saveImage(req.files.thumbnail, THUMBNAIL_LIMIT, expiresAt);
  await post.save();
  await User.updateOne({ _id: author._id }, { $inc: { posts: 1 } });
  res.status(201).json(post);
});

// GET /api/posts
const getPosts = asyncHandler(async (req, res) => {
  res.json(await listPosts(req, {}));
});

// GET /api/posts/categories/:category
const getCatPosts = asyncHandler(async (req, res) => {
  res.json(await listPosts(req, { category: req.params.category }));
});

// GET /api/posts/users/:id
const getUserPosts = asyncHandler(async (req, res) => {
  res.json(await listPosts(req, { creator: req.params.id }));
});

// GET /api/posts/:id
const getPost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, ...visibleTo(req.user?.id, "creator") }).populate("creator", "name avatar");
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
  if (req.files?.thumbnail) post.thumbnail = await saveImage(req.files.thumbnail, THUMBNAIL_LIMIT, post.expiresAt);
  await post.save();
  if (!post.thumbnail.equals(previous)) await deleteImage(previous);
  res.json(post);
});

// DELETE /api/posts/:id (protected)
const deletePost = asyncHandler(async (req, res) => {
  const post = await findOwnPost(req);
  await post.deleteOne();
  await User.updateOne({ _id: req.user.id }, { $inc: { posts: -1 } });
  await deleteImage(post.thumbnail);
  res.json({ message: "Post deleted." });
});

module.exports = { createPost, getPosts, getPost, getCatPosts, getUserPosts, editPost, deletePost };
