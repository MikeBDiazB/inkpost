const { Router } = require("express");
const { createPost, getPosts, getPost, getCatPosts, getUserPosts, editPost, deletePost } = require("../controllers/postControllers");
const { authMiddleware, optionalAuth } = require("../middleware/authMiddleware");

const router = Router();

router.get("/", optionalAuth, getPosts);
router.post("/", authMiddleware, createPost);
router.get("/categories/:category", optionalAuth, getCatPosts);
router.get("/users/:id", optionalAuth, getUserPosts);
router.get("/:id", optionalAuth, getPost);
router.patch("/:id", authMiddleware, editPost);
router.delete("/:id", authMiddleware, deletePost);

module.exports = router;
