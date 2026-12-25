const { Router } = require("express");
const { registerUser, loginUser, getMe, getUser, getAuthors, changeAvatar, editUser } = require("../controllers/userControllers");
const authMiddleware = require("../middleware/authMiddleware");

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/", getAuthors);
router.get("/me", authMiddleware, getMe);
router.patch("/me", authMiddleware, editUser);
router.post("/me/avatar", authMiddleware, changeAvatar);
router.get("/:id", getUser);

module.exports = router;
