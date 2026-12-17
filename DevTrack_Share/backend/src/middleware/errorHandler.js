import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // Malformed JSON payload from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Malformed JSON request body';
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = Object.fromEntries(
      Object.entries(err.errors || {}).map(([field, fieldErr]) => [field, fieldErr.message])
    );
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid identifier for ${err.path || 'resource'}`;
  }

  // MongoDB duplicate key (e.g., unique email)
  if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_RESOURCE';
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `An account with this ${duplicateField} already exists`;
  }

  // JWT errors that slip past middleware
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'UNAUTHORIZED';
    message = 'Invalid or expired authentication token';
  }

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error('[DevTrack API Error]', err);
  }

  const responseBody = {
    status: 'error',
    code,
    message: statusCode >= 500 && env.nodeEnv === 'production' ? 'Internal server error' : message,
  };

  if (details) {
    responseBody.details = details;
  }

  res.status(statusCode).json(responseBody);
};
