function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Mongoose ValidationError -> 400 with list of messages
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; ') || 'Validation failed.',
      errors: messages,
    });
  }

  // MongoDB duplicate key error (e.g., email or appointmentNo) -> 409
  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyValue || {});
    const fieldLabel = duplicateFields.length > 0 ? duplicateFields.join(', ') : 'resource';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${fieldLabel}: record already exists.`,
    });
  }

  // Mongoose invalid ObjectId CastError -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'resource'} ID format.`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && !err.expose
      ? 'Internal server error.'
      : err.message || 'An unexpected error occurred.';

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
