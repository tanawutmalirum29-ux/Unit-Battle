import { unstable_dev } from 'wrangler';

// Both local development and integration tests use workerd with a local database.
// Never let an existing Hyperdrive binding point at a hosted game during a test.
export async function startLocalWorker(vars, { test = false } = {}) {
  process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE = vars.DATABASE_URL;
  const worker = await unstable_dev('worker.mjs', {
    config: 'wrangler.jsonc',
    local: true,
    ip: '127.0.0.1',
    port: test ? 0 : Number(process.env.PORT || 8787),
    inspectorPort: 0,
    logLevel: test ? 'error' : 'warn',
    envFiles: [],
    vars,
    persist: false,
    experimental: {
      disableExperimentalWarning: true,
      disableDevRegistry: true,
      forceLocal: true,
      showInteractiveDevSession: false,
      watch: !test,
    },
  });
  return { root: 'http://127.0.0.1:' + worker.port, stop: () => worker.stop() };
}
