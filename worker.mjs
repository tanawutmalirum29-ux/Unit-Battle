import { createServer } from 'node:http';
import { handleAsNodeRequest } from 'cloudflare:node';
import api from './api.js';
import database from './db/pool.js';
import pages from './page-routes.js';

// This number is an internal routing key in workerd. No TCP port is published.
const port = 3000;
createServer(api).listen(port);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/') return Response.redirect(new URL(pages.home, url), 302);
    if (path === '/health') return handleAsNodeRequest(port, request);
    if (path !== '/api' && !path.startsWith('/api/')) {
      if (Object.hasOwn(pages.aliases, path)) {
        url.pathname = pages.aliases[path];
        return env.ASSETS.fetch(new Request(url, request));
      }
      return env.ASSETS.fetch(request);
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
    if (!connectionString && path !== '/api/auth/config') {
      return Response.json(
        { error: 'Database not configured. Set DATABASE_URL or bind HYPERDRIVE.' },
        { status: 503 },
      );
    }
    return database.withDatabase(connectionString, ctx, () => handleAsNodeRequest(port, request));
  },
};
