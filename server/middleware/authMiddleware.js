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

// For public addresses that show a little more to the person logged in. A bad token counts as none.
const optionalAuth = (req, res, next) => authMiddleware(req, res, () => next());

module.exports = { authMiddleware, optionalAuth };
