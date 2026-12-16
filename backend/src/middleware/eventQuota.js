const Occasion = require('../models/Occasion.model');
const { fail, asyncHandler } = require('../utils/response');

const MAX_TOTAL   = Number(process.env.MAX_EVENTS_PER_USER || 500);
const MAX_PER_DAY = Number(process.env.MAX_EVENTS_PER_DAY || 100);

const checkEventQuota = asyncHandler(async (req, res, next) => {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [total, today] = await Promise.all([
    Occasion.countDocuments({ user: req.userId }),
    Occasion.countDocuments({ user: req.userId, createdAt: { $gte: dayAgo } }),
  ]);
  if (total >= MAX_TOTAL)   return fail(res, 403, `You have reached the limit of ${MAX_TOTAL} events. Delete old events to add new ones.`);
  if (today >= MAX_PER_DAY) return fail(res, 429, 'Daily event creation limit reached. Try again tomorrow.');
  next();
});

module.exports = { checkEventQuota };