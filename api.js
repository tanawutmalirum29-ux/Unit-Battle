const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { isWorker } = require('./db/pool');

const playersRoute = require('./routes/players');
const runsRoute = require('./routes/runs');
const leaderboardRoute = require('./routes/leaderboard');
const progressRoute = require('./routes/progress');
const authRoute = require('./routes/auth');
const economyRoute = require('./routes/economy');
const mailboxRoute = require('./routes/mailbox');
const helpersRoute = require('./routes/helpers');
const guildsRoute = require('./routes/guilds');
const adminRoute = require('./routes/admin');
const battleRoute = require('./routes/battle');
const pvpRoute = require('./routes/pvp');
const dailyRoute = require('./routes/daily');

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());

// basic spam/bot guard — tune per classroom size (only applies to API calls, not page/asset loads)
// Keep writes and authentication on the original budget. A fast battle
// and background status reads should not lock a player out of other actions.
// Workers apply the equivalent limits at the edge, before dispatch to Express.
const limit = (max) =>
  isWorker
    ? (req, res, next) => next()
    : rateLimit({
        windowMs: 60 * 1000,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        message: { error: 'มีคำขอมากเกินไป กรุณารอสักครู่แล้วลองใหม่' },
      });

const writeLimiter = limit(60);
const readLimiter = limit(180);
const turnLimiter = limit(180);
const apiLimiter = (req, res, next) => (req.method === 'GET' ? readLimiter : writeLimiter)(req, res, next);

app.use('/api/players', apiLimiter, playersRoute);
app.use('/api/runs', apiLimiter, runsRoute);
app.use('/api/leaderboard', apiLimiter, leaderboardRoute);
app.use('/api/progress', apiLimiter, progressRoute);
app.use('/api/auth', apiLimiter, authRoute);
app.use('/api/billing', apiLimiter, require('./routes/billing'));
app.use('/api/economy', apiLimiter, economyRoute);
app.use('/api/mailbox', apiLimiter, mailboxRoute);
app.use('/api/helpers', apiLimiter, helpersRoute);
app.use('/api/guilds', apiLimiter, guildsRoute);
app.use('/api/battle', turnLimiter, battleRoute);
app.use('/api/pvp', apiLimiter, pvpRoute);
app.use('/api/daily', apiLimiter, dailyRoute);
// admin router has its own (stricter) rate limiter on /login — see routes/admin.js
app.use('/api/admin', adminRoute);

app.get('/health', (req, res) => res.json({ ok: true }));

// 404 for unmatched API routes (keeps responses JSON instead of falling through to the static 404 page)
app.use('/api', (req, res) => res.status(404).json({ error: 'not found' }));

// Use the same JSON errors on Node.js and Workers.
app.use((err, req, res, next) => {
  // eslint-disable-line no-unused-vars
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'malformed JSON body' });
  }
  if (res.headersSent) return next(err);
  console.error('API failure', req.method, req.path, err.code || err.name);
  res.status(500).json({ error: 'internal server error' });
});

module.exports = app;
