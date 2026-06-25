/**
 * Wraps an async controller so any rejected promise is forwarded to
 * Express's error-handling middleware instead of crashing the process.
 * This keeps controllers free of repetitive try/catch blocks.
 *
 * @param {Function} fn - async (req, res, next) controller
 * @returns {Function} wrapped controller
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
