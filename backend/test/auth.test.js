const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../src/models/User.model');
const { signAuthToken, verifyAuthToken } = require('../src/utils/jwt');

test('new users normalize email and exclude password from JSON', () => {
  const user = new User({
    name: 'Test User',
    email: 'TEST@Example.com',
    password: 'HashedBeforeSave12',
  });
  assert.equal(user.email, 'test@example.com');
  assert.equal(user.password, 'HashedBeforeSave12');
  const json = user.toJSON();
  assert.equal(Object.hasOwn(json, 'password'), false);
});

test('JWT subject is the user id and token verifies', () => {
  process.env.JWT_SECRET = 'test-secret-at-least-32-characters-long';
  process.env.JWT_EXPIRES_IN = '1h';
  const id = new mongoose.Types.ObjectId();
  const token = signAuthToken(id);
  const payload = verifyAuthToken(token);
  assert.equal(payload.sub, String(id));
  assert.ok(payload.exp > payload.iat);
});
