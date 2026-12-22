// Only ever run these API checks against a temporary local PostgreSQL instance.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import EmbeddedPostgres from 'embedded-postgres';
import starter from '../public/js/shared/starter.js';

test('Player lifecycle on a clean database', async (t) => {
  const pickPort = createServer().listen(0, '127.0.0.1');
  await once(pickPort, 'listening');
  const port = pickPort.address().port;
  await new Promise((resolve) => pickPort.close(resolve));
  const password = randomBytes(32).toString('hex');
  const db = new EmbeddedPostgres({
    databaseDir: mkdtempSync(join(tmpdir(), 'ub-test-')),
    user: 'postgres',
    password,
    port,
    authMethod: 'scram-sha-256',
    persistent: false,
    postgresFlags: ['-h', '127.0.0.1'],
    onLog: () => {},
  });
  await db.initialise();
  await db.start();
  let appServer, pool;
  // pg-pool can resolve end() before its idle sockets have finished closing.
  const disconnected = [];
  t.after(async () => {
    if (appServer) await new Promise((resolve) => appServer.close(resolve));
    if (pool) await pool.end();
    await Promise.all(disconnected);
    await db.stop();
  });
  process.env.DATABASE_URL = `postgresql://postgres:${password}@127.0.0.1:${port}/postgres`;
  process.env.ADMIN_CODE = '';
  execFileSync(process.execPath, ['db/migrate.js']);
  const { default: app } = await import('../server.js');
  pool = (await import('../db/pool.js')).default;
  pool.on('connect', (client) => disconnected.push(once(client, 'end')));
  appServer = app.listen(0, '127.0.0.1');
  await once(appServer, 'listening');
  const root = 'http://127.0.0.1:' + appServer.address().port;
  let token;
  async function request(path, body, expected = 200) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(root + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: JSON.stringify(body),
    });
    const data = await res.json();
    assert.equal(res.status, expected, path + ' ' + (data.error || ''));
    return data;
  }
  const guest = await request('auth/guest', {});
  token = guest.token;
  const state = () => request('economy/state');
  const base = await state();
  const cardIds = base.deck.map((c) => c.id);
  await t.test('Guest gets the welcome team exactly once, including after full registration', async () => {
    assert.equal(base.money, 400);
    assert.deepEqual(
      base.deck.map((c) => c.name),
      starter,
    );
    assert.equal(new Set(cardIds).size, 4);
    const credentials = { username: 'testhero', pin: '234567' };
    await request('auth/upgrade', credentials);
    token = (await request('auth/login', credentials)).token;
    assert.deepEqual((await state()).deck, base.deck);
  });
  await t.test('Concurrent first PvP visits and a rollover each create just one season', async () => {
    const race = () =>
      Promise.all(Array.from({ length: 6 }, (_, i) => request(i % 2 ? 'pvp/status' : 'pvp/season-summary')));
    await race();
    const seasons = async () =>
      (await pool.query('SELECT season_number FROM pvp_seasons ORDER BY season_number')).rows.map(
        (r) => r.season_number,
      );
    assert.deepEqual(await seasons(), [1]);
    await pool.query(
      "UPDATE pvp_seasons SET status='active', starts_at=now()-interval '2 days', ends_at=now()-interval '1 day'",
    );
    await race();
    assert.deepEqual(await seasons(), [1, 2]);
    await request('pvp/defense', { cardIds });
    assert.deepEqual((await request('pvp/defense')).cardIds, cardIds);
  });
  await t.test('Stale shop selections never spend player currency', async () => {
    const { cycle } = await request('economy/shop/current');
    for (const route of ['buy', 'buy-with-shard']) {
      await request('economy/shop/' + route, { slotIndex: 0, cycle: cycle - 1 }, 409);
    }
    assert.deepEqual(await state(), base);
  });
  await t.test('Summon, upgrade and daily rewards are persisted', async () => {
    const roll = await request('economy/gacha/roll', { poolId: 'GACHA10011', times: 1, blacklist: [] });
    assert.equal(roll.deck.length, 5);
    assert.equal((await state()).money, 300);
    await request('daily/login/claim', {});
    const after = await state();
    assert.ok(after.money > 300);
    await pool.query('UPDATE player_economy SET bag=$1 WHERE player_id=$2', [
      { ...after.bag, shardBlue: 30 },
      guest.playerId,
    ]);
    const cardId = cardIds[0];
    const result = await request('economy/upgrade/guaranteed', { cardId });
    assert.equal(result.card.level, 2);
    assert.equal(result.bag.shardBlue, 20);
    const skill = await request('economy/skills/upgrade', { cardId });
    assert.equal(skill.bag.shardBlue, 10);
    assert.deepEqual((await state()).deck[0], skill.card);
  });
  await t.test('A real server battle terminates and commits the displayed balance', async () => {
    const before = await state();
    const start = await request('battle/start', { mode: 'normal', stage: 1, cardIds });
    let reply;
    for (let round = 0; round < 65; round++) {
      reply = await request('battle/' + start.battleId + '/turn', {});
      if (reply.finished) break;
    }
    assert.equal(reply.finished, true);
    assert.equal((await state()).money, before.money + (reply.win ? 25 : 0));
  });
});
