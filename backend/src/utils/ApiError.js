/**
 * Custom operational error carrying an HTTP status code and optional field-level errors.
 * The central error handler uses this to return consistent JSON error responses.
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code (e.g., 400, 401, 404)
   * @param {string} message - User-facing error message
   * @param {Array<{ field?: string, message: string }>} [errors] - Optional validation details
   */
  constructor(statusCode, message, errors = undefined) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.isOperational = true;
    if (errors) {
      this.errors = errors;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
