const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const HttpError = require("../utils/HttpError");
const asyncHandler = require("../utils/asyncHandler");
const { newExpiry, visibleTo } = require("../utils/demo");
const { saveImage, deleteImage } = require("../utils/images");

const AVATAR_LIMIT = 500_000;
const PUBLIC_FIELDS = "name avatar posts";

const hashPassword = (password, confirmation) => {
  if (typeof password !== "string" || password.trim().length < 6) {
    throw new HttpError("The password needs at least 6 characters.", 422);
  }
  if (password !== confirmation) throw new HttpError("The passwords do not match.", 422);
  return bcrypt.hash(password, 10);
};

// POST /api/users/register
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, password2 } = req.body;
  const user = await User.create({
    name,
    email,
    password: await hashPassword(password, password2),
    expiresAt: newExpiry(),
  });
  res.status(201).json({ id: user.id, name: user.name });
});

// POST /api/users/login
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string") {
    throw new HttpError("Enter your email and password.", 422);
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError("Wrong email or password.", 401);
  }
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, id: user.id, name: user.name, avatar: user.avatar });
});

// The logged-in user. The account may be gone while its token is still valid.
const findMe = async (req, fields) => {
  const user = await User.findById(req.user.id).select(fields);
  if (!user) throw new HttpError("This account no longer exists.", 401);
  return user;
};

// GET /api/users/me (protected)
const getMe = asyncHandler(async (req, res) => {
  res.json(await findMe(req, `${PUBLIC_FIELDS} email`));
});

// GET /api/users/:id
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, ...visibleTo(req.user?.id, "_id") }).select(PUBLIC_FIELDS);
  if (!user) throw new HttpError("User not found.", 404);
  res.json(user);
});

// GET /api/users
const getAuthors = asyncHandler(async (req, res) => {
  res.json(await User.find(visibleTo(req.user?.id, "_id")).select(PUBLIC_FIELDS).sort({ posts: -1, name: 1 }));
});

// POST /api/users/me/avatar (protected)
const changeAvatar = asyncHandler(async (req, res) => {
  if (!req.files?.avatar) throw new HttpError("Choose an image.", 422);

  const user = await findMe(req, "avatar expiresAt");
  const previous = user.avatar;
  user.avatar = await saveImage(req.files.avatar, AVATAR_LIMIT, user.expiresAt);
  await user.save();
  if (previous) await deleteImage(previous);
  res.json({ avatar: user.avatar });
});

// PATCH /api/users/me (protected). The new password is optional.
const editUser = asyncHandler(async (req, res) => {
  const { name, email, currentPassword, newPassword, confirmNewPassword } = req.body;

  const user = await findMe(req, "+password name email avatar");
  if (typeof currentPassword !== "string" || !(await bcrypt.compare(currentPassword, user.password))) {
    throw new HttpError("The current password is wrong.", 422);
  }

  user.name = name;
  user.email = email;
  if (newPassword) user.password = await hashPassword(newPassword, confirmNewPassword);
  await user.save();
  res.json({ id: user.id, name: user.name, email: user.email, avatar: user.avatar });
});

module.exports = { registerUser, loginUser, getMe, getUser, getAuthors, changeAvatar, editUser };
