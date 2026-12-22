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

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let speed = Math.min(4, Math.max(1, Number(localStorage.getItem('speedMul')) || 1));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function squad(list) {
  return list
    .map((u) => {
      const hp = Math.max(0, u.hp);
      const fx = (u.statusEffects || []).map((x) => esc(x.type)).join(' · ');
      return `<div class="combatant ${hp === 0 ? 'out' : ''}" data-unit="${esc(u.instanceId)}">
      ${portrait(u)}<div><b>${esc(u.name)}</b><div class="health"><i style="width:${Math.min(100, (hp * 100) / u.maxHp)}%"></i></div>
      <span>${fmt(hp)} / ${fmt(u.maxHp)}</span><small>${esc(u.skill)} ${u.cooldown > 0 ? ' · ' + u.cooldown : ''}</small>
      ${fx ? `<small class="effect">${fx}</small>` : ''}</div></div>`;
    })
    .join('');
}
function board(f, reply) {
  const area = $('#field');
  area.innerHTML = `<div class="ally"><h2>${icon('shield')} ทีมของฉัน</h2>${squad(reply.playerTeam)}</div>
    <strong class="vs">VS</strong><div class="rival"><h2>${icon('dragon')} ศัตรู</h2>${squad(reply.enemyTeam)}</div>`;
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
  document.body.classList.add('fighting');
  app.innerHTML = `<div class="controls box"><h2>${title(f)}</h2><span id="round"></span><b id="damage"></b>
    <div class="row speed">${[1, 2, 3, 4].map((n) => `<button class="btn ${n === speed ? 'gold' : ''}" data-do="speed" data-id="${n}">×${n}</button>`).join('')}</div>
    <button class="btn danger" data-do="retreat">ถอนตัว</button></div>
    <section class="field ${s.mode === 'normal' ? 'valley' : s.mode === 'inf' ? 'tower' : 'boss'}" id="field"></section>
    <section class="box history"><h3>บันทึกการต่อสู้</h3><div id="combat-log" role="log"></div></section>`;
  board(f, reply);
  scrollTo(0, 0);
}
async function replay(f, reply) {
  const log = $('#combat-log');
  const nodes = new Map($$('[data-unit]').map((n) => [n.dataset.unit, n]));
  for (const item of reply.log || []) {
    const line = document.createElement('div');
    line.className = item.side === 'player' ? 'good' : item.side === 'enemy' ? 'bad' : '';
    line.textContent = item.msg.replace(/<[^>]+>/g, '');
    log.append(line);
  }
  while (log.children.length > 120) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
  for (const event of reply.events || []) {
    if (s.fight !== f || f.stopping) return;
    const a = nodes.get(event.attackerId),
      b = nodes.get(event.targetId);
    const duration = 345 / speed;
    if (!motion.matches && a) {
      const dx = event.attackerIsEnemy ? -14 : 14;
      a.animate(
        [{ transform: 'none' }, { transform: `translateX(${dx}px)` }, { transform: 'none' }],
        duration,
      );
    }
    if (b) {
      if (!motion.matches) b.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], duration);
      const amount = document.createElement('strong');
      amount.className = 'damage';
      amount.textContent = '−' + fmt(event.dmg);
      b.append(amount);
      setTimeout(() => amount.remove(), 550);
    }
    await delay(duration);
  }
  await delay(360 / speed);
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
  s.fight = null;
  document.body.classList.remove('fighting');
  const won = outcome === 'win',
    next = won && s.mode === 'normal' && s.stage < Object.keys(STAGES).length;
  const caption = won ? 'ชัยชนะ!' : outcome === 'stop' ? 'ถอนตัวแล้ว' : 'พ่ายแพ้';
  const rows = Object.values(f.damage).sort((a, b) => b.dealt - a.dealt);
  app.innerHTML = `<section class="box result">
    ${icon(won ? 'trophy' : 'helmet')}<small>${title(f)}</small><h1>${caption}</h1>
    <div class="row">${f.money ? coin(f.money) : ''}${drops(f.drops)}
      ${s.mode === 'guildboss' ? 'ดาเมจที่ทำได้ ' + fmt(f.guildDamage) + (f.guildLevel ? ' · กิลด์เลเวล ' + f.guildLevel : '') : ''}</div>
    <div class="row end-actions"><button class="btn" data-do="lobby">กลับหน้าต่อสู้</button>
      ${s.mode !== 'guildboss' ? `<button class="btn gold" data-do="${next ? 'next' : 'fight'}">${icon('battle')} ${next ? 'ด่านถัดไป' : 'สู้อีกครั้ง'}</button>` : '<a class="btn gold" href="guild.html">กลับกิลด์</a>'}</div>
    <table><thead><tr><th>ตัวละคร</th><th>ทำดาเมจ</th><th>ได้รับ</th></tr></thead>
      <tbody>${rows.map((u) => `<tr><td class="${u.isEnemy ? 'bad' : 'good'}">${portrait(u)} ${esc(u.name)}</td><td>${fmt(u.dealt)}</td><td>${fmt(u.taken)}</td></tr>`).join('')}</tbody></table>
  </section>`;
  scrollTo(0, 0);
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
async function run(f) {
  let runId;
  while (s.fight === f) {
    const start = await GameAPI.battleStart(s.mode, f.ids, { stage: f.stage, bossKey: s.boss, runId });
    if (!start?.battleId) throw Error(failText(start?.error || 'เริ่มต่อสู้ไม่ได้'));
    f.id = start.battleId;
    runId = start.runId;
    arena(f, start);
    await delay(650 / speed);
    let round;
    do {
      while (f.paused) await delay(70);
      if (f.stopping) {
        const stopped = await GameAPI.battleForfeit(f.id);
        if (!stopped?.ok) throw Error('ถอนตัวไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ');
        return finish(f, 'stop');
      }
      round = await GameAPI.battleTurn(f.id);
      if (!round || round.error) throw Error(failText(round?.error || 'เกิดข้อผิดพลาด'));
      addRewards(f, round.rewards);
      f.damage = round.damageStats || {};
      await replay(f, round);
      board(f, round);
    } while (!round.finished && !round.rewards?.defeated);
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
export async function startFight() {
  if (!guard() || s.fight || s.pending) return;
  const cards = team();
  if (!cards.length) return toast('เลือกตัวละครในทีมก่อนเริ่มต่อสู้');
  if (s.mode === 'inf' && cards.some((c) => c.borrowed)) return toast('หอคอยไม่อนุญาตให้ใช้ตัวละครยืม');
  closeModal();
  const f = (s.fight = {
    ids: cards.map((c) => c.id),
    stage: s.mode === 'inf' ? s.checkpoint : s.stage,
    damage: {},
    money: 0,
    drops: {},
    guildDamage: 0,
  });
  document.body.classList.add('processing');
  try {
    await run(f);
  } catch (err) {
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
  if (cmd === 'speed') {
    speed = +id;
    localStorage.setItem('speedMul', String(speed));
    $$('.speed button').forEach((b) => b.classList.toggle('gold', b.dataset.id === id));
  } else if (cmd === 'retreat' && s.fight) {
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
window.addEventListener('beforeunload', (event) => {
  if (s.fight) {
    event.preventDefault();
    event.returnValue = '';
  }
});
