const mongoose = require('mongoose');
const { fail } = require('../utils/response');

const ALLOWED_FIELDS = [
  'title', 'description', 'date', 'startTime', 'endTime',
  'priority', 'status', 'category', 'location',
];

/** Keeps only known fields so clients cannot write _id, createdAt, etc. */
function pickAllowedFields(req, _res, next) {
  const clean = {};
  for (const key of ALLOWED_FIELDS) {
    if (req.body && req.body[key] !== undefined) clean[key] = req.body[key];
  }
  req.body = clean;
  next();
}

/** Rejects malformed :id values with 400 before they reach MongoDB */
function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return fail(res, 400, 'Invalid event id');
  }
  next();
}

/** Extra date check so a bad date gives a friendly message instead of a cast error */
function validateDateField(req, res, next) {
  const { date } = req.body;
  if (date !== undefined && Number.isNaN(Date.parse(date))) {
    return fail(res, 400, 'Validation failed', { date: 'Enter a valid date (YYYY-MM-DD)' });
  }
  next();
}

module.exports = { pickAllowedFields, validateObjectId, validateDateField };
