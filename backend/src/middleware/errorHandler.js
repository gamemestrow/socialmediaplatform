import multer from 'multer';
import ApiError from '../utils/ApiError.js';
import { env } from '../config/env.js';

/**
 * Catch-all handler for unmatched API routes.
 */
export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

/**
 * Central Express error handler normalizing all operational, validation,
 * database, upload, and JWT errors into a consistent JSON response shape:
 * `{ success: false, message, errors? }`.
 */
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let errors = err.errors;

  // Multer upload errors (e.g., > 5 MB or unexpected field name)
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Image size must be 5 MB or smaller.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field. Use "image" for post uploads.';
    } else {
      message = err.message;
    }
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    errors = Object.values(err.errors).map((fieldErr) => ({
      field: fieldErr.path,
      message: fieldErr.message,
    }));
    message = errors[0]?.message || 'Validation failed.';
  }

  // MongoDB duplicate key (unique username or email)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0];
    if (duplicateField === 'email') {
      message = 'An account with this email already exists.';
    } else if (duplicateField === 'username') {
      message = 'This username is already taken.';
    } else {
      message = 'A record with this value already exists.';
    }
  }

  // Unexpected non-operational server errors are logged with stack trace.
  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  const response = {
    success: false,
    message: statusCode >= 500 && env.isProduction ? 'Internal server error.' : message,
  };

  if (errors && errors.length > 0) {
    response.errors = errors;
  }

  if (!env.isProduction && statusCode >= 500 && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
