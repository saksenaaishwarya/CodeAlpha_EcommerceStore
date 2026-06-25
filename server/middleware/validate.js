const { validationResult } = require('express-validator');

/**
 * Runs after a chain of express-validator rules. If any rule failed,
 * it short-circuits with a 400 and a flat list of friendly messages
 * so the frontend can show them directly.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: errors.array()[0].msg, // primary message for toasts
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};

module.exports = validate;
