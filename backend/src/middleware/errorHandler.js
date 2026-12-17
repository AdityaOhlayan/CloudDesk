function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || 500;
  let message =
    statusCode === 500
      ? 'An unexpected server error occurred.'
      : error.message;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(' ');
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'A request value is invalid.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with the same unique value already exists.';
  } else if (
    error.name === 'MongooseServerSelectionError' ||
    error.name === 'MongoNetworkError' ||
    error.name === 'MongoNotConnectedError'
  ) {
    statusCode = 503;
    message = 'The database is currently unavailable.';
  }

  if (statusCode >= 500) {
    console.error('Request failed with an internal server error.');
  }

  return res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
