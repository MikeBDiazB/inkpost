const jwt = require("jsonwebtoken");
const HttpError = require("../utils/HttpError");

const authMiddleware = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) return next(new HttpError("Log in to continue.", 401));

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new HttpError("Your session has expired. Log in again.", 401));
  }
};

module.exports = authMiddleware;
