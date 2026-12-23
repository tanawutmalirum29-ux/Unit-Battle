import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { startLocalWorker } from '../db/local-worker.mjs';
import portal from '../portal/site/_worker.js';

test('Worker-only admin and Pages players share an isolated game store', async (t) => {
  const code = randomUUID();
  const worker = await startLocalWorker({ ADMIN_CODE: code, DATABASE_URL: '' }, { test: true });
  t.after(() => worker.stop());
  const origin = 'https://unitbattle.pages.dev';
  const env = { GAME: { fetch(req) {
    const url = new URL(req.url);
    return fetch(new Request(worker.root + url.pathname + url.search, req));
  } } };
  async function call(viaPages, path, { method = 'GET', token, body, status = 200 } = {}) {
    const req = new Request((viaPages ? origin : worker.root) + path, {
      method, headers: { 'Content-Type': 'application/json', ...(token ? {Authorization: 'Bearer ' + token} : {}) },
      ...(body !== undefined ? {body: JSON.stringify(body)} : {}),
    });
    const res = viaPages ? await portal.fetch(req, env) : await fetch(req);
    const data = await res.json();
    assert.equal(res.status, status, path + ' ' + JSON.stringify(data));
    return data;
  }
  const page = await fetch(worker.root + '/admin-251029');
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('cache-control'), 'no-store');
  assert.match(await page.text(), /id="gateScreen"/);
  for (const body of [{ code: 'incorrect' }, {}]) {
    await call(false, '/api/admin/login', {method:'POST', body, status:401});
  }
  await call(false, '/api/admin/players', {status:401});
  const {token: adminToken} = await call(false, '/api/admin/login', {method:'POST', body:{code}});
  await call(true, '/api/admin/login', {method:'POST', body:{code}, status:404});
  await call(true, '/api/admin/players', {token:adminToken, status:404});
  const credentials = {username:'BoundaryTest', pin:'123456'};
  const registered = await call(true, '/api/auth/register', {method:'POST', body:credentials});
  const player = await call(true, '/api/auth/login', {method:'POST', body:credentials});
  assert.equal(player.playerId, registered.playerId);
  const token = player.token;
  const before = await call(true, '/api/economy/state', {token});
  const adminPath = '/api/admin/players/' + player.playerId;
  const adminBefore = await call(false, adminPath, {token:adminToken});
  assert.equal(adminBefore.money, before.money);
  const catalog = await call(false, '/api/admin/catalog', {token:adminToken});
  const cardName = catalog.characters.find(card => !before.deck.some(owned => owned.name === card.name)).name;
  const equipName = catalog.equips[0].name;
  const {mailId} = await call(false, adminPath + '/mail', {method:'POST', token:adminToken,
    body:{subject:'Boundary regression', money:37, bagKey:'memoryRare', bagQty:2, cardName, equipName}});
  const mails = await call(true, '/api/mailbox', {token});
  assert.ok(mails.some(mail => String(mail.id) === String(mailId)));
  await call(true, '/api/mailbox/' + mailId + '/claim', {method:'POST', token, body:{}});
  const after = await call(true, '/api/economy/state', {token});
  assert.equal(after.money, before.money + 37);
  assert.equal(Number(after.bag.memoryRare), Number(before.bag.memoryRare || 0) + 2);
  assert.equal((await call(false, adminPath, {token:adminToken})).money, after.money);
  assert.ok(after.deck.some(card => card.name === cardName));
  assert.ok(after.equip_bag.some(equip => equip.name === equipName));
  await call(false, adminPath, {method:'PATCH', token:adminToken, body:{status:'banned', reason:'local regression'}});
  await call(true, '/api/economy/state', {token, status:403});
  await call(true, '/api/auth/login', {method:'POST', body:credentials, status:403});
  await call(false, adminPath, {method:'PATCH', token:adminToken, body:{status:'active'}});
  assert.equal((await call(true, '/api/economy/state', {token})).money, after.money);
  await call(false, adminPath + '/admin-status', {method:'PATCH', token:adminToken, body:{isAdmin:true}});
  assert.equal((await call(false, adminPath, {token:adminToken})).isAdmin, true);
  const privileged = await call(true, '/api/economy/state', {token});
  assert.ok(privileged.money > after.money);
  assert.ok(privileged.deck.length > after.deck.length);
  await call(false, adminPath + '/admin-status', {method:'PATCH', token:adminToken, body:{isAdmin:false}});
  assert.equal((await call(false, adminPath, {token:adminToken})).isAdmin, false);
  // The three earlier login attempts count toward the existing 10/15 minute limit.
  for (let i = 0; i < 7; i++) {
    await call(false, '/api/admin/login', {method:'POST', body:{code:'incorrect'}, status:401});
  }
  await call(false, '/api/admin/login', {method:'POST', body:{code}, status:429});
  await call(false, '/api/admin/logout', {method:'POST', token:adminToken, body:{}});
  await call(false, '/api/admin/players', {token:adminToken, status:401});
});
