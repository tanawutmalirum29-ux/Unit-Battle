import { sound } from './sound.js';
import { skillIcon } from './skills.js';
import {
  $,
  $$,
  app,
  state as s,
  team,
  sync,
  esc,
  fmt,
  coin,
  drops,
  icon,
  portrait,
  guard,
  redraw,
  closeModal,
  toast,
} from './shared.js';

import { delay, playAction } from './effects.js';
import { aura, badges } from './statuses.js';
let speed = Math.min(4, Math.max(1, Number(localStorage.getItem('speedMul')) || 1));
function battlePortrait(f, unit, id = unit.instanceId) {
  if (s.mode !== 'inf' || !unit.isEnemy) return portrait(unit);
  const options = TOWER_ART[unit.class || unit.name];
  if (!f.art.has(id) && options) {
    f.art.set(id, options[Math.floor(Math.random() * options.length)]);
  }
  return portrait(unit, '', f.art.get(id));
}

function squad(f, list) {
  return list
    .map((u) => {
      const hp = Math.max(0, u.hp);
      const effects = hp > 0 ? u.statusEffects || [] : [];
      return `<div class="combatant ${hp === 0 ? 'out' : ''}" data-unit="${esc(u.instanceId)}" data-entry="${esc(u.instanceId)}" data-role="${esc(u.class)}" data-max="${u.maxHp}">
      <span class="fighter-art">${battlePortrait(f, u)}${skillIcon(u.skill, u.cooldown)}<span class="aura" aria-hidden="true">${aura(effects)}</span></span>
      <div class="fighter-info"><b>${esc(u.name)}</b><div class="health"><i style="width:${Math.min(100, (hp * 100) / u.maxHp)}%"></i></div>
      <span class="hp">${fmt(hp)} / ${fmt(u.maxHp)}</span>
      <span class="conditions">${badges(effects)}</span></div></div>`;
    })
    .join('');
}
function board(f, reply) {
  const area = $('#field');
  GameUpdates.patch(area, `<div class="ally"><h2>${icon('shield')} ทีมของฉัน</h2>${squad(f, reply.playerTeam)}</div>
    <strong class="vs">VS</strong><div class="rival"><h2>${icon('dragon')} ศัตรู</h2>${squad(f, reply.enemyTeam)}</div>`);
  $('#round').textContent = `เทิร์น ${reply.round || 1}`;
  if (s.mode === 'boss' || s.mode === 'guildboss')
    $('#damage').textContent = 'ดาเมจ ' + fmt(reply.bossDamageDealt);
}
function title(f) {
  return {
    normal: 'ด่านที่ ' + s.stage,
    boss: BOSSES[s.boss].name,
    inf: 'หอคอย · ชั้น ' + f.stage,
    guildboss: 'บอสกิลด์',
  }[s.mode];
}
function arena(f, reply) {
  f.art = new Map();
  document.body.classList.add('fighting');
  app.innerHTML = `<div class="controls box"><h2>${title(f)}</h2><span id="round"></span><b id="damage"></b>
    <div class="row speed">${[1, 2, 3, 4].map((n) => `<button class="btn ${n === speed ? 'gold' : ''}" data-do="speed" data-id="${n}">×${n}</button>`).join('')}</div>
    <button class="btn danger" data-do="retreat">ถอนตัว</button></div>
    <section class="field ${s.mode === 'normal' ? 'valley' : s.mode === 'inf' ? 'tower' : 'boss'}" id="field"></section>
    <div class="battle-fx" aria-hidden="true"></div>
    <section class="box history"><h3>บันทึกการต่อสู้ <span id="battle-call"></span></h3><div id="combat-log" role="log"></div></section>`;
  board(f, reply);
}
async function replay(f, reply) {
  const log = $('#combat-log');
  const nodes = new Map($$('[data-unit]').map((n) => [n.dataset.unit, n]));
  const layer = $('.battle-fx');
  const entries = reply.log || [];
  let shown = 0;
  function reveal(end) {
    while (shown < end) {
      const item = entries[shown++];
      const line = document.createElement('div');
      line.className = item.side === 'player' ? 'good' : item.side === 'enemy' ? 'bad' : '';
      line.textContent = GameArt.text(item.msg).replace(/<[^>]+>/g, '');
      log.prepend(line);
    }
    while (log.children.length > 120) log.lastChild.remove();
  }
  const actions = reply.actions || (reply.events || []).map(e => ({ ...e, type: 'hit', value: e.dmg }));
  for (let i = 0; i < actions.length; i++) {
    while (f.paused) await delay(60);
    if (s.fight !== f || f.stopping) return;
    const action = actions[i];
    const group = [action];
    // Area skills land together. Repeated hits on one target stay separate.
    if (action.skill) {
      while (i + 1 < actions.length) {
        const next = actions[i + 1];
        if (next.skill !== action.skill || next.attackerId !== action.attackerId ||
            next.type !== action.type || next.status !== action.status || group.some(e => e.targetId === next.targetId)) break;
        group.push(next);
        i++;
      }
    }
    const cursor = group.at(-1).logIndex;
    await playAction(layer, nodes, group, speed, () => {
      reveal(Math.min(entries.length, Math.max(shown + 1, cursor || 0)));
    });
  }
  reveal(entries.length);
  await delay(220 / speed);
}
function addRewards(f, r) {
  if (!r) return;
  if (r.money != null || r.bag) sync(r);
  f.money += r.moneyGain || 0;
  for (const [k, v] of Object.entries(r.drops || {})) f.drops[k] = (f.drops[k] || 0) + v;
  f.guildDamage += r.damage || 0;
  if (r.leveledUp) f.guildLevel = r.guildLevel;
}
function finish(f, outcome) {
  if (s.fight !== f) return;
  localStorage.removeItem(battleKey());
  s.resume = null;
  s.fight = null;
  document.body.classList.remove('fighting');
  const won = outcome === 'win',
    next = won && s.mode === 'normal' && s.stage < Object.keys(STAGES).length;
  if (outcome !== 'stop') sound(outcome);
  const caption = won ? 'ชัยชนะ!' : outcome === 'stop' ? 'ถอนตัวแล้ว' : f.timeout ? 'หมดเวลา 60 เทิร์น' : 'พ่ายแพ้';
  const rows = Object.entries(f.damage).sort(([, a], [, b]) => b.dealt - a.dealt);
  app.innerHTML = `<section class="box result ${won ? 'won' : ''}">
    ${icon(won ? 'trophy' : 'helmet')}<small>${title(f)}</small><h1>${caption}</h1>
    <div class="row">${f.money ? coin(f.money) : ''}${drops(f.drops)}
      ${s.mode === 'guildboss' ? 'ดาเมจที่ทำได้ ' + fmt(f.guildDamage) + (f.guildLevel ? ' · กิลด์เลเวล ' + f.guildLevel : '') : ''}</div>
    <div class="row end-actions"><button class="btn" data-do="lobby">กลับหน้าต่อสู้</button>
      ${s.mode !== 'guildboss' ? `<button class="btn gold" data-do="${next ? 'next' : 'fight'}">${icon('battle')} ${next ? 'ด่านถัดไป' : 'สู้อีกครั้ง'}</button>` : '<a class="btn gold" data-screen href="guild.html?tab=boss">กลับกิลด์</a>'}</div>
    <table><thead><tr><th>ตัวละคร</th><th>ทำดาเมจ</th><th>ได้รับ</th></tr></thead>
      <tbody>${rows.map(([id, u]) => `<tr><td class="${u.isEnemy ? 'bad' : 'good'}">${battlePortrait(f, u, id)} ${esc(u.name)}</td><td>${fmt(u.dealt)}</td><td>${fmt(u.taken)}</td></tr>`).join('')}</tbody></table>
  </section>`;
  if (next) s.stage++;
  if (s.mode === 'guildboss') GameAPI.guildBossStatus().then((b) => (s.guild = b));
  if (s.mode === 'inf' && s.auto && outcome !== 'stop') {
    const result = $('.result');
    $('.end-actions').insertAdjacentHTML(
      'afterend',
      '<button class="btn" data-do="stop-auto">หยุดวนอัตโนมัติ</button>',
    );
    setTimeout(() => {
      if (s.auto && result.isConnected) startFight();
    }, 3000);
  }
}
const failText = (reason) =>
  reason === 'invalid team selection'
    ? 'ทีมนี้ใช้ไม่ได้ กรุณาตรวจสอบสมาชิกอีกครั้ง'
    : reason === 'network'
      ? 'เชื่อมต่อไม่ได้ กรุณาลองใหม่'
      : reason;
const battleKey = () => 'battle:' + localStorage.getItem('playerId');
export async function loadBattle() {
  const id = localStorage.getItem(battleKey());
  const result = await GameAPI.battleResume(id);
  let match = result?.battle;
  if (result && !match && id) {
    localStorage.removeItem(battleKey());
    match = (await GameAPI.battleResume())?.battle;
  }
  const name = { normal: 'ด่าน ' + Number(match?.ref), boss: 'บอส', guildboss: 'บอสกิลด์',
    inf: 'ชั้น ' + Number(match?.ref) }[match?.mode];
  s.resume = match ? {
    id: match.battleId, caption: (match.finished ? 'ดูผล ' : 'สู้ต่อ ') + name + ' · เทิร์น ' + match.round,
  } : result ? null : { id, caption: 'เชื่อมต่ออีกครั้ง' };
  return match;
}
function receive(f, round) {
  if (round.receipt) {
    // The receipt covers this battle, including any replies lost in transit.
    f.money = f.priorMoney;
    f.drops = { ...f.priorDrops };
    f.guildDamage = 0;
    addRewards(f, round.receipt);
  } else addRewards(f, round.rewards);
  f.damage = round.damageStats || {};
  f.timeout = round.timeout;
}
async function run(f, resumed) {
  let runId;
  while (s.fight === f) {
    f.priorMoney = f.money;
    f.priorDrops = { ...f.drops };
    if (runId) localStorage.removeItem(battleKey());
    const start = resumed || await GameAPI.battleStart(s.mode, f.ids, { stage: f.stage, bossKey: s.boss, runId });
    resumed = null;
    if (!start?.battleId) {
      if (runId) {
        // A tower floor can have started even if the reply was lost.
        const active = (await GameAPI.battleResume())?.battle;
        localStorage.setItem(battleKey(), active?.runId === runId ? active.battleId : f.id);
      }
      throw Error(failText(start?.error || 'เริ่มต่อสู้ไม่ได้'));
    }
    f.id = start.battleId;
    localStorage.setItem(battleKey(), f.id);
    runId = start.runId;
    arena(f, start);
    receive(f, start);
    await delay(420 / speed);
    let round = start;
    while (!round.finished && !round.rewards?.defeated) {
      while (f.paused) await delay(70);
      if (f.stopping) {
        const stopped = await GameAPI.battleForfeit(f.id);
        if (!stopped?.ok) throw Error('ถอนตัวไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ');
        return finish(f, 'stop');
      }
      const expected = round.round || 0;
      round = await GameAPI.battleTurn(f.id, expected);
      if (!round || round.error === 'network' || round.status === 409 || round.status >= 500) {
        const recovered = (await GameAPI.battleResume(f.id))?.battle;
        if (!recovered) throw Error('เชื่อมต่อไม่ได้ แตะสู้ต่อเมื่อออนไลน์');
        window.dispatchEvent(new Event('inventory-changed'));
        round = recovered.round === expected && !recovered.finished
          ? await GameAPI.battleTurn(f.id, expected) : recovered;
      }
      if (!round || round.error) throw Error(failText(round?.error || 'เกิดข้อผิดพลาด'));
      receive(f, round);
      await replay(f, round);
      board(f, round);
    }
    if (round.win && s.mode === 'normal') {
      s.best = Math.max(s.stage, s.best);
      localStorage.setItem('unlockedStage', String(s.best + 1));
    }
    if (round.win && s.mode === 'inf') {
      s.infBest = Math.max(s.infBest, f.stage);
      if (f.stage < 1000) {
        f.stage++;
        continue;
      }
    }
    while (f.paused) await delay(70);
    return finish(f, round.win || round.rewards?.defeated ? 'win' : 'lose');
  }
}
export async function startFight(resumed) {
  if (!guard() || s.fight || s.pending) return;
  const cards = team();
  if (!resumed && !cards.length) return toast('เลือกตัวละครในทีมก่อนเริ่มต่อสู้');
  if (!resumed && s.mode === 'inf' && cards.some((c) => c.borrowed)) return toast('หอคอยไม่อนุญาตให้ใช้ตัวละครยืม');
  if (resumed) {
    s.mode = resumed.mode;
    if (s.mode === 'normal') s.stage = Number(resumed.ref);
    if (s.mode === 'boss') s.boss = resumed.ref;
    s.slot = getActiveDeckSlot(s.mode);
    s.auto = false;
    window.dispatchEvent(new Event('inventory-changed'));
  }
  s.resume = null;
  localStorage.removeItem(battleKey());
  closeModal();
  const f = (s.fight = {
    ids: resumed?.cardIds || cards.map((c) => c.id),
    stage: s.mode === 'inf' ? Number(resumed?.ref || s.checkpoint) : s.stage,
    damage: {},
    money: 0,
    drops: {},
    guildDamage: 0,
  });
  document.body.classList.add('processing');
  try {
    await run(f, resumed);
  } catch (err) {
    await loadBattle();
    s.fight = null;
    s.auto = false;
    document.body.classList.remove('fighting');
    redraw();
    toast(err.message);
    window.dispatchEvent(new Event('inventory-changed'));
  } finally {
    document.body.classList.remove('processing');
  }
}
export async function combatAction(cmd, id) {
  if (cmd === 'resume' && guard()) {
    const battle = await loadBattle();
    if (battle) return startFight(battle);
    redraw();
    return toast(s.resume ? 'ยังเชื่อมต่อไม่ได้' : 'ไม่มีการต่อสู้ที่ค้างอยู่');
  }
  if (cmd === 'speed') {
    speed = +id;
    localStorage.setItem('speedMul', String(speed));
    $$('.speed button').forEach((b) => b.classList.toggle('gold', b.dataset.id === id));
  } else if (cmd === 'retreat' && s.fight && !s.fight.paused) {
    const f = s.fight;
    f.paused = true;
    f.stopping = await uiConfirm('ถอนตัวจากการต่อสู้? รางวัลที่รับมาแล้วจะยังอยู่', { okText: 'ถอนตัว' });
    f.paused = false;
    if (f.stopping) s.auto = false;
  } else if (cmd === 'fight' || cmd === 'next') return startFight();
  else if (cmd === 'lobby' || cmd === 'stop-auto') {
    s.auto = false;
    redraw();
  }
}
