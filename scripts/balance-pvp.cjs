// Offline simulation only. Use the server's PvP engine and timeout rule.
const { buildPlayerUnit } = require('../battle/team-builder');
const { runRound } = require('../battle/engine');
const { CHARACTER_DB, getCharacterStats } = require('../public/js/data/character-data');
const { MAX_BATTLE_ROUNDS } = require('../game-data/pvp-data');
const ctx = { log() {}, trackDamage() {}, addBossDamage() {} };
const pairs = 150;
let seed = 7922;
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
let total = 0, timeouts = 0, roundsTotal = 0, attackerWins = 0;

function build(names, side) {
  return names.map((name, i) => ({
    ...buildPlayerUnit({ ...getCharacterStats(name), id: side + i }, i),
    isEnemy: side === 'E',
  }));
}

async function trial(left, right) {
  const state = { mode: 'pvp', playerTeam: build(left, 'P'), enemyTeam: build(right, 'E') };
  total++;
  for (let n = 1; n <= MAX_BATTLE_ROUNDS; n++) {
    const result = await runRound(state, ctx);
    for (const u of [...state.playerTeam, ...state.enemyTeam]) {
      if (!Number.isFinite(u.hp) || !Number.isFinite(u.atk)) throw new Error(u.name);
    }
    if (result.finished) {
      roundsTotal += n;
      if (result.win) attackerWins++;
      return Number(result.win);
    }
  }
  timeouts++;
  roundsTotal += MAX_BATTLE_ROUNDS;
  return 0;
}

function shuffle(names) {
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  return names;
}

(async () => {
  for (const tier of ['Common', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Cosmic']) {
    const heroes = Object.keys(CHARACTER_DB).filter(k => CHARACTER_DB[k].rarity === tier);
    const results = {};
    for (const hero of heroes) {
      let wins = 0;
      for (let i = 0; i < pairs; i++) {
        // Only one slot differs. Swap sides for the rematch, rotating the slot.
        const cards = shuffle(heroes.filter(k => k !== hero)).slice(0, 4);
        const rival = cards.pop();
        const team = [...cards], other = [...cards];
        team.splice(i % 4, 0, hero);
        other.splice(i % 4, 0, rival);
        wins += await trial(team, other);
        wins += 1 - await trial(other, team);
      }
      results[hero] = Number((wins / (pairs * 2) * 100).toFixed(1));
    }
    const ranking = Object.entries(results).sort((a, b) => b[1] - a[1]);
    console.log(tier, ranking.map(x => x.join(' ')).join(', '));
  }
  console.log({ total, timeouts, mean: roundsTotal / total, attackerWin: attackerWins / total, MAX_BATTLE_ROUNDS });
})();
