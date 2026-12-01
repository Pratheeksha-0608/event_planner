const jwt = require('jsonwebtoken');

function getJwtSecret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return process.env.JWT_SECRET;
}

function signAuthToken(userId) {
  return jwt.sign({}, getJwtSecret(), {
    subject: String(userId),
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
}

function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

module.exports = { signAuthToken, verifyAuthToken };
