const test = require('node:test');
const assert = require('node:assert/strict');
const { unstable_readConfig } = require('wrangler');

test('Worker previews use their own game store and rate limit namespaces', () => {
  const config = unstable_readConfig({ config: 'wrangler.jsonc' });
  const preview = config.previews;
  assert.ok(preview);
  assert.deepEqual(preview.durable_objects.bindings, [{ name: 'GAME_STORE', class_name: 'GameStore' }]);
  assert.ok(config.migrations.some(m => m.new_sqlite_classes?.includes('GameStore')));
  const namespaces = new Set(config.ratelimits.map(limit => limit.namespace_id));
  for (const { name, simple } of config.ratelimits) {
    const limit = preview.ratelimits.find(item => item.name === name);
    assert.deepEqual(limit?.simple, simple);
    assert.match(limit.namespace_id, /^\d+$/);
    assert.ok(!namespaces.has(limit.namespace_id));
    namespaces.add(limit.namespace_id);
  }
});
