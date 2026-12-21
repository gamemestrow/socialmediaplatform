/**
 * Wrap an async Express route handler so rejected promises are forwarded
 * cleanly to Express error-handling middleware without repetitive try/catch blocks.
 *
 * @param {Function} fn - Async Express handler (req, res, next)
 * @returns {Function} Wrapped Express middleware
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
