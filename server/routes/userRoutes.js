const { Router } = require("express");
const { registerUser, loginUser, getMe, getUser, getAuthors, changeAvatar, editUser } = require("../controllers/userControllers");
const { authMiddleware, optionalAuth } = require("../middleware/authMiddleware");

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/", optionalAuth, getAuthors);
router.get("/me", authMiddleware, getMe);
router.patch("/me", authMiddleware, editUser);
router.post("/me/avatar", authMiddleware, changeAvatar);
router.get("/:id", optionalAuth, getUser);

module.exports = router;
