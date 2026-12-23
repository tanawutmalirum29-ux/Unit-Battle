// Offline, reproducible progression probes. Run in its own Node process.
const { buildPlayerUnit, buildEnemyUnit } = require('../battle/team-builder');
const { runRound } = require('../battle/engine');
const { STAGES } = require('../battle/stage-data');
const { getCharacterStats } = require('../public/js/data/character-data');
const starter = require('../public/js/shared/starter');
const { generateInfStage } = require('../public/js/shared/inf-data');
const { applyLevelGrowth } = require('../public/js/data/upgrade-formulas');
const { EQUIP_GACHA_POOLS } = require('../public/js/data/equip-gacha-pools');
const gear = Object.values(EQUIP_GACHA_POOLS).flatMap(b => b.pool);
const trials = 250;
function train(card, tier) {
  // 49 level-ups to 5-star level 10, then two more 10-level cycles.
  for (let i = 0; i < 69; i++) applyLevelGrowth(card);
  card.stars = 8;
  card.skill = card.skill.replace(/ L\d+$/, ' L3');
  card.equips = ['hp','atk','def'].map(stat => {
    const bonus = Math.max(...gear.filter(g => g.mode === 'percent' && g.stat === stat && g.rarity === tier)
      .map(g => Math.round(g.base)));
    return { stat, mode: 'percent', bonus };
  });
}
const ctx = { log() {}, trackDamage() {}, addBossDamage() {} };
async function probe(names, stages, scale = 1, mode = 'normal') {
  for (const stage of stages) {
    let seed = stage, wins = 0, timeout = 0;
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const rounds = [];
    for (let i = 0; i < trials; i++) {
      const playerTeam = names.map((name,id) => {
        const card = { ...getCharacterStats(name), id };
        if (typeof scale === 'string') train(card, scale);
        else for (const k of ['hp','atk','def']) card[k] = Math.round(card[k]*scale);
        return buildPlayerUnit(card, id);
      });
      const enemyTeam = (mode === 'inf' ? generateInfStage(stage) : STAGES[stage]).map((v,j) => buildEnemyUnit(v,j,'E'));
      for (let n = 1; n <= 60; n++) {
        const result = await runRound({ playerTeam, enemyTeam, mode },ctx);
        if (result.finished || n === 60) {
          if (!result.finished) timeout++;
          if (result.win) wins++;
          rounds.push(n);
          break;
        }
      }
    }
    rounds.sort((a,b) => a-b);
    console.log(mode,names[0],scale,stage,(wins*100/trials)+'%',rounds[125],rounds[225],timeout);
  }
}
(async () => {
  console.log('mode lead scale/gear stage win median p90 timeouts');
  await probe(starter,[1,2,3,4,5,10]);
  await probe(starter,[5,10,15,20],1.15);
  const team = ['Cosmic Titan','Void Dragon','เทพอัคคีจักรวาล','Phoenix'];
  await probe(team,[100,200,250]);
  await probe(starter, [1,25,50,100], 1, 'inf');
  for (const tier of ['Mythical', 'Cosmic']) {
    await probe(team,[400,495,499,500], tier);
    await probe(team,[900,1000], tier, 'inf');
  }
})();
