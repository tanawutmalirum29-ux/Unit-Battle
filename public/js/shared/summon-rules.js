// A counter is scoped to one account and one banner. A natural hit also resets it.
const SummonRules = (() => {
  const sellPrices = { Common: 25, Rare: 240, Epic: 1800, Legendary: 8000, Mythical: 17000, Cosmic: 63000 };
  const tiers = Object.keys(sellPrices);
  const rules = {
    GACHA10011: ['Rare', 12], GACHA10012: ['Rare', 7],
    GACHA20011: ['Epic', 20], GACHA20012: ['Epic', 13], GACHA20013: ['Epic', 8],
    GACHA30011: ['Legendary', 32], GACHA30012: ['Legendary', 16], GACHA30013: ['Legendary', 10],
    GACHA40011: ['Mythical', 25],
    EQUIP_POOL_1: ['Epic', 14], EQUIP_POOL_2: ['Epic', 12],
    EQUIP_POOL_3: ['Legendary', 14], EQUIP_POOL_4: ['Legendary', 12],
    EQUIP_POOL_5: ['Legendary', 6], EQUIP_POOL_6: ['Legendary', 5],
    EQUIP_POOL_7: ['Mythical', 5], EQUIP_POOL_8: ['Mythical', 4],
  };
  function progress(id, pity) {
    const [target, limit] = rules[id];
    const remaining = limit - (pity?.[id] || 0);
    const qualifies = item => tiers.indexOf(item.rarity) >= tiers.indexOf(target);
    return { target, limit, remaining, qualifies };
  }
  function draw(id, pity, roll) {
    const { remaining, qualifies } = progress(id, pity);
    const guaranteed = remaining <= 1;
    const item = roll(id, guaranteed ? qualifies : undefined);
    pity[id] = qualifies(item) ? 0 : (pity[id] || 0) + 1;
    return { item, guaranteed };
  }
  function cost(times, price) {
    return Math.floor(times * price * (times === 10 ? .8 : times === 3 ? .9 : 1));
  }
  return { sellPrices, progress, draw, cost };
})();
if (typeof module !== 'undefined') module.exports = SummonRules;
