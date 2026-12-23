import { createServer } from 'node:http';
import { handleAsNodeRequest } from 'cloudflare:node';
import { DurableObject } from 'cloudflare:workers';
import schema from './db/worker.sql';
import { sqlitePool, upgradeStore } from './db/worker-sqlite.mjs';
import api from './api.js';
import database from './db/pool.js';
import pages from './page-routes.js';
import adminSecret from './utils/admin-secret.js';

// This number is an internal routing key in workerd. No TCP port is published.
const port = 3000;
createServer(api).listen(port);

// One shared store keeps cross-player actions (trades, guilds and PvP) atomic.
// SQLite transactions serialize requests, including the async Express handlers.
export class GameStore extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const storage = ctx.storage;
    if (!storage.kv.get('schemaVersion')) {
      storage.transactionSync(() => {
        storage.sql.exec(schema);
        storage.kv.put('schemaVersion', 1);
      });
    }
    upgradeStore(storage);
  }

  async fetch(request) {
    const storage = this.ctx.storage;
    return storage.transaction(async (txn) => {
      const pool = sqlitePool(storage.sql);
      const response = await database.withStore(pool, () =>
        adminSecret.withAdminCode(this.env.ADMIN_CODE, () => handleAsNodeRequest(port, request)));
      if (pool.shouldRollback() || response.status >= 500) txn.rollback();
      return response;
    });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/') return Response.redirect(new URL(pages.home, url), 302);
    if (path === '/health') return handleAsNodeRequest(port, request);
    if (path !== '/api' && !path.startsWith('/api/')) {
      if (Object.hasOwn(pages.aliases, path)) url.pathname = pages.aliases[path];
      const response = await env.ASSETS.fetch(new Request(url, request));
      if (url.pathname === '/pages/admin-251029.html') {
        const out = new Response(response.body, response);
        out.headers.set('Cache-Control', 'no-store');
        out.headers.set('X-Robots-Tag', 'noindex');
        out.headers.set('X-Frame-Options', 'DENY');
        return out;
      }
      return response;
    }

    const limiter = path.startsWith('/api/battle/')
      ? env.BATTLE_LIMIT
      : request.method === 'GET'
        ? env.READ_LIMIT
        : env.WRITE_LIMIT;
    const ip = request.headers.get('CF-Connecting-IP') || '127.0.0.1';
    const { success } = await limiter.limit({ key: ip });
    if (!success) {
      return Response.json(
        { error: 'มีคำขอมากเกินไป กรุณารอสักครู่แล้วลองใหม่' },
        { status: 429, headers: { 'Retry-After': '60' } },
      );
    }

    const connectionString = env.HYPERDRIVE?.connectionString || env.DATABASE_URL;
    if (!connectionString) {
      return env.GAME_STORE.getByName('unit-battle').fetch(request);
    }
    return database.withDatabase(connectionString, ctx, () =>
      adminSecret.withAdminCode(env.ADMIN_CODE, () => handleAsNodeRequest(port, request)));
  },
};
