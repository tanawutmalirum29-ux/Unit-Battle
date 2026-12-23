const PACKAGE = 'dev.pages.unitbattle.game';
const BASE = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PACKAGE + '/purchases/';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const bytes = new TextEncoder();
const encode = data => btoa(String.fromCharCode(...data)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const field = data => encode(bytes.encode(JSON.stringify(data)));
let access;

async function accessToken(env, http) {
  const { client_email: email, private_key: key } = JSON.parse(env.PLAY_SERVICE_ACCOUNT);
  const time = Math.floor(Date.now() / 1000);
  if (access?.email === email && access.until > time + 60) return access.token;
  const pem = key.replace(/-----[^-]+-----|\s+/g, '');
  const signingKey = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)),
    {name:'RSASSA-PKCS1-v1_5', hash:'SHA-256'}, false, ['sign']);
  const claims = field({ alg:'RS256', typ:'JWT' }) + '.' + field({
    iss: email, scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: TOKEN_URL, iat: time, exp: time + 3600,
  });
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', signingKey, bytes.encode(claims));
  const body = new URLSearchParams({
    grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: claims + '.' + encode(new Uint8Array(signature)),
  });
  const r = await http(TOKEN_URL, { method:'POST', body });
  if (!r.ok) throw new Error('Play authorization failed');
  const data = await r.json();
  if (!data.access_token) throw new Error('No access token');
  access = {email, token:data.access_token, until:time + Number(data.expires_in)};
  return access.token;
}

const { createHash } = require('node:crypto');
const packs = Object.freeze({ coins_1000: 1000, coins_5500: 5500, coins_12000: 12000 });
const hash = value => createHash('sha256').update(value).digest('hex');
const account = playerId => hash(PACKAGE + ':' + playerId);

// The public demo must be a separate Worker, never a client flag on the production game.
function mode(env) {
  if (env.DEMO_STORE !== 'unit-battle-test') return 'off';
  if (env.PLAY_MODE === 'demo') return 'demo';
  if (env.PLAY_MODE === 'license' && env.PLAY_SERVICE_ACCOUNT) return 'license';
  return 'off';
}

function authorized(order, owner, sku) {
  const item = order?.productLineItem?.[0];
  const offer = item?.productOfferDetails;
  return Boolean(order?.testPurchaseContext && order.purchaseStateContext?.purchaseState === 'PURCHASED' &&
    order.obfuscatedExternalAccountId === owner && order.productLineItem?.length === 1 &&
    Object.hasOwn(packs, sku) && item?.productId === sku &&
    offer?.consumptionState === 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED' &&
    (offer.quantity ?? 1) === 1 && (offer.refundableQuantity ?? 1) === 1);
}

async function verifyPlay(env, owner, sku, token, http = fetch) {
  const headers = { Authorization:'Bearer ' + await accessToken(env, http) };
  const purchase = await http(BASE + 'productsv2/tokens/' + encodeURIComponent(token), {headers});
  if (!purchase.ok) return false;
  return authorized(await purchase.json(), owner, sku);
}

module.exports = { mode, packs, account, hash, verifyPlay, authorized };
