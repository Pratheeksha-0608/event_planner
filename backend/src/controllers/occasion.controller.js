const Occasion = require('../models/Occasion.model');
const { sortOccasions } = require('../utils/sortOccasions');
const { ok, fail, asyncHandler } = require('../utils/response');

// POST /api/events
const createOccasion = asyncHandler(async (req, res) => {
  const created = await Occasion.create({ ...req.body, user: req.userId });
  return ok(res, created, 'Event created', 201);
});

// GET /api/events  -> already sorted: High > Medium > Low, then date, then start time
const listOccasions = asyncHandler(async (req, res) => {
  const filter = { user: req.userId };
 if (Occasion.STATUSES.includes(req.query.status)) filter.status = req.query.status;
 if (Occasion.PRIORITIES.includes(req.query.priority)) filter.priority = req.query.priority;
 const rows = await Occasion.find(filter).lean();
 return ok(res, sortOccasions(rows), 'Events loaded');
});

// GET /api/events/:id
const getOccasion = asyncHandler(async (req, res) => {
  const found = await Occasion.findOne({ _id: req.params.id, user: req.userId });
  if (!found) return fail(res, 404, 'Event not found');
  return ok(res, found);
});

// PUT /api/events/:id
// We load the document and call save() so schema validators (including the
// "end time later than start time" rule) run against the merged values.
const updateOccasion = asyncHandler(async (req, res) => {
  const found = await Occasion.findOne({ _id: req.params.id, user: req.userId });
  if (!found) return fail(res, 404, 'Event not found');

  found.set(req.body);
  await found.save();
  return ok(res, found, 'Event updated');
});

// DELETE /api/events/:id
const deleteOccasion = asyncHandler(async (req, res) => {
  const removed = await Occasion.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!removed) return fail(res, 404, 'Event not found');
  return ok(res, { _id: removed._id }, 'Event deleted');
});

module.exports = { createOccasion, listOccasions, getOccasion, updateOccasion, deleteOccasion };
