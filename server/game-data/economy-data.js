// File: server/game-data/economy-data.js
// game-data/economy-data.js
//
// Server-authoritative numbers that decide the game's economy: character stats,
// stage rewards/drops, shop prices, gacha rates/costs, boss reward tiers, upgrade costs.
//
// STATUS: de-dup complete. CHARACTER_DB, STAGE_DROPS/STAGE_REWARDS, GACHA_POOLS,
// BOSS_REWARD_TIERS, SHOP_CARD_POOL, EQUIP_GACHA_POOLS, and the UPGRADE_*/
// SKILL_UPGRADE_* formulas are all require()'d directly from the same files the
// client <script>-loads (public/js/data/*.js, public/js/core/drops.js,
// public/js/modes/BOSS/bossmap.js). Those files were given a small UMD-style
// footer (`if (typeof module !== "undefined") module.exports = {...}`) that only
// runs under Node, so client behavior is unchanged. Edit the numbers in ONE
// place now (the client file) and both sides pick it up automatically.
//
// Files that mixed data together with DOM/UI code (equip-gacha.js, upgrade.js,
// upgradeSkills.js, shop-data.js) had their pure-data pieces split out into
// sibling *-data.js / *-formulas.js / *-pools.js files first (loaded via
// <script> before the original file on the client, same as character-data.js
// already was for gacha-data.js) — those split-out files are what's require()'d
// below. The original files keep their UI/DOM code and are never require()'d
// directly (they still run browser-only top-level statements like
// document.addEventListener(...) that would throw under Node).
const characterData = require("../public/js/data/character-data.js");
const CHARACTER_DB = characterData.CHARACTER_DB;
const getCharacterStats = characterData.getCharacterStats;

// ---------------------------------------------------------------------------
// Stage rewards / drops (NORMAL mode) — require()'d from public/js/core/drops.js
// (the same file the client loads), instead of a hand-copied literal.
// ---------------------------------------------------------------------------
const dropsData = require("../public/js/core/drops.js");
const STAGE_DROPS = dropsData.STAGE_DROPS;
const STAGE_REWARDS = dropsData.STAGE_REWARDS;

// Single source of truth lives in middleware/anticheat.js — re-exported here
// under the economy-facing name so routes/economy.js doesn't need to know
// about the anticheat module's internals. Do NOT hand-copy this number again;
// change MIN_MS_PER_STAGE in anticheat.js and both sides update together.
const { MIN_MS_PER_STAGE } = require("../middleware/anticheat.js");
const MIN_MS_PER_NORMAL_CLAIM = MIN_MS_PER_STAGE;

// ---------------------------------------------------------------------------
// Shop card pool — require()'d from public/js/data/shop-pool-data.js (the
// same file the client <script>-loads, right after character-data.js). Prices
// are in the clear here same as before — the client-side XOR "encoding" of
// prices was cosmetic, not real protection.
// ---------------------------------------------------------------------------
const shopPoolData = require("../public/js/data/shop-pool-data.js");
const SHOP_CARD_POOL = shopPoolData.SHOP_CARD_POOL;

const SHOP_SLOTS = [
  { rarity: "Cosmic", emptyChance: 0.9999 },
  { rarity: "Mythical", emptyChance: 0.8 }, { rarity: "Mythical", emptyChance: 0.8 },
  { rarity: "Legendary", emptyChance: 0.6 }, { rarity: "Legendary", emptyChance: 0.6 },
  { rarity: "Legendary", emptyChance: 0.6 }, { rarity: "Legendary", emptyChance: 0.6 },
  { rarity: "Epic", emptyChance: 0.5 }, { rarity: "Epic", emptyChance: 0.5 }, { rarity: "Epic", emptyChance: 0.5 },
  { rarity: "Epic", emptyChance: 0.5 }, { rarity: "Epic", emptyChance: 0.5 },
  { rarity: "Rare", emptyChance: 0.3 }, { rarity: "Rare", emptyChance: 0.3 }, { rarity: "Rare", emptyChance: 0.3 },
  { rarity: "Rare", emptyChance: 0.3 }, { rarity: "Rare", emptyChance: 0.3 }, { rarity: "Rare", emptyChance: 0.3 },
  { rarity: "Rare", emptyChance: 0.3 }, { rarity: "Rare", emptyChance: 0.3 },
];

const SHOP_REFRESH_INTERVAL_MS = 300000; // 5 min, matches client REFRESH_INTERVAL

function currentShopCycle() {
  return Math.floor(Date.now() / SHOP_REFRESH_INTERVAL_MS);
}

// Deterministic-ish generation is not required to match the client's old random shop;
// the server now OWNS the shop, so this becomes the one true generator. Called once per
// cycle and cached in the shop_cycles table (see routes/economy.js).
function generateShopDeck() {
  const cards = [];
  SHOP_SLOTS.forEach((slot, i) => {
    if (Math.random() < slot.emptyChance) return;
    const pool = SHOP_CARD_POOL[slot.rarity];
    const card = pool[Math.floor(Math.random() * pool.length)];
    if (card) cards.push({ ...card, slotIndex: i });
  });
  return cards;
}

// ---------------------------------------------------------------------------
// Gacha pools (rate = weight, not %) — ported from public/js/data/gacha-data.js
// ---------------------------------------------------------------------------
const gachaData = require("../public/js/data/gacha-data.js");
const GACHA_POOLS = gachaData.GACHA_POOLS;

function rollGachaOnce(poolId) {
  const g = GACHA_POOLS[poolId];
  if (!g) return null;
  const total = g.pool.reduce((s, c) => s + c.rate, 0);
  let r = Math.random() * total;
  for (const card of g.pool) {
    r -= card.rate;
    if (r <= 0) return card;
  }
  return g.pool[g.pool.length - 1];
}


// ---------------------------------------------------------------------------
// Equipment gacha pools — require()'d from public/js/data/equip-gacha-pools.js
// (the same file the client <script>-loads, right before equip-gacha.js).
// Previously this whole system (cost, weighted roll, item creation) ran only in
// the browser and wrote straight to localStorage["equipBag"] — a player could
// call gachaEquipPull() from devtools for free items, or edit the bag directly.
// This is now the only place the roll/cost/stat numbers are allowed to live;
// equip-gacha.js on the client is display-only (renders the banners) and no
// longer decides cost, randomness, or what enters the bag.
// ---------------------------------------------------------------------------
const equipGachaPoolData = require("../public/js/data/equip-gacha-pools.js");
const EQUIP_GACHA_POOLS = equipGachaPoolData.EQUIP_GACHA_POOLS;

// Matches customRound() in the old client equip-gacha.js.
function customRoundEquip(num) {
  return (num % 1) >= 0.5 ? Math.ceil(num) : Math.floor(num);
}

function rollEquipGachaOnce(poolKey) {
  const poolObj = EQUIP_GACHA_POOLS[poolKey];
  if (!poolObj) return null;
  const pool = poolObj.pool;
  const total = pool.reduce((s, it) => s + it.rate, 0);
  let r = Math.random() * total;
  let template = pool[pool.length - 1];
  for (const it of pool) {
    if (r < it.rate) { template = it; break; }
    r -= it.rate;
  }
  return {
    name: template.name,
    type: template.type,
    stat: template.stat,
    rarity: template.rarity,
    bonus: customRoundEquip(template.base),
    mode: template.mode || "flat",
  };
}

function equipGachaCost(poolKey, times) {
  const poolObj = EQUIP_GACHA_POOLS[poolKey];
  if (!poolObj) return null;
  let totalCost = poolObj.cost * times;
  if (times === 3) totalCost = Math.floor(totalCost * 0.9);
  if (times === 10) totalCost = Math.floor(totalCost * 0.8);
  return totalCost;
}

// ---------------------------------------------------------------------------
// INF mode reward/drop formulas — ported from public/js/modes/INF/inf-mode.js
// ---------------------------------------------------------------------------
const MAX_INF_STAGE = 1000;
const INF_SHARD_TYPES = ["shardGray", "shardBlue", "shardPurple", "shardGold", "shardRed", "shardSky"];
const INF_SHARD_PIECE_RANGES = [
  { min: 1, max: 99, pieces: [1, 3] },
  { min: 100, max: 222, pieces: [2, 4] },
  { min: 223, max: 500, pieces: [3, 5] },
  { min: 501, max: Infinity, pieces: [4, 5] },
];

function randIntInclusive(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function infStageReward(stage) {
  return stage * 10 + Math.floor(Math.random() * 5);
}

function infShardDrop(stage) {
  if (stage === MAX_INF_STAGE) {
    const d = {};
    INF_SHARD_TYPES.forEach(t => { d[t] = 1; });
    return d;
  }
  const range = INF_SHARD_PIECE_RANGES.find(r => stage >= r.min && stage <= r.max)
    || INF_SHARD_PIECE_RANGES[INF_SHARD_PIECE_RANGES.length - 1];
  const total = randIntInclusive(range.pieces[0], range.pieces[1]);
  const drop = {};
  for (let i = 0; i < total; i++) {
    const t = INF_SHARD_TYPES[Math.floor(Math.random() * INF_SHARD_TYPES.length)];
    drop[t] = (drop[t] || 0) + 1;
  }
  return drop;
}

// ---------------------------------------------------------------------------
// Boss reward tiers — require()'d from public/js/modes/BOSS/bossmap.js (the
// same BOSSES data the client renders from). NOTE: while these were still two
// separate copies, they had drifted — bossmap.js had a dragon tier at
// dmg:4500000 that was clearly meant to be 450000 (it sat out of order between
// the 400000 and 500000 tiers). Fixed at the source (bossmap.js) as part of
// this de-dup so both sides now use the corrected value.
// ---------------------------------------------------------------------------
const bossData = require("../public/js/modes/BOSS/bossmap.js");
const BOSS_REWARD_TIERS = bossData.BOSS_REWARD_TIERS;

// Highest-DPS-possible guess for anti-cheat plausibility check on boss claims.
// NOT precisely tuned to real combat math (that lives in skills/*.js) — treat this
// the same way MIN_MS_PER_STAGE is treated: revisit once you've measured a real
// best-case clear. Deliberately generous so legit fast clears aren't flagged.
const BOSS_MAX_DPS = 5000;

function rewardForTier(bossId, damageDone) {
  const tiers = BOSS_REWARD_TIERS[bossId];
  if (!tiers) return null;
  let best = null;
  for (const t of tiers) {
    if (damageDone >= t.dmg) best = t;
  }
  return best;
}

function rollRange(range) {
  if (!Array.isArray(range)) return Number(range) || 0;
  return randIntInclusive(range[0], range[1]);
}

// ---------------------------------------------------------------------------
// Card level upgrade (shard cost + money/success-rate formulas) — require()'d
// from public/js/data/upgrade-formulas.js (the same file the client
// <script>-loads, right before upgrade.js). These formulas must match
// upgrade.js exactly or the client-side preview numbers will disagree with
// what the server actually pays out — now they can't drift, since both sides
// load the same file.
// ---------------------------------------------------------------------------
const upgradeFormulas = require("../public/js/data/upgrade-formulas.js");
const UPGRADE_SHARD_KEY_BY_RARITY = upgradeFormulas.SHARD_KEY_BY_RARITY;
const UPGRADE_SHARDS_NEEDED = upgradeFormulas.SHARDS_NEEDED;
const UPGRADE_MAX_LEVEL = upgradeFormulas.MAX_LEVEL;
const UPGRADE_BASE_COST_BY_RARITY = upgradeFormulas.BASE_COST_BY_RARITY;
const UPGRADE_SUCCESS_RATE_TABLE = upgradeFormulas.SUCCESS_RATE_TABLE;
const UPGRADE_DUPLICATE_COST_BY_RARITY = upgradeFormulas.DUPLICATE_COST_BY_RARITY;
const calcUpgradeCost = upgradeFormulas.calcUpgradeCost;
const calcSuccessRate = upgradeFormulas.calcSuccessRate;
const applyLevelGrowth = upgradeFormulas.applyLevelGrowth;

// ---------------------------------------------------------------------------
// Shop — memory-fragment exchange path (ported from public/pages/shop.html's
// buyWithShard(), which spent memory fragments purely client-side — see
// routes/economy.js POST /shop/buy-with-shard for the server-authoritative version).
// Common has no shop listing (see SHOP_SLOTS above), so it has no memory key either.
// ---------------------------------------------------------------------------
const SHOP_MEMORY_KEY_BY_RARITY = {
  Rare: "memoryRare", Epic: "memoryEpic", Legendary: "memoryLegendary",
  Mythical: "memoryMythical", Cosmic: "memoryCosmic",
};
const SHOP_SHARD_EXCHANGE_COST = 50;

// ---------------------------------------------------------------------------
// Card SKILL upgrade (separate mechanic from the card LEVEL upgrade above —
// bumps the "Name LN" suffix in card.skill, not card.level) — require()'d from
// public/js/data/skill-upgrade-formulas.js (the same file the client
// <script>-loads, right before upgradeSkills.js). Shard key lookup reuses
// UPGRADE_SHARD_KEY_BY_RARITY above (same table, no need for a second copy).
// ---------------------------------------------------------------------------
const skillUpgradeFormulas = require("../public/js/data/skill-upgrade-formulas.js");
const SKILL_UPGRADE_MAX_LEVEL = skillUpgradeFormulas.MAX_LEVEL;
const SKILL_UPGRADE_SHARD_COST_PER_LEVEL = skillUpgradeFormulas.SHARD_COST_PER_LEVEL;
const SKILL_UPGRADE_SUCCESS_RATE = skillUpgradeFormulas.SUCCESS_RATE_BY_LEVEL;

// ---------------------------------------------------------------------------
// Card selling — canonical prices. The client had TWO different price tables
// (render.js and GACHA.html) that disagreed with each other; this is now the
// only one that matters. Client-sent prices are never trusted.
// ---------------------------------------------------------------------------
// ⚖️ REBALANCE (this pass): ลดลงตามสัดส่วนเดียวกับ STAGE_REWARDS/SHOP_CARD_POOL ที่ปรับ
// ใหม่ในรอบนี้ (เดิมคาลิเบรตกับรายได้ปลายเกมแบบเก่า ~995,730/ด่าน ตอนนี้เหลือ ~109,514)
const SELL_PRICE_BY_RARITY = {
  Common: 45, Rare: 440, Epic: 2600, Legendary: 8000, Mythical: 17000, Cosmic: 63000,
};
function calcSellPrice(card) {
  const base = SELL_PRICE_BY_RARITY[card.rarity] || 5;
  return base * (card.stars || 1);
}

module.exports = {
  CHARACTER_DB, getCharacterStats,
  STAGE_DROPS, STAGE_REWARDS, MIN_MS_PER_NORMAL_CLAIM,
  SHOP_CARD_POOL, SHOP_SLOTS, SHOP_REFRESH_INTERVAL_MS, currentShopCycle, generateShopDeck,
  GACHA_POOLS, rollGachaOnce,
  EQUIP_GACHA_POOLS, rollEquipGachaOnce, equipGachaCost,
  MAX_INF_STAGE, infStageReward, infShardDrop,
  BOSS_REWARD_TIERS, BOSS_MAX_DPS, rewardForTier, rollRange,
  UPGRADE_SHARD_KEY_BY_RARITY, UPGRADE_SHARDS_NEEDED, UPGRADE_MAX_LEVEL,
  UPGRADE_BASE_COST_BY_RARITY, UPGRADE_SUCCESS_RATE_TABLE, UPGRADE_DUPLICATE_COST_BY_RARITY,
  calcUpgradeCost, calcSuccessRate, applyLevelGrowth,
  SHOP_MEMORY_KEY_BY_RARITY, SHOP_SHARD_EXCHANGE_COST,
  SKILL_UPGRADE_MAX_LEVEL, SKILL_UPGRADE_SHARD_COST_PER_LEVEL, SKILL_UPGRADE_SUCCESS_RATE,
  SELL_PRICE_BY_RARITY, calcSellPrice,
};
