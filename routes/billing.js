'use strict';
const router = require('express').Router();
const pool = require('../db/pool');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { mode, packs, account, hash, verifyPlay } = require('../utils/play-billing');

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (mode(process.env) === 'off') return res.status(404).json({error:'store disabled'});
  next();
}, requireAuth);

router.get('/catalog', (req, res) => {
  const source = mode(process.env);
  const available = source === 'demo' || !req.isGuest;
  res.json({ source, account: account(req.playerId), packs: available ? packs : {} });
});

// A Play test purchase is consumed on the device only after this transaction
// commits. A lost response can therefore be recovered by querying Play again.
router.post('/claim', asyncHandler(async (req, res) => {
  const { product, token } = req.body || {};
  const source = mode(process.env);
  if (typeof product !== 'string' || !Object.hasOwn(packs, product) || typeof token !== 'string' ||
      !/^[A-Za-z0-9._~-]{12,2048}$/.test(token)) return res.status(400).json({error:'invalid receipt'});
  if (source === 'demo') {
    if (!/^demo\.[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(token)) {
      return res.status(400).json({error:'invalid test receipt'});
    }
  } else if (req.isGuest || token.startsWith('demo.')) {
    return res.status(403).json({error:'registered Play tester required'});
  }

  const key = hash(source + ':' + token);
  const existing = await pool.query('SELECT player_id, product_id FROM play_receipts WHERE token_hash=$1', [key]);
  if (!existing.rows.length && source === 'license') {
    const valid = await verifyPlay(process.env, account(req.playerId), product, token);
    if (!valid) return res.status(403).json({error:'purchase not verified'});
  }

  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const record = await db.query(
      'INSERT INTO play_receipts (token_hash, player_id, product_id, coins, source) ' +
      'VALUES ($1,$2,$3,$4,$5) ON CONFLICT(token_hash) DO NOTHING RETURNING token_hash',
      [key, req.playerId, product, packs[product], source]);
    const duplicate = record.rows.length === 0;
    if (duplicate) {
      const receipt = await db.query(
        'SELECT player_id, product_id FROM play_receipts WHERE token_hash=$1', [key]);
      if (receipt.rows[0]?.player_id !== req.playerId || receipt.rows[0]?.product_id !== product) {
        await db.query('ROLLBACK');
        return res.status(409).json({error:'receipt belongs to another account or product'});
      }
    }
    const result = duplicate
      ? await db.query('SELECT money FROM player_economy WHERE player_id=$1', [req.playerId])
      : await db.query('UPDATE player_economy SET money=money+$2 WHERE player_id=$1 RETURNING money',
          [req.playerId, packs[product]]);
    if (!result.rows.length) throw new Error('missing wallet');
    await db.query('COMMIT');
    res.json({credited:true, duplicate, money:Number(result.rows[0].money), coins:packs[product]});
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    db.release();
  }
}));

module.exports = router;
