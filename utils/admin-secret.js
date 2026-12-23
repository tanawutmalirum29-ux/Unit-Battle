const { AsyncLocalStorage } = require('node:async_hooks');
const store = new AsyncLocalStorage();
const isWorker = globalThis.navigator?.userAgent === 'Cloudflare-Workers';

// Cloudflare dispatch explicitly supplies env.ADMIN_CODE; no process.env
// fallback in a Worker. Local Node development retains its existing env setup.
function withAdminCode(code, dispatch) {
  return store.run(typeof code === 'string' ? code : '', dispatch);
}
function getAdminCode() {
  return isWorker ? store.getStore() : process.env.ADMIN_CODE;
}
module.exports = { withAdminCode, getAdminCode };
