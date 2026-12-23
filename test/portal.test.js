const { test } = require('node:test');
const assert = require('node:assert/strict');

test('Pages denies admin URLs before redirects, assets or GAME', async () => {
  const { default: portal } = await import('../portal/site/_worker.js');
  const blocked = [
    '/admin-251029', '/admin-251029/', '/admin-251029.html',
    '/pages/admin-251029', '/pages/admin-251029.html',
    '/pages/ADMIN-251029.HTML', '/pages/%61dmin-251029.html',
    '/pages/%2561dmin-251029.html', '/pages%2fadmin-251029.html',
    '/pages//admin-251029.html', '/css/admin-theme.css',
    '/api/admin', '/api/admin/', '/api/admin/login', '/api/admin/players',
    '/API/ADMIN/login', '/api/%61dmin/login', '/api%2Fadmin/login',
    '/api/auth/../admin/login', '/api/admin;foo/login',
    '/api/unknown', '/api/%2561dmin/login',
  ];
  for (const origin of ['https://unitbattle.pages.dev', 'https://unitbattle-test.pages.dev',
    'https://preview.unitbattle.pages.dev', 'https://preview.unitbattle-test.pages.dev']) {
    for (const method of ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS']) {
      for (const path of blocked) {
        const env = { DEMO_PORTAL: origin.includes('unitbattle-test') ? '1' : '',
          GAME: { fetch() { assert.fail('GAME received ' + path); } },
          ASSETS: { fetch() { assert.fail('ASSETS received ' + path); } } };
        const response = await portal.fetch(new Request(origin + path + '?x=1', {
          method, headers: { Authorization: 'Bearer simulated-admin-token' },
        }), env);
        assert.equal(response.status, 404, method + ' ' + origin + path);
        assert.equal(response.headers.get('location'), null);
        assert.equal(response.headers.get('cache-control'), 'no-store');
      }
    }
  }
});

test('Pages preserves player requests, assets, queries and account deletion route', async () => {
  const { default: portal } = await import('../portal/site/_worker.js');
  const origin = 'https://unitbattle.pages.dev';
  const paths = ['/api/auth/register', '/api/auth/login', '/api/economy/state',
    '/api/battle/start', '/api/progress/normal/123', '/api/billing/catalog',
    '/api/players/friends', '/api/mailbox', '/api/guilds/list', '/api/pvp/status',
    '/api/daily/status', '/api/runs', '/api/leaderboard/normal', '/api/helpers/mine',
    '/dist/game.js', '/img/example.webp', '/manifest.json', '/sw.js'];
  for (const path of paths) {
    let seen;
    const request = new Request(origin + path + '?x=1', {
      method: 'POST', headers: { Authorization: 'Bearer player-token' }, body: 'payload',
    });
    const response = await portal.fetch(request, {
      GAME: { async fetch(req) { seen = req; return new Response('ok'); } },
    });
    assert.equal(response.status, 200);
    assert.equal(seen.url, request.url);
    assert.equal(seen.headers.get('authorization'), 'Bearer player-token');
    assert.equal(await seen.text(), 'payload');
  }
  const deletion = await portal.fetch(new Request(origin + '/api/account/delete-request'), {});
  assert.equal(deletion.status, 401);
  const home = await portal.fetch(new Request(origin + '/'), {});
  assert.equal(home.headers.get('location'), origin + '/pages/game.html');
});
