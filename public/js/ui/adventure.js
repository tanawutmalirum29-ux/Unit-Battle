import {
  $,
  esc,
  fmt,
  icon,
  coin,
  drops,
  card,
  team,
  app,
  state as s,
  redraw,
  portrait,
  details,
  modal,
  closeModal,
  teamSelector,
  link,
  stats,
  roles,
} from './shared.js';

const zone = (n) => ZONES[Math.floor(((n - 1) % 100) / 5)];
const chapter = (n) => Math.ceil(n / 100);
const localStage = (n) => ((n - 1) % 100) + 1;
const choices = [
  ['normal', 'castle', 'ผจญภัย'],
  ['boss', 'dragon', 'ล่าบอส'],
  ['inf', 'tower', 'หอคอยไร้สิ้นสุด'],
  ['pvp', 'trophy', 'สมรภูมิ PvP'],
];
const lastStage = Object.keys(STAGES).length;
const modeBar = () => `<nav class="modes" aria-label="โหมดการต่อสู้">
  ${choices.map(([id, pic, label]) => `<a class="${s.mode === id ? 'on' : ''}" href="${id === 'pvp' ? 'pvp.html' : 'game.html?mode=' + id}" data-screen>${icon(pic)}${label}</a>`).join('')}</nav>`;

export function party(editable = false) {
  const cards = team();
  return `<section class="box party">
    <div class="line"><h2>${icon('shield')} ทีมของฉัน <small>${cards.length}/4</small></h2>
    <div class="row">${teamSelector()}${editable ? '' : link('deck', 'จัดทีม <span>›</span>', 'btn edit')}</div></div>
    <div class="squad">${Array.from({ length: 4 }, (_, i) => {
      const c = cards[i];
      if (!c)
        return `<button class="vacant" data-do="${editable ? 'choose' : 'edit-team'}">＋<small>เพิ่มตัวละคร</small></button>`;
      return `<div class="member">${card(c, editable ? 'remove' : 'hero', c.id, editable ? '<em>×</em>' : '', `<span class="role">${roles[c.class] || c.class}</span>`)}
        ${
          editable
            ? `<div class="shift"><button title="เลื่อนไปซ้าย" data-do="earlier" data-id="${i}" ${!i ? 'disabled' : ''}>‹</button>
        <button title="ข้อมูลตัวละคร" data-do="hero" data-id="${esc(c.id)}">ดูข้อมูล</button>
        <button title="เลื่อนไปขวา" data-do="later" data-id="${i}" ${i === cards.length - 1 ? 'disabled' : ''}>›</button></div>`
            : ''
        }</div>`;
    }).join('')}</div>
  </section>`;
}
function trail() {
  const first = s.stage - ((s.stage - 1) % 5);
  return `<div class="trail">${Array.from({ length: 5 }, (_, i) => {
    const n = first + i,
      locked = n > s.best + 1;
    return `<button data-do="stage" data-id="${n}" aria-label="ด่าน ${n}${locked ? ' ยังไม่ปลดล็อก' : ''}" class="${s.stage === n ? 'current' : ''} ${i === 4 ? 'elite' : ''}" ${locked ? 'disabled' : ''}>${i === 4 ? icon('dragon') : locked ? '<span class="gicon-lock"></span>' : localStage(n)}</button>`;
  }).join('')}</div>`;
}
function normal() {
  const n = s.stage,
    first = n > s.best;
  return {
    bg: 'valley',
    title: zone(n),
    label: `บทที่ ${chapter(n)} <i></i> ด่านที่ ${localStage(n)}${!s.best && !localStorage.getItem('guideSeen') ? '<button class="guide-invite" data-do="guide">วิธีเล่น</button>' : ''}`,
    subtitle: trail(),
    extra: `<button class="btn map" data-do="map">${icon('map')}เลือกด่าน</button>`,
    panel: `<h2>${icon('dragon')} ศัตรูในด่าน <small>${STAGES[n].length} ตัว</small></h2>
      <div class="enemies">${STAGES[n].map((e, i) => `<button aria-label="${e.name}" title="${e.name}" data-do="enemy" data-id="${i}">${portrait(e)}</button>`).join('')}</div>
      <div class="payout"><h3>${icon('chest')} รางวัล${first ? 'ครั้งแรก' : 'ผ่านซ้ำ'}</h3>
      <div class="row">${coin(normalReward(n, first))} ${drops(STAGE_DROPS[n])}</div></div>`,
  };
}
function bosses() {
  const b = BOSSES[s.boss];
  return {
    bg: 'boss',
    title: b.name,
    label: 'ล่าบอส',
    subtitle: `<p>ทำความเสียหายเพื่อรับรางวัลตามขั้น</p>`,
    extra: '<button data-do="tiers" class="btn map">ดูรางวัล</button>',
    panel: `<h2>${icon('dragon')} เลือกบอส</h2><div class="enemies">${Object.entries(BOSSES)
      .map(
        ([k, v]) =>
          `<button class="${k === s.boss ? 'active' : ''}" data-do="boss" data-id="${k}" title="${v.name}" aria-label="${v.name}">${portrait({ ...v, isEnemy: true })}</button>`,
      )
      .join('')}</div>
      <h3>${b.name}</h3>${stats(b)}`,
  };
}
function infinity() {
  const steps = Array.from({ length: Math.floor(s.infBest / 25) }, (_, i) => (i + 1) * 25);
  return {
    bg: 'tower',
    title: 'หอคอยไร้สิ้นสุด',
    label: `ชั้นที่ ${s.checkpoint} <i></i> สถิติ ${s.infBest} ชั้น`,
    subtitle: '<p>สู้ต่อเนื่องถึงชั้นที่ 1,000 เปิดจุดพักทุก 25 ชั้น</p>',
    extra: `<button class="btn map" aria-pressed="${s.auto}" data-do="auto">วนอัตโนมัติ ${s.auto ? 'เปิด' : 'ปิด'}</button>`,
    panel: `<h2>${icon('tower')} จุดเริ่มต้น</h2>
      ${gameChoice('checkpoint', 'เลือกชั้น', [1, ...steps].map(n => [n, 'ชั้น ' + n]), s.checkpoint)}
      <p>ชนะชั้นนี้รับ ${fmt(infStageReward(s.checkpoint))} เหรียญ ใช้เฉพาะตัวละครของคุณ วนอัตโนมัติจะเริ่มใหม่หลังจบรอบ</p>`,
  };
}
function guild() {
  const b = s.guild;
  return {
    bg: 'boss',
    title: b?.bossName || 'บอสกิลด์',
    label: 'ศึกกิลด์',
    subtitle: '<p>ร่วมมือกันโจมตีบอสประจำสัปดาห์</p>',
    extra: '<a class="btn map" data-screen href="guild.html?tab=boss">กลับกิลด์</a>',
    disabled: !b || b.defeated || !b.attacksLeftToday,
    panel: `<h2>${icon('dragon')} บอสกิลด์</h2>${
      !b
        ? (b === undefined ? '<p>กำลังโหลดบอสกิลด์…</p>' : '<p>เข้าร่วมกิลด์เพื่อสู้กับบอส</p>')
        : `<h3>HP ${fmt(b.currentHp)} / ${fmt(b.maxHp)}</h3><progress value="${b.currentHp}" max="${b.maxHp}"></progress>
      <p>${b.defeated ? 'ปราบบอสแล้ว รอรอบถัดไป' : `วันนี้โจมตีได้อีก ${b.attacksLeftToday} ครั้ง`}</p>`
    }`,
  };
}
export function adventure() {
  const config = { normal, boss: bosses, inf: infinity, guildboss: guild }[s.mode]();
  const html = `${modeBar()}
    <section class="scene ${config.bg}">
      <div class="scene-title">
        ${s.resume ? `<button class="ribbon resume" data-do="resume">${s.resume.caption} ›</button>` : `<span class="ribbon">${config.label}</span>`}
        <h1>${esc(config.title)}</h1>${config.subtitle}
        <div class="row ctas"><button class="btn gold start" data-do="fight" ${config.disabled ? 'disabled' : ''}>${icon('battle')} เริ่มต่อสู้ <span class="chevrons" aria-hidden="true"></span></button>
        ${config.extra}</div>
      </div>
    </section>
    <div class="preparation">${party()}<section class="box scout">${config.panel}</section></div>`;
  if (app.querySelector('.modes')) GameUpdates.patch(app, html);
  else app.innerHTML = html;
}
function map(zoneNo = chapter(s.stage), center = true) {
  const start = (zoneNo - 1) * 100 + 1;
  modal(
    'แผนที่ผจญภัย',
    `<div class="line"><p>ผ่านแล้ว ${s.best} / ${lastStage} ด่าน</p>
    <button class="btn" data-do="stage" data-id="${Math.min(s.best + 1, lastStage)}">ไปด่านล่าสุด</button></div>
    <div class="chapters">${[1, 2, 3, 4, 5].map((i) => `<button class="btn ${zoneNo === i ? 'gold' : ''}" aria-pressed="${zoneNo === i}" data-do="chapter" data-id="${i}">บท ${i}</button>`).join('')}</div>
    <div class="stages popup-scroll" data-entry="chapter-${zoneNo}" tabindex="0" aria-label="รายการด่าน">${Array.from({ length: 20 }, (_, i) => {
      const n = start + i * 5;
      return `<div class="stage-row ${s.stage >= n && s.stage < n + 5 ? 'here' : ''}">${portrait(STAGES[n + 4][0])}
        <span>${zone(n)}</span><div>${Array.from({ length: 5 }, (_, j) => `<button class="btn ${s.stage === n + j ? 'gold' : ''}" data-do="stage" data-id="${n + j}" ${s.best + 1 < n + j ? 'disabled' : ''}>${localStage(n + j)}</button>`).join('')}</div></div>`;
    }).join('')}</div>`,
    { wide: true, layout: 'adventure-map' },
  );
  const list = $('#shade .adventure-map .stages');
  // Replace the scroll container on chapter changes to discard native momentum and retained focus.
  if (!center) {
    const fresh = list.cloneNode(true);
    list.replaceWith(fresh);
    fresh.scrollTop = 0;
    return;
  }
  // Measure in the list's layout coordinates, unaffected by the dialog's opening scale.
  const row = list.querySelector('.here');
  list.scrollTop = row ? row.offsetTop - (list.clientHeight - row.offsetHeight) / 2 : 0;
}
export function adventureAction(cmd, id) {
  switch (cmd) {
    case 'map':
      return map();
    case 'chapter':
      return map(+id, false);
    case 'stage':
      if (+id > s.best + 1 || !STAGES[id]) return;
      s.stage = +id;
      closeModal();
      redraw();
      break;
    case 'enemy': {
      const e = STAGES[s.stage][+id];
      return modal(e.name, details(e));
    }
    case 'boss':
      s.boss = id;
      redraw();
      break;
    case 'auto':
      s.auto = !s.auto;
      redraw();
      break;
    case 'tiers': {
      const b = BOSSES[s.boss];
      return modal(
        'รางวัลตามความเสียหาย',
        `${details({ ...b, isEnemy: true })}
        <table><thead><tr><th>ดาเมจ</th><th>เหรียญ</th><th>ชาร์ด</th></tr></thead>
        <tbody>${b.stages
          .map(
            (t) => `<tr><td>${fmt(t.dmg)}</td><td>${t.reward.money.join('–')}</td>
        <td>${Object.entries(t.reward.items || {})
          .map(([key, range]) => `${drops({ [key]: range[0] })}–${range[1]}`)
          .join(' ')}</td></tr>`,
          )
          .join('')}</tbody></table>`,
      );
    }
  }
}
