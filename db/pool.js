const { AsyncLocalStorage } = require('node:async_hooks');
const { Pool } = require('pg');

const isWorker = globalThis.navigator?.userAgent === 'Cloudflare-Workers';
if (isWorker) {
  // A Worker cannot share a TCP socket across requests. Preserve the pool API
  // used by all routes, including client.connect()/release() transactions.
  const storage = new AsyncLocalStorage();
  function current() {
    const pool = storage.getStore();
    if (!pool) throw new Error('PostgreSQL access outside the current request');
    return pool;
  }
  module.exports = {
    isWorker,
    query: (...args) => current().query(...args),
    connect: (...args) => current().connect(...args),
    withStore: (store, dispatch) => storage.run(store, dispatch),
    async withDatabase(connectionString, ctx, dispatch) {
      const pool = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 10000 });
      try {
        return await storage.run(pool, dispatch);
      } finally {
        ctx.waitUntil(pool.end());
      }
    },
  };
} else {
  // Local development, migrations and long-lived Node hosts reuse one pool.
  const connectionString = process.env.DATABASE_URL;
  const pool = new Pool({
    connectionString,
    ssl: connectionString?.includes('railway') ? { rejectUnauthorized: false } : false,
  });
  pool.isWorker = false;
  module.exports = pool;
}
