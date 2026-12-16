const express = require('express');
const cors = require('cors');
const occasionRoutes = require('./routes/occasion.routes');
const authRoutes = require('./routes/auth.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { globalLimiter } = require('./middleware/rateLimiter');

const app = express();
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1));
// CORS: only the frontend origin(s) listed in CLIENT_ORIGIN may call the API
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
app.use(
  cors({
    origin(origin, callback) {
      // no Origin header = curl / server-to-server / health checks
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
  })
);
app.use(globalLimiter);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ success: true, message: 'API is running' }));
app.use('/api/auth', authRoutes);
app.use('/api/events', occasionRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
