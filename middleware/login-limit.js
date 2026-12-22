const { createHash } = require('node:crypto');
const rateLimit = require('express-rate-limit');
const pool = require('../db/pool');
const asyncHandler = require('./asyncHandler');

const message = { error: 'too many login attempts, try again later' };

module.exports = function loginLimit(scope, max) {
  if (!pool.isWorker) {
    return rateLimit({
      windowMs: 15 * 60 * 1000,
      max,
      standardHeaders: true,
      legacyHeaders: false,
      message,
    });
  }

  // Cloudflare's edge limits use short windows. Keep the stricter 15-minute
  // login counter across all locations, using the trusted connecting IP.
  return asyncHandler(async (req, res, next) => {
    const ip = req.get('CF-Connecting-IP') || '127.0.0.1';
    const bucket = createHash('sha256')
      .update(scope + ':' + ip)
      .digest('hex');
    const { rows } = await pool.query(
      `INSERT INTO login_limits (bucket, attempts, expires_at)
       VALUES ($1, 1, now() + interval '15 minutes')
       ON CONFLICT (bucket) DO UPDATE SET
         attempts = CASE WHEN login_limits.expires_at <= now() THEN 1 ELSE login_limits.attempts + 1 END,
         expires_at = CASE WHEN login_limits.expires_at <= now() THEN excluded.expires_at ELSE login_limits.expires_at END
       RETURNING attempts, ceil(extract(epoch FROM expires_at - now())) AS retry_after`,
      [bucket],
    );
    if (rows[0].attempts > max) {
      res.set('Retry-After', String(rows[0].retry_after));
      return res.status(429).json(message);
    }
    if (rows[0].attempts === 1) await pool.query('DELETE FROM login_limits WHERE expires_at <= now()');
    next();
  });
};
