const User = require('../models/User.model');
const { signAuthToken } = require('../utils/jwt');
const { ok, fail, asyncHandler } = require('../utils/response');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function safeUser(user) {
  return { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt };
}

const register = asyncHandler(async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const errors = {};

  if (!name) errors.name = 'Name is required';
  if (!email) errors.email = 'Email is required';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  else if (!PASSWORD_PATTERN.test(password)) {
    errors.password = 'Password must contain 8 characters, an uppercase letter, a lowercase letter, and a number';
  }
  if (Object.keys(errors).length) return fail(res, 400, 'Validation failed', errors);

  const existing = await User.findOne({ email });
  if (existing) return fail(res, 409, 'An account with this email already exists');

  const user = await User.create({ name, email, password });
  const token = signAuthToken(user._id);
  return ok(res, { user: safeUser(user), token }, 'Registration successful', 201);
});

const login = asyncHandler(async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !password) return fail(res, 400, 'Validation failed', {
    email: email ? undefined : 'Email is required',
    password: password ? undefined : 'Password is required',
  });

  const user = await User.findOne({ email }).select('+password');
  const valid = user ? await user.comparePassword(password) : false;
  if (!valid) return fail(res, 401, 'Invalid email or password');

  const token = signAuthToken(user._id);
  return ok(res, { user: safeUser(user), token }, 'Login successful');
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return fail(res, 401, 'Authentication required');
  return ok(res, { user: safeUser(user) });
});

const logout = (_req, res) => {
  return ok(res, null, 'Logged out. Clear the stored token on the client.');
};

module.exports = { register, login, me, logout };
