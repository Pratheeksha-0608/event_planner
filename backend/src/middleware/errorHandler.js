const { fail } = require('../utils/response');

function notFound(req, res) {
  return fail(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err.code === 11000) {
    return fail(res, 409, 'An account with this email already exists');
  }
  // Schema validation errors -> 400 with one message per field
  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors)) errors[field] = detail.message;
    return fail(res, 400, 'Validation failed', errors);
  }
  if (err.name === 'CastError') return fail(res, 400, `Invalid value for ${err.path}`);
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'Request body is not valid JSON');

  console.error(err);
  const message = process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message;
  return fail(res, 500, message);
}
module.exports = { notFound, errorHandler };
