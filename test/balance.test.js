const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getSkillHandlers, applyStatusEffects, endRoundAll, addStatusEffect, runRound } = require('../battle/engine');
const { buildPlayerUnit, buildEnemyUnit } = require('../battle/team-builder');
const { STAGES, BOSSES } = require('../battle/stage-data');
const { getCharacterStats, CHARACTER_DB, GACHA_POOLS, EQUIP_GACHA_POOLS, normalReward,
  calcSellPrice, rollGachaOnce, rollEquipGachaOnce, infShardDrop, BOSS_REWARD_TIERS } = require('../game-data/economy-data');
const rules = require('../public/js/shared/summon-rules');
const { getRenderStats, isHealer, getFinalDef } = require('../public/js/shared/battle-math');
const ctx = { log() {} };

test('Every hero, upgraded skill, enemy and boss has a combat handler', () => {
  const handlers = getSkillHandlers();
  for (const unit of [...Object.values(CHARACTER_DB), ...Object.values(STAGES).flat(), ...Object.values(BOSSES)]) {
    for (const level of [1, 2, 3]) {
      const skill = unit.skill.replace(/ L[123]$/, ' L' + level);
      assert.equal(typeof handlers[skill], 'function', skill);
    }
  }
  assert.equal(isHealer({ skill: 'Bomb L1' }), false);
});

test('Freeze cast after the target moves blocks its next turn exactly once', async () => {
  const mage = buildPlayerUnit(getCharacterStats('นักเวทย์น้ำแข็ง'), 0);
  const foe = buildEnemyUnit(STAGES[1][0], 0, 'E');
  await getSkillHandlers()[mage.skill](mage, [mage], [foe], ctx);
  assert.ok(foe.hp < foe.maxHp);
  endRoundAll([foe], ctx);
  applyStatusEffects(foe, ctx);
  assert.equal(foe.skipTurn, true);
  endRoundAll([foe], ctx);
  applyStatusEffects(foe, ctx);
  assert.equal(foe.skipTurn, false);
});

test('Lethal damage over time ends the fight before the defeated unit attacks', async () => {
  const hero = buildPlayerUnit(getCharacterStats('อัศวิน'), 0);
  const foe = buildEnemyUnit(STAGES[1][1], 0, 'E');
  addStatusEffect(hero, { type: 'Burn', damage: 10000, turns: 3 }, ctx);
  const result = await runRound({ playerTeam: [hero], enemyTeam: [foe] }, ctx);
  assert.deepEqual(result, { finished: true, win: false });
  assert.equal(foe.hp, foe.maxHp);
  assert.equal(hero.hp, 0);
});

test('Upgraded cards keep their stored values and gear has diminishing flat bonuses', () => {
  const card = { ...getCharacterStats('Void Dragon'), atk: 500, equips: [{ stat: 'atk', bonus: 500 }] };
  const copy = structuredClone(card);
  const stats = getRenderStats(card);
  assert.equal(buildPlayerUnit(card, 0).atk, stats.atk);
  assert.ok(stats.atk > 470 && stats.atk < 700);
  assert.deepEqual(card, copy);
});

test('Every banner has an eligible weighted drop, resets on a hit, and keeps separate pity', () => {
  for (const [id, banner] of Object.entries({ ...GACHA_POOLS, ...EQUIP_GACHA_POOLS })) {
    const { limit, qualifies } = rules.progress(id);
    const pity = { other: 3 };
    const miss = banner.pool.find(i => !qualifies(i));
    const hit = banner.pool.find(qualifies);
    assert.ok(miss && hit, id);
    for (let i = 1; i < limit; i++) {
      assert.equal(rules.draw(id, pity, () => miss).guaranteed, false);
      assert.equal(pity[id], i);
    }
    const draw = rules.draw(id, pity, GACHA_POOLS[id] ? rollGachaOnce : rollEquipGachaOnce);
    assert.ok(draw.guaranteed && qualifies(draw.item), id);
    assert.equal(pity[id], 0);
    rules.draw(id, pity, () => miss);
    assert.equal(rules.draw(id, pity, () => hit).guaranteed, false);
    assert.deepEqual(pity, { other: 3, [id]: 0 });
  }
});

test('Expected resale after pity stays below the cheapest discounted unit price', () => {
  for (const [id, banner] of Object.entries(GACHA_POOLS)) {
    const { qualifies, limit } = rules.progress(id);
    const mean = (pool, fn) => pool.reduce((n, c) => n + c.rate * fn(c), 0) / pool.reduce((n, c) => n + c.rate, 0);
    const chance = mean(banner.pool, qualifies);
    // Mean interval between hits for a geometric distribution truncated at limit.
    const hitRate = chance / (1 - (1 - chance) ** limit);
    const price = hitRate * mean(banner.pool.filter(qualifies), calcSellPrice)
      + (1 - hitRate) * mean(banner.pool.filter(c => !qualifies(c)), calcSellPrice);
    assert.ok(price < banner.cost * .8, id);
  }
});

test('Clear bonuses, repeat payouts and boss tiers match the reward schedule', () => {
  for (let stage = 1; stage <= 500; stage++) {
    const full = normalReward(stage, true);
    assert.ok(normalReward(stage, false) < full && normalReward(stage, false) > 0);
    if (stage % 5 === 0) assert.ok(full >= normalReward(stage - 1, true) * 2);
  }
  for (const tiers of Object.values(BOSS_REWARD_TIERS)) {
    for (const { money: [min, max] } of tiers) assert.ok(min > 0 && min <= max);
  }
  for (const key of Object.keys(infShardDrop(1))) assert.ok(['shardGray', 'shardBlue'].includes(key));
});

test('Version 1 SQLite data survives repeated worker initialization', async () => {
  const { DatabaseSync } = require('node:sqlite');
  const { upgradeStore } = await import('../db/worker-sqlite.mjs');
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(require('node:fs').readFileSync('db/worker.sql', 'utf8'));
    db.exec("INSERT INTO players (id, username) VALUES ('p1', 'hero')");
    db.exec(`INSERT INTO player_economy (player_id,money,deck,bag,equip_bag)
      VALUES ('p1', 98765, '[{"id":"x","level":8}]', '{"shardRed":5}', '[{"id":"y"}]')`);
    const load = () => ({ ...db.prepare('SELECT * FROM player_economy').get() });
    const before = load();
    const kv = new Map([['schemaVersion', 1]]);
    const store = {
      kv: { get: k => kv.get(k), put: (k, v) => kv.set(k, v) },
      sql: db, transactionSync: fn => { db.exec('BEGIN'); fn(); db.exec('COMMIT'); },
    };
    upgradeStore(store);
    upgradeStore(store);
    assert.deepEqual(load(), { ...before, team_setup: null, pity: '{}' });
    assert.equal(kv.get('schemaVersion'), 3);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM play_receipts').get().count, 0);
  } finally {
    db.close();
  }
});

test('Lone healers duel instead of waiting forever', async () => {
  const hero = buildPlayerUnit(getCharacterStats('ศิษย์นักบวร'), 0);
  const foe = buildEnemyUnit(STAGES[1][3], 0, 'E');
  const state = { playerTeam: [hero], enemyTeam: [foe], mode: 'normal' };
  for (let n = 0; n < 60; n++) {
    if ((await runRound(state, ctx)).finished) return;
  }
  assert.fail('Healer duel timed out');
});

test('Tower loot uses the same schedule as the economy and later floors unlock stronger shards', () => {
  const tower = require('../public/js/shared/inf-data');
  const economy = require('../game-data/economy-data');
  for (const floor of [1, 25, 500, 1000]) {
    for (const unit of tower.generateInfStage(floor)) {
      assert.ok(getSkillHandlers()[unit.skill]);
      assert.equal(unit.reward, economy.infStageReward(floor));
      assert.ok(unit.hp <= 85 * tower.STAGE1_FIXED_STATS[unit.class].hp);
    }
  }
  assert.equal(infShardDrop(1000).shardSky, 1);
  assert.ok(economy.infStageReward(25) > economy.infStageReward(26));
});

test('PvP alternates initiative and reduces defense on both sides only in rounds 13–22', async () => {
  const card = { id: 'p', name: 'tank', hp: 20000, atk: 30, def: 10 };
  for (const mode of ['pvp', 'normal']) {
    const player = buildPlayerUnit(card, 0);
    const defender = buildEnemyUnit(card, 0, 'E');
    const state = { playerTeam: [player], enemyTeam: [defender], mode };
    let previous;
    for (let n = 1; n <= 24; n++) {
      const order = [];
      const result = await runRound(state, { log() {}, trackDamage(user) { order.push(user.isEnemy); } });
      assert.equal(result.finished, false);
      assert.equal(order.length, 2);
      assert.notEqual(order[0], order[1]);
      if (mode === 'normal') assert.equal(order[0], false);
      else if (n > 1) assert.notEqual(order[0], previous);
      previous = order[0];
      for (const unit of [player, defender]) {
        const expected = mode === 'normal' ? 10 : Math.max(0, Math.min(10, 22 - n));
        assert.equal(getFinalDef(unit), expected);
        assert.equal(unit.def, 10);
      }
    }
  }
});

test('A healer on cooldown can attack while a teammate is still alive', async () => {
  const healer = buildPlayerUnit(getCharacterStats('ศิษย์นักบวร'), 1);
  const ally = buildPlayerUnit(getCharacterStats('อัศวิน'), 0);
  const foe = buildEnemyUnit({ name: 'tank', hp: 20000, atk: 20, def: 1 }, 0, 'E');
  healer.cooldown = 2;
  const hits = [];
  await runRound({ playerTeam: [ally, healer], enemyTeam: [foe], mode: 'normal' },
    { log() {}, trackDamage(user) { hits.push(user); } });
  assert.ok(hits.includes(healer));
});
