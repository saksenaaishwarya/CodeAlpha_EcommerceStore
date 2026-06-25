const jwt = require('jsonwebtoken');

/**
 * Sign a JWT for a given user id.
 * The token is later verified by the auth middleware on protected routes.
 *
 * @param {string} userId - MongoDB ObjectId of the user
 * @returns {string} signed JWT
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
