// Sends any error thrown in an async controller to the error middleware.
const asyncHandler = (controller) => (req, res, next) => controller(req, res, next).catch(next);

module.exports = asyncHandler;
