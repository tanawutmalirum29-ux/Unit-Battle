// Only the SQL dialect used by this game's parameterized queries is supported.
// User values remain bound parameters, including arrays passed to ANY().
const jsonFields = new Set([
  'deck', 'bag', 'pity', 'team_setup', 'equip_bag', 'equip_blacklist', 'gacha_blacklist', 'cards', 'card_ids',
  'equipped_badges', 'owned_frames', 'reward_card', 'reward_equip', 'items_awarded',
  'log', 'state', 'permissions', 'rank_permissions',
]);
const boolFields = new Set([
  'is_guest', 'is_admin', 'win', 'converted_to_money', 'went_negative',
  'extra_capacity_purchased', 'rewards_sent',
]);

// The base schema is v1. Apply the same additive steps to both fresh and populated stores.
export function upgradeStore(storage) {
  if (storage.kv.get('schemaVersion') < 2) {
    storage.transactionSync(() => {
      storage.sql.exec("ALTER TABLE player_economy ADD COLUMN pity TEXT NOT NULL DEFAULT '{}'");
      storage.sql.exec("ALTER TABLE player_economy ADD COLUMN team_setup TEXT");
      storage.kv.put('schemaVersion', 2);
    });
  }
  if (storage.kv.get('schemaVersion') < 3) {
    storage.transactionSync(() => {
      storage.sql.exec(`CREATE TABLE IF NOT EXISTS play_receipts (
        token_hash TEXT PRIMARY KEY NOT NULL,
        player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        product_id TEXT NOT NULL,
        coins INTEGER NOT NULL CHECK (coins > 0),
        source TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );`);
      storage.kv.put('schemaVersion', 3);
    });
  }
}

function bind(value) {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') return JSON.stringify(value);
  if (typeof value === 'boolean') return Number(value);
  return value;
}

function decode(row) {
  for (const name in row) {
    if (row[name] == null) continue;
    if (jsonFields.has(name)) row[name] = JSON.parse(row[name]);
    if (boolFields.has(name)) row[name] = Boolean(row[name]);
  }
  return row;
}

function translate(text) {
  // ISO UTC strings sort chronologically and match Date.toISOString().
  return text
    .replace(/\s+FOR UPDATE(?: OF \w+)?\s*$/i, '')
    .replace(/\bILIKE\b/gi, 'LIKE')
    .replace(/\bjsonb_array_length\(/gi, 'json_array_length(')
    .replace(/\bGREATEST\(/gi, 'max(')
    .replace(/\bLEAST\(/gi, 'min(')
    .replace(/= ANY\((\$\d+)(?:::\w+\[\])?\)/gi, 'IN (SELECT value FROM json_each($1))')
    .replace(/::(?:bigint|int)\b/gi, '')
    .replace(/ceil\(extract\(epoch FROM expires_at - now\(\)\)\)/i, "unixepoch(expires_at) - unixepoch('now')")
    .replace(/FLOOR\(EXTRACT\(EPOCH FROM \(now\(\) - player_playtime.last_heartbeat_at\)\)\)/i,
      "unixepoch('now') - unixepoch(player_playtime.last_heartbeat_at)")
    .replace(/now\(\)\s*([+-])\s*interval '(\d+ \w+)'/gi, "strftime('%Y-%m-%dT%H:%M:%fZ','now','$1$2')")
    .replace(/now\(\) ([+-]) \((\$\d+) \|\| ' (\w+)'\)::interval/gi,
      "strftime('%Y-%m-%dT%H:%M:%fZ','now','$1' || $2 || ' $3')")
    .replace(/\bnow\(\)/gi, "strftime('%Y-%m-%dT%H:%M:%fZ','now')")
    .replace(/\$(\d+)/g, '?$1');
}

// Each HTTP request is already inside one Durable Object storage transaction.
// An explicit rollback or an unfinished route transaction aborts its writes.
export function sqlitePool(sql) {
  let pending = false;
  let aborted = false;
  const pool = {
    connect: async () => pool,
    release() {},
    shouldRollback: () => aborted || pending,
    async query(text, params = []) {
      if (text === 'BEGIN') { pending = true; return; }
      if (text === 'ROLLBACK') { aborted = true; return; }
      if (text === 'COMMIT') { pending = false; return; }
      try {
        const cursor = sql.exec(translate(text), ...params.map(bind));
        const rows = cursor.toArray().map(decode);
        return { rows, rowCount: rows.length || cursor.rowsWritten };
      } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) error.code = '23505';
        throw error;
      }
    },
  };
  return pool;
}
