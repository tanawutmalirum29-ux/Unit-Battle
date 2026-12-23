import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export async function billingFlow(t, request, changeAccount) {
  await t.test('Lost responses and concurrent top-ups credit exactly once with server-set amounts', async () => {
    const before = Number((await request('economy/state')).money);
    const order = {product:'coins_1000', token:'demo.' + randomUUID(), coins:99999999};
    const catalog = await request('billing/catalog');
    assert.equal(catalog.source, 'demo');
    assert.equal(catalog.packs.coins_1000, 1000);
    await request('billing/claim', {...order, product:'invented'}, 400);
    await request('billing/claim', {...order, token:'not-a-receipt'}, 400);
    const results = await Promise.all([request('billing/claim', order), request('billing/claim', order)]);
    assert.equal(results.filter(r => !r.duplicate).length, 1);
    assert.equal((await request('billing/claim', order)).duplicate, true);
    await request('billing/claim', {...order, product:'coins_5500'}, 409);
    assert.equal(Number((await request('economy/state')).money), before + 1000);
    changeAccount((await request('auth/guest', {})).token);
    await request('billing/claim', order, 409);
    assert.equal(Number((await request('economy/state')).money), 400);
  });
}
