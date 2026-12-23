const test = require('node:test');
const assert = require('node:assert/strict');
const { authorized, mode, packs, account } = require('../utils/play-billing');

test('Store is disabled without the isolated Worker and never accepts a production payment mode', () => {
  assert.equal(mode({}), 'off');
  assert.equal(mode({PLAY_MODE:'demo'}), 'off');
  const sandbox = {DEMO_STORE:'unit-battle-test'};
  assert.equal(mode({...sandbox, PLAY_MODE:'live', PLAY_SERVICE_ACCOUNT:'{}'}), 'off');
  assert.equal(mode({...sandbox, PLAY_MODE:'license'}), 'off');
  assert.equal(mode({...sandbox, PLAY_MODE:'demo'}), 'demo');
  assert.equal(mode({...sandbox, PLAY_MODE:'license', PLAY_SERVICE_ACCOUNT:'{}'}), 'license');
  assert.deepEqual(Object.values(packs), [1000, 5500, 12000]);
});

test('License tests require a settled, unconsumed Google test order for the exact account and pack', () => {
  const sku = 'coins_1000';
  const owner = account('player');
  const item = {productId:sku, productOfferDetails:{
    quantity:1, refundableQuantity:1, consumptionState:'CONSUMPTION_STATE_YET_TO_BE_CONSUMED',
  }};
  const order = {testPurchaseContext:{}, purchaseStateContext:{purchaseState:'PURCHASED'},
    obfuscatedExternalAccountId:owner, productLineItem:[item]};
  assert.equal(authorized(order, owner, sku), true);
  assert.equal(authorized(order, account('other'), sku), false);
  assert.equal(authorized(order, owner, 'coins_12000'), false);
  for (const change of [
    {testPurchaseContext:null}, {productLineItem:[]}, {productLineItem:[item, item]},
    {purchaseStateContext:{purchaseState:'PENDING'}}, {purchaseStateContext:{purchaseState:'CANCELLED'}},
    ...[{quantity:2}, {refundableQuantity:0}, {consumptionState:'CONSUMPTION_STATE_CONSUMED'}].map(details =>
      ({productLineItem:[{...item, productOfferDetails:{...item.productOfferDetails, ...details}}]})),
  ]) assert.equal(authorized({...order,...change}, owner, sku), false);
});
