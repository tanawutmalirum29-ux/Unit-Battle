import { billingFlow } from './billing-flow.mjs';
import { progressFlow } from './progress-flow.mjs';
// Run with a fresh, non-persistent SQLite Durable Object in workerd.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { startLocalWorker } from '../db/local-worker.mjs';

test('Cloudflare Worker with built-in storage and no external PostgreSQL', async (t) => {
  const code = randomUUID();
  const worker = await startLocalWorker({ ADMIN_CODE: code, DATABASE_URL: '', PLAY_MODE:'demo', DEMO_STORE:'unit-battle-test' }, { test: true });
  t.after(() => worker.stop());
  let token;
  async function request(path, body, expected = 200) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(worker.root + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    assert.ok([expected].flat().includes(response.status), path + ' ' + response.status + ' ' + (result.error || ''));
    return result;
  }
  const state = () => request('economy/state');
  assert.deepEqual(await request('leaderboard/normal'), []);
  const guest = await request('auth/guest', {});
  token = guest.token;
  const base = await state();
  const cardIds = base.deck.map((c) => c.id);
  assert.equal(base.money, 400);
  assert.equal(new Set(cardIds).size, 4);
  const credentials = { username: 'นักรบทดสอบ', pin: '123456' };
  await request('auth/upgrade', credentials);
  await request('auth/login', { ...credentials, pin: '1234' }, 401);
  const player = await request('auth/login', credentials);
  assert.equal(guest.playerId, player.playerId);
  await request('economy/state', undefined, 401);
  token = player.token;
  assert.deepEqual(await state(), base);
  await t.test('Shop purchases roll back if the player cannot pay', async () => {
    const { cycle, cards } = await request('economy/shop/current');
    const expensive = cards.find((card) => card.price > 400);
    assert.ok(expensive);
    await request('economy/shop/buy', { cycle, slotIndex: expensive.slotIndex }, 400);
    assert.deepEqual((await request('economy/shop/my-status')).lockedRarities, []);
    assert.deepEqual(await state(), base);
  });
  await t.test('Parallel summons and daily claims cannot double-spend or double-credit', async () => {
    const roll = () => request('economy/gacha/roll', { poolId: 'GACHA10011', times: 1, blacklist: [] });
    await Promise.all([roll(), roll(), roll()]);
    assert.equal((await state()).money, 100);
    assert.equal((await state()).deck.length, 7);
    const claim = () => request('daily/login/claim', {}, [200, 409]);
    const claims = await Promise.all([claim(), claim()]);
    assert.equal(claims.filter((c) => !c.error).length, 1);
    assert.equal((await request('daily/status')).login.totalClaims, 1);
    await request('daily/weekly/status');
    await request('daily/monthly/status');
  });
  await progressFlow(t, request, cardIds);
  await t.test('Battle turns persist and commit the displayed reward', async () => {
    const before = await state();
    const start = await request('battle/start', { mode: 'normal', stage: 1, cardIds });
    let round;
    for (let n = 0; n < 65; n++) {
      round = await request('battle/' + start.battleId + '/turn', {});
      if (round.finished) break;
    }
    assert.ok(round.finished);
    assert.equal((await state()).money, before.money + (round.win ? (round.rewards.isFirstClear ? 60 : 24) : 0));
    await request('progress/normal/' + player.playerId);
    await request('progress/inf/' + player.playerId);
    await request('leaderboard/normal');
  });
  await t.test('Player, social, mailbox and admin routes use the same store', async () => {
    for (const route of ['players/friends', 'players/badges', 'players/cosmetics', 'mailbox',
      'helpers/mine', 'helpers/friends', 'guilds/mine', 'guilds/list', 'pvp/status']) await request(route);
    await request('players/heartbeat', {});
    await request('players/heartbeat', {});
    token = (await request('admin/login', { code })).token;
    await request('admin/players');
    const { season } = await request('admin/pvp/season/start', { durationDays: 30 });
    assert.ok(Date.parse(season.ends_at) > Date.now());
    token = player.token;
    await request('pvp/status');
    await request('pvp/defense', { cardIds });
    assert.deepEqual((await request('pvp/defense')).cardIds, cardIds);
    await request('pvp/opponents');
    await request('pvp/leaderboard');
  });
  await billingFlow(t, request, value => { token = value; });
});
