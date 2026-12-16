const {rateLimit}=require('express-rate-limit')
const MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const cleanEmail = (req) =>
  (typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '').slice(0, 254);

const keyIpEmail = (req) => `${req.ip}|${cleanEmail(req)}`;
const keyEmail   = (req) => `email:${cleanEmail(req)}`;
const keyUser    = (req) => (req.user?.id ? `u:${req.user.id}` : `ip:${req.ip}`);
const make = ({ windowMs, limit, message, keyGenerator, ...rest }) =>
  rateLimit({
    windowMs, limit,
    standardHeaders: 'draft-7',     // RateLimit-* headers
    legacyHeaders: false,
    handler: (req, res, _next, options) => {
      const resetMs = req.rateLimit?.resetTime ? req.rateLimit.resetTime.getTime() - Date.now() : options.windowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil(resetMs / 1000));
      res.set('Retry-After', String(retryAfterSeconds));
      res.status(429).json({ success: false, code: 'RATE_LIMITED',
        message: message || 'Too many requests. Please try again later.', retryAfterSeconds });
    },
    ...(keyGenerator ? { keyGenerator } : {}),      // no keyGenerator = IP (IPv6-safe)
    skip: (req) => req.method === 'OPTIONS' || req.path === '/api/health',
    ...rest,
  });
  const globalLimiter = make({ windowMs: 15 * MIN, limit: 600, message:'Too many changes in a short time. Please slow down.', });

// Register
const registerAttemptLimiter       = make({ windowMs: HOUR, limit: 20, message:'Too many sign-up attempts from this network. Try again later.',});
const registerCreatedHourlyLimiter = make({ windowMs: HOUR, limit: 5,  skipFailedRequests: true,message:'Too many sign-up attempts from this network. Try again later.',});
const registerCreatedDailyLimiter  = make({ windowMs: DAY,  limit: 20, skipFailedRequests: true, message:'Too many accounts created from this network. Try again in an hour.', });

// Login, failures only
const loginIpEmailLimiter  = make({ windowMs: 15 * MIN, limit: 5,  keyGenerator: keyIpEmail, skipSuccessfulRequests: true,message: 'Too many failed login attempts. Try again in 15 minutes.',});
const loginIpLimiter       = make({ windowMs: 15 * MIN, limit: 30, skipSuccessfulRequests: true, message:'Too many failed login attempts from this network. Try again later.',});
const loginAccountLimiter  = make({ windowMs: HOUR,     limit: 10, keyGenerator: keyEmail,   skipSuccessfulRequests: true, message:'This account is temporarily locked after too many failed attempts. Try again later.', });

// Events: IP backstop for writes (before auth)
const writeIpLimiter = make({ windowMs: HOUR, limit: 150, message:'Too many changes from this network. Try again later.', });
const writeIpBackstop = (req, res, next) =>
  req.method === 'GET' || req.method === 'HEAD' ? next() : writeIpLimiter(req, res, next);

// Events: per user (after auth)
const readUserLimiter    = make({ windowMs: MIN,  limit: 120, keyGenerator: keyUser, message: 'Too many requests. Please wait a moment.', });
const createBurstLimiter = make({ windowMs: MIN,  limit: 5,   keyGenerator: keyUser, message:'You are adding events too quickly. Please wait a minute.', });
const createHourlyLimiter= make({ windowMs: HOUR, limit: 30,  keyGenerator: keyUser, message:'Hourly event limit reached. Try again later.',});
const modifyLimiter      = make({ windowMs: HOUR, limit: 120, keyGenerator: keyUser, message:'Too many changes in a short time. Please slow down.',});

module.exports = {
  globalLimiter,
  registerAttemptLimiter,
  registerCreatedHourlyLimiter,
  registerCreatedDailyLimiter,
  loginIpEmailLimiter,
  loginIpLimiter,
  loginAccountLimiter,
  writeIpBackstop,
  readUserLimiter,
  createBurstLimiter,
  createHourlyLimiter,
  modifyLimiter,
};