const User = require('../models/User.model');
const { verifyAuthToken } = require('../utils/jwt');
const { fail } = require('../utils/response');

module.exports = async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return fail(res, 401, 'Authentication required');
  }

  const token = header.slice(7).trim();
  if (!token) return fail(res, 401, 'Authentication required');

  try {
    const payload = verifyAuthToken(token);
    const user = await User.findById(payload.sub).select('_id name email');
    if (!user) return fail(res, 401, 'Authentication required');

    req.user = { id: user._id, name: user.name, email: user.email };
    req.userId = req.user.id;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return fail(res, 401, 'Session expired. Please log in again.');
    }
    if (error.name === 'JsonWebTokenError') {
      return fail(res, 401, 'Invalid authentication token');
    }
    return next(error);
  }
};
