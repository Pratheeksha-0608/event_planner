// Every endpoint answers with the same envelope: { success, message, data | errors }
const ok = (res, data, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });

const fail = (res, status, message, errors) =>
  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });

// Lets async controllers throw; Express then forwards the error to errorHandler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { ok, fail, asyncHandler };
