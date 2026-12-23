import { billingFlow } from './billing-flow.mjs';
import { progressFlow } from './progress-flow.mjs';
// Only ever run these API checks against a temporary local PostgreSQL instance.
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

export async function playerFlow(t, startServer) {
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
    if (appServer) await appServer.stop();
    if (pool) await pool.end();
    await Promise.all(disconnected);
    await db.stop();
  });
  process.env.DATABASE_URL = `postgresql://postgres:${password}@127.0.0.1:${port}/postgres`;
  process.env.ADMIN_CODE = randomBytes(24).toString('hex');
  process.env.PLAY_MODE = 'demo';
  process.env.DEMO_STORE = 'unit-battle-test';
  process.env.GOOGLE_CLIENT_ID = 'local-test.apps.googleusercontent.com';
  execFileSync(process.execPath, ['db/migrate.js']);
  pool = (await import('../db/pool.js')).default;
  pool.on('connect', (client) => disconnected.push(once(client, 'end')));
  appServer = await startServer({
    PLAY_MODE: 'demo', DEMO_STORE: 'unit-battle-test',
    DATABASE_URL: process.env.DATABASE_URL,
    ADMIN_CODE: process.env.ADMIN_CODE,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  });
  const { root } = appServer;

  await t.test('The game shell, bookmarks, public assets and API share one origin', async () => {
    const launch = await fetch(root + '/', { redirect: 'manual' });
    assert.equal(launch.status, 302);
    assert.equal(new URL(launch.headers.get('location'), root).pathname, '/pages/game.html');
    const home = await (await fetch(root + '/pages/game.html')).text();
    assert.match(home, /src="\/dist\/game\.js"/);
    assert.match(home.split('<link')[0], /-webkit-touch-callout:none[\s\S]*gesturestart/);
    for (const path of ['deck', 'upgrade', 'upgradeskills', 'equip', 'GACHA', 'GACHAE', 'shop', 'codex',
      'friends', 'guild', 'pvp', 'boss', 'inf', 'account']) {
      const page = await fetch(root + '/pages/' + path + '.html?from=bookmark', { redirect: 'manual' });
      assert.equal(page.status, 200);
      assert.ok((await page.text()) === home, path);
    }
    const image = await fetch(root + '/img/art/valley.webp');
    assert.equal(image.headers.get('content-type'), 'image/webp');
    await image.arrayBuffer();
    assert.match(await (await fetch(root + '/admin-251029')).text(), /id="gateScreen"/);
    assert.deepEqual(await (await fetch(root + '/health')).json(), { ok: true });
    assert.equal((await fetch(root + '/db/schema.sql')).status, 404);
    assert.equal((await fetch(root + '/.env')).status, 404);
    assert.equal((await fetch(root + '/api/unknown')).status, 404);
  });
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
    assert.ok([expected].flat().includes(res.status), path + ' ' + res.status + ' ' + (data.error || ''));
    return data;
  }
  await t.test('Login configuration and expiring admin sessions work across requests', async () => {
    const config = await request('auth/config');
    assert.equal(config.googleClientId, process.env.GOOGLE_CLIENT_ID);
    const login = await request('admin/login', { code: process.env.ADMIN_CODE });
    token = login.token;
    assert.ok(token);
    assert.equal((await pool.query('SELECT count(*) FROM admin_sessions')).rows[0].count, '1');
    await request('admin/players');
    await pool.query("UPDATE admin_sessions SET expires_at = now() - interval '1 second'");
    await request('admin/players', undefined, 401);
    token = (await request('admin/login', { code: process.env.ADMIN_CODE })).token;
    await request('admin/logout', {});
    await request('admin/players', undefined, 401);
    token = undefined;
  });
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
  await t.test('Summon filters are independent and an empty list clears only its category', async () => {
    const heroes = ['อัศวิน'];
    const gear = ['Silver Ring'];
    const save = (type, blacklist) => request('economy/' + type + '/blacklist', { blacklist });
    assert.deepEqual((await save('gacha', [...heroes, ...heroes])).gachaBlacklist, heroes);
    assert.deepEqual((await save('equip-gacha', gear)).equipBlacklist, gear);
    assert.deepEqual(await state(), { ...base, gacha_blacklist: heroes, equip_blacklist: gear });
    await save('gacha', []);
    assert.deepEqual(await state(), { ...base, equip_blacklist: gear });
    await save('equip-gacha', []);
    assert.deepEqual(await state(), base);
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
    const { cycle, serverNow, nextRefreshAt, refreshMs } = await request('economy/shop/current');
    assert.ok(Number.isFinite(serverNow) && serverNow >= cycle * refreshMs);
    assert.equal(nextRefreshAt, (cycle + 1) * refreshMs);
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
  await t.test('Guaranteed cards and equipment survive filters and failed purchases preserve pity', async () => {
    const { default: economy } = await import('../game-data/economy-data.js');
    const pity = { GACHA10011: 11, EQUIP_POOL_1: 13 };
    await pool.query('UPDATE player_economy SET pity=$1, money=1000 WHERE player_id=$2', [pity, guest.playerId]);
    const before = await state();
    await request('economy/gacha/roll', { poolId: 'GACHA40011', times: 10 }, 400);
    assert.deepEqual(await state(), before);
    const unit = await request('economy/gacha/roll', {
      poolId: 'GACHA10011', times: 3, blacklist: economy.GACHA_POOLS.GACHA10011.pool.map(c => c.name),
    });
    assert.equal(unit.results[0].rarity, 'Rare');
    assert.ok(unit.results[0]._guaranteed);
    assert.equal(unit.deck.length, before.deck.length + 1);
    assert.equal(unit.pity.EQUIP_POOL_1, 13);
    assert.ok(unit.pity.GACHA10011 <= 2);
    const gear = await request('economy/equip-gacha/roll', {
      poolId: 'EQUIP_POOL_1', times: 1, blacklist: economy.EQUIP_GACHA_POOLS.EQUIP_POOL_1.pool.map(i => i.name),
    });
    assert.ok(gear.results[0]._guaranteed);
    assert.ok(['Epic', 'Legendary'].includes(gear.results[0].rarity));
    assert.equal(gear.equipBag.length, 1);
    assert.deepEqual((await state()).pity, { GACHA10011: unit.pity.GACHA10011, EQUIP_POOL_1: 0 });
  });
  await progressFlow(t, request, cardIds);
  await t.test('A real server battle terminates and commits the displayed balance', async () => {
    const before = await state();
    const start = await request('battle/start', { mode: 'normal', stage: 1, cardIds });
    let reply;
    for (let round = 0; round < 65; round++) {
      reply = await request('battle/' + start.battleId + '/turn', {});
      const latest = new Map();
      for (const action of reply.actions) {
        assert.ok(action.logIndex <= reply.log.length);
        assert.ok(action.hp >= 0);
        latest.set(action.targetId, action.hp);
      }
      for (const unit of [...reply.playerTeam, ...reply.enemyTeam]) {
        if (latest.has(unit.instanceId)) assert.equal(latest.get(unit.instanceId), Math.max(0, unit.hp));
      }
      if (reply.finished) break;
    }
    assert.equal(reply.finished, true);
    assert.equal((await state()).money, before.money + (reply.win ? (reply.rewards.isFirstClear ? 60 : 24) : 0));
  });
  await billingFlow(t, request, value => { token = value; });
}
