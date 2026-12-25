const HttpError = require("../utils/HttpError");

const notFound = (req, res, next) => next(new HttpError(`Not found: ${req.originalUrl}`, 404));

// Turns Mongoose errors into the status they deserve and hides the details of unexpected ones.
const toHttpError = (error) => {
  if (error instanceof HttpError) return error;
  if (error.name === "CastError") return new HttpError("Not found.", 404);
  if (error.name === "ValidationError") {
    return new HttpError(Object.values(error.errors)[0].message, 422);
  }
  if (error.code === 11000) return new HttpError("That email is already registered.", 422);
  if (error.status >= 400 && error.status < 500) return new HttpError(error.message, error.status);
  console.error(error);
  return new HttpError("Something went wrong.", 500);
};

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const { status, message } = toHttpError(error);
  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };
