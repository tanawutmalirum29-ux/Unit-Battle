import { skillIcon } from './skills.js';
import { restoreTeams, needsTeamSave, persistTeams } from './team-sync.js';
import './pages.js';
// UI primitives shared by the adventure, roster, marketplace and social pages.
export const $ = (selector, parent = document) => parent.querySelector(selector);
export const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
export const esc = (value) =>
  GameArt.text(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const fmt = (value) => Number(value || 0).toLocaleString('en-US');
export const icon = (key, cls = '') => `<img class="pix ${cls}" alt="" decoding="sync" src="/img/ui/${key}.webp">`;
export const coin = (value) => `<span class="amount">${icon('coin')}${fmt(value)}</span>`;
export const rarities = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Cosmic'];
export const roles = {
  Tank: 'ผู้พิทักษ์',
  Warrior: 'นักรบ',
  Rogue: 'นักธนู',
  Rogue1: 'มือปืน',
  Rogue2: 'นินจา',
  Mage: 'นักเวท',
  Healer: 'ผู้รักษา',
  Helper: 'สนับสนุน',
  Assassin: 'นักฆ่า',
  Bomb: 'มือระเบิด',
  Trickster: 'จอมกล',
  CC: 'ควบคุม',
  Summoner: 'ผู้อัญเชิญ',
};
const memories = rarities.slice(1);
export const materials = {
  shardGray: 'ชาร์ดสีเทา',
  shardBlue: 'ชาร์ดสีฟ้า',
  shardPurple: 'ชาร์ดสีม่วง',
  shardGold: 'ชาร์ดสีทอง',
  shardRed: 'ชาร์ดสีแดง',
  shardSky: 'ชาร์ดสวรรค์',
  pvpMedal: 'เหรียญสมรภูมิ',
  ...Object.fromEntries(memories.map((r) => ['memory' + r, 'ความทรงจำ ' + r])),
};
// Mail, daily missions and the account panel share the same icons as the shop.
function materialIcon(key) {
  if (!Object.hasOwn(materials, key)) return '';
  if (key.startsWith('memory'))
    return `<span aria-hidden="true" class="pix memory-piece ${key}"></span>`;
  return icon(key === 'pvpMedal' ? 'trophy' : 'shard');
}
window.itemIconHTML = (key) => Object.hasOwn(materials, key)
  ? `<span class="reward-icon ${key}">${materialIcon(key)}</span>` : '';
window.BAG_DISPLAY_ITEMS = Object.entries(materials)
  .filter(([id]) => id !== 'pvpMedal')
  .map(([id, label]) => ({ id, label }));

export function resource(key, n) {
  return `<span class="amount ${esc(key)}" title="${esc(materials[key] || key)}">${materialIcon(key)}${fmt(n)}</span>`;
}
export const drops = (obj) =>
  Object.entries(obj || {})
    .filter(([, v]) => v > 0)
    .map(([k, v]) => resource(k, v))
    .join('');
function portraitKey(unit) {
  const name = unit.name || unit;
  return UNIT_ART[name === 'Dragon' && unit.isEnemy ? 'Dragon (boss)' : name] ||
    UNIT_ART[unit.class || name.split(' Lv')[0]];
}
export function portrait(unit, cls = '', art) {
  const code = art || portraitKey(unit);
  if (!code) return icon('helmet', cls);
  return GameArt.full(code, ('portrait ' + cls).trim(), `/img/units/${code}.webp`, esc(unit.name || unit));
}
export const stars = (c) => `<span class="stars">${icon('star')}${c.stars || 1}</span>`;
export const stats = (c) => {
  const s = getRenderStats(c);
  return `<div class="stats"><span title="พลังชีวิต">${icon('heart')}${fmt(s.hp)}</span>
    <span title="โจมตี">${icon('sword')}${fmt(s.atk)}</span><span title="ป้องกัน">${icon('shield')}${fmt(s.def)}</span></div>`;
};
export function card(c, action, id, tag = '', sub = '') {
  const art = action === 'catalog-item' ? GameArt.preview(portraitKey(c), 'portrait') : '';
  return `<button data-entry="${esc(id)}" class="unit ${c.rarity || 'monster'}" data-do="${action}" data-id="${esc(id)}">
    <span class="image">${art || portrait(c)}${tag}
      ${c.level ? `<span class="level">Lv.${esc(c.level)}</span>${stars(c)}` : ''}
    </span><strong>${esc(c.name)}</strong>${sub}</button>`;
}
export function equipmentIcon(item) {
  if (Object.hasOwn(EQUIPMENT_ART, item.name)) {
    const code = EQUIPMENT_ART[item.name];
    return GameArt.full(code, 'pix item-art', `/img/gear/${code}.webp`);
  }
  return icon({ Weapon: 'sword', Armor: 'shield', Accessory: 'crown' }[item.type] || 'bag');
}
export const bonus = (item) =>
  `${esc(item.stat.toUpperCase())} +${fmt(item.bonus ?? item.base)}${item.mode === 'percent' ? '%' : ''}`;
export const app = $('#app');
export const state = {
  page: 'game',
  mode: 'normal',
  slot: 0,
  teamSets: [],
  deck: [],
  money: 400,
  bag: {},
  equip_bag: [],
  equip_blacklist: [],
  gacha_blacklist: [],
  pity: {},
  best: 0,
  stage: 1,
  checkpoint: 1,
  infBest: 0,
  boss: 'slime',
  auto: false,
  fight: null,
  pending: false,
  focusId: null,
};
export const team = () =>
  (state.teamSets[state.slot]?.indexes || [])
    .map((id) => state.deck.find((c) => c.id === id))
    .filter(Boolean);
export const redraw = () => window.dispatchEvent(new Event('paint'));
export const logged = () => GameAPI.isLoggedIn();
export function guard() {
  if (logged()) return true;
  closeModal();
  AuthUI.showModal();
  return false;
}

export function sync(data) {
  if (!data) return;
  for (const key of ['pity', 'money', 'deck', 'bag', 'equip_bag', 'equip_blacklist', 'gacha_blacklist']) {
    if (data[key] != null) state[key] = data[key];
  }
  if (data.equipBag) state.equip_bag = data.equipBag;
  if (data.gachaBlacklist) state.gacha_blacklist = data.gachaBlacklist;
  if (data.equipBlacklist) state.equip_blacklist = data.equipBlacklist;
  // Guaranteed level upgrades and skill upgrades only return one changed card.
  if (data.card?.id && !Array.isArray(data.deck)) {
    const i = state.deck.findIndex((c) => c.id === data.card.id);
    if (i !== -1) {
      state.deck[i] = data.card;
      localStorage.setItem('deck', JSON.stringify(state.deck));
    }
  }
  if (Array.isArray(data.deck)) {
    localStorage.setItem('deck', JSON.stringify(state.deck));
    const ids = new Set(state.deck.map((c) => c.id));
    if (Object.hasOwn(data, 'team_setup')) restoreTeams(data.team_setup, state, toast);
    const fresh =
      !localStorage.getItem(savedTeamKey()) &&
      !localStorage.getItem('teamDecks') &&
      !localStorage.getItem('selectedIndexes');
    state.teamSets = loadTeamDecks();
    for (const set of state.teamSets)
      set.indexes = [...new Set(set.indexes)].filter((id) => ids.has(id)).slice(0, 4);
    if (fresh) state.teamSets[0].indexes = state.deck.slice(0, 4).map((c) => c.id);
    saveTeamDecks(state.teamSets);
    if (logged() && needsTeamSave(state.teamSets)) persistTeams(state, toast);
  }
  if (data.money != null) {
    localStorage.setItem('deckgame_money', String(state.money));
    GameUpdates.balance(fmt(state.money));
  }
  if (data.equipBag || data.equip_bag) localStorage.setItem('equipBag', JSON.stringify(state.equip_bag));
}
export async function transact(task) {
  if (!guard() || state.pending) return;
  state.pending = true;
  document.body.classList.add('processing');
  try {
    const reply = await task();
    if (!reply || reply.error) {
      const reason = reply?.error || 'network';
      toast(
        reason === 'network'
          ? 'เชื่อมต่อไม่ได้ กรุณาลองใหม่'
          : reason.includes('not enough money')
            ? 'เหรียญไม่พอ'
            : reason,
      );
      return;
    }
    sync(reply);
    return reply;
  } finally {
    state.pending = false;
    document.body.classList.remove('processing');
  }
}

let toastTimer;
export function toast(message) {
  const el = $('#notice');
  el.textContent = GameArt.text(message);
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 3000);
}
let formerFocus, afterClose, onBack;
function dismissModal() {
  if (!onBack?.()) closeModal();
}
export function closeModal() {
  const notify = afterClose;
  afterClose = onBack = undefined;
  $('#shade')?.remove();
  document.documentElement.classList.remove('dialog-open');
  if (formerFocus?.isConnected) formerFocus.focus({ preventScroll: true });
  notify?.();
}
// Named layouts manage their own scroll region. Generic dialogs use the pager.
export function modal(title, html, { wide = false, layout = '', onClose, back } = {}) {
  afterClose = onClose;
  onBack = back;
  if ($('#shade .dialog')?.getAttribute('aria-label') === title) {
    GameUpdates.patch($('#shade .dialog-body'), html);
    return;
  }
  if (!$('#shade')) {
    formerFocus = document.activeElement;
    document.documentElement.insertAdjacentHTML('beforeend', '<div id="shade"></div>');
    $('#shade').onclick = (e) => {
      if (e.target.id === 'shade' || e.target.closest('[data-close]')) dismissModal();
    };
  }
  document.documentElement.classList.add('dialog-open');
  $('#shade').innerHTML =
    `<section class="dialog box ${layout} ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <header class="line"><h2>${esc(title)}</h2><button class="square" aria-label="ปิด" data-close>×</button></header>
    <div class="dialog-body${layout ? '' : ' scroll'}">${html}</div></section>`;
  $('#shade [data-close]').focus({ preventScroll: true });
}
export function details(unit, extra = '') {
  const role = roles[unit.class] || (unit.class?.endsWith('Boss') ? 'บอส' : 'ศัตรู');
  return `<div class="bio ${unit.rarity || 'monster'}">${portrait(unit)}
    <div><span class="rarity">${esc(unit.rarity || 'ศัตรู')}</span> · ${role}
    <h3>${esc(unit.name)}</h3>
    ${unit.level ? `<b>Lv.${esc(unit.level)} · ${stars(unit)}</b>` : ''}
    ${stats(unit)}</div></div><div class="ability">${skillIcon(unit.skill)}</div>${extra}`;
}
export function teamSelector() {
  return gameChoice('teams', 'เลือกทีม', state.teamSets.map((d, i) => [i, GameArt.text(d.name), d.indexes.length + '/4']), state.slot);
}
export function picker(title, rows, selected) {
  return `<div class="tabs" aria-label="${title}">${rows
    .map(
      ([label, path, symbol]) =>
        `<a href="${path}.html" data-screen class="${path === selected ? 'on' : ''}">${icon(symbol)}${label}</a>`,
    )
    .join('')}</div>`;
}
export function link(page, text, cls = 'btn') {
  return `<a class="${cls}" href="${page}.html" data-screen>${text}</a>`;
}
export function mountHeader() {
  const header = document.createElement('header');
  header.id = 'mast';
  const links = [
    ['game', 'battle', 'ต่อสู้'],
    ['deck', 'helmet', 'จัดทีม'],
    ['GACHA', 'crystal', 'อัญเชิญ'],
    ['shop', 'shop', 'ร้านค้า'],
    ['codex', 'book', 'สมุดภาพ'],
  ];
  header.innerHTML = `<div class="frame">
    <a href="game.html" data-screen class="brand" aria-label="Unit Battle">${icon('battle')}<img src="/img/ui/logo.svg" alt="Unit Battle"></a>
    <nav aria-label="เมนูหลัก" id="navigation">${links.map(([p, i, label]) => `<a href="${p}.html" data-screen data-nav="${p}">${icon(i)}${label}</a>`).join('')}
    <button data-do="social" data-nav="social">${icon('friends')}สังคม</button></nav>
    <div class="tools">
      <button data-do="inventory" class="balance" title="กระเป๋าและเหรียญ">${icon('coin')}<b id="balance">${fmt(state.money)}</b><span>+</span></button>
      <button class="tool guide-tool ${localStorage.getItem('guideSeen') ? '' : 'unread'}" aria-label="วิธีเล่นและเสียง" title="วิธีเล่นและเสียง" data-do="guide"><span>?</span></button>
      <button class="tool quests" title="ภารกิจและรางวัล" aria-label="ภารกิจและรางวัล" data-do="quests">${icon('quest')}</button>
      <button class="tool mail" title="จดหมาย" aria-label="จดหมาย" data-do="mail">${icon('mail')}</button>
      <button class="identity" data-do="account" title="บัญชีผู้เล่น" aria-label="${logged() ? 'บัญชีผู้เล่น' : 'เข้าสู่ระบบ'}">
        <i id="playerArt" class="frame-fx">${logged() ? AccountPanel.cachedArt() || avatarMarkup() : portrait('นักดาบฝึกหัด')}</i><span>${logged() ? esc(GameAPI.getUsername()) : 'เข้าสู่ระบบ'}</span></button>
    </div></div>`;
  document.body.prepend(header);
  document.documentElement.insertAdjacentHTML('beforeend', '<div hidden role="status" id="notice"></div>');
  document.addEventListener('keydown', (e) => {
    if (!$('#shade') || $('.ui-popup-overlay.open')) return;
    if (e.key === 'Escape') dismissModal();
    if (e.key === 'Tab') {
      const nodes = $$('#shade :is(a,button,input,select,[tabindex="0"]):not(:disabled)').filter((el) => el.offsetWidth);
      const first = nodes[0],
        last = nodes.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
async function showRankings(mode = 'normal') {
  modal(
    'อันดับการต่อสู้',
    `<div class="subnav" aria-label="โหมดจัดอันดับ">
      <button aria-pressed="${mode === 'normal'}" class="${mode === 'normal' ? 'on' : ''}" data-do="ranking" data-id="normal">ผจญภัย</button>
      <button aria-pressed="${mode === 'inf'}" class="${mode === 'inf' ? 'on' : ''}" data-do="ranking" data-id="inf">หอคอยไร้สิ้นสุด</button>
    </div><div class="popup-scroll" id="rankings" data-entry="${mode}" tabindex="0" aria-live="polite">กำลังโหลด…</div>`,
    { layout: 'standings' },
  );
  // Every request owns a new scroll region, including repeated requests for the same mode.
  // An earlier response may update its detached region but never the current tab.
  const previous = $('#rankings');
  const mount = previous.cloneNode(false);
  mount.textContent = 'กำลังโหลด…';
  previous.replaceWith(mount);
  mount.scrollTop = 0;
  const entries = await GameAPI.rankings(mode);
  if (!mount.isConnected) return;
  if (!entries?.length) {
    mount.textContent = entries ? 'ยังไม่มีบันทึกการต่อสู้ในโหมดนี้' : 'โหลดอันดับไม่สำเร็จ กรุณาลองอีกครั้ง';
    return;
  }
  mount.innerHTML = `<table><thead><tr><th>อันดับ</th><th>ผู้เล่น</th>
    <th>${mode === 'inf' ? 'ชั้น' : 'ด่าน'}</th><th>เวลา</th></tr></thead>
    <tbody>${entries
      .map((run, i) => {
        const seconds = Math.floor(run.time_ms / 1000);
        return `<tr><td>${i + 1}</td><td>${esc(run.username)}</td><td>${fmt(run.max_stage)}</td>
        <td>${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}</td></tr>`;
      })
      .join('')}</tbody></table>`;
}

export function headerAction(action, id) {
  if (action === 'ranking') return showRankings(id);
  if (action === 'social') {
    modal(
      'สังคม',
      `<div class="social-links"><a data-screen href="friends.html">${icon('friends')} เพื่อนและผู้ช่วย</a>
      <a data-screen href="guild.html">${icon('castle')} กิลด์</a><a data-screen href="pvp.html">${icon('trophy')} สมรภูมิ PvP</a>
      <button data-do="ranking">${icon('crown')} อันดับการต่อสู้</button></div>`,
    );
  } else if (action === 'account' && guard() && state.initialized) AccountPanel.open(state);
  else if (action === 'quests' && guard()) window.openDaily();
  else if (action === 'mail' && guard()) window.openMail();
  else if (action === 'inventory')
    modal(
      'กระเป๋าของฉัน',
      `<div class="line"><h3>ชิ้นส่วนความทรงจำ</h3>${coin(state.money)}</div>
    ${state.coinPacks ? '<button class="btn gold" data-shop-coins>เติมเหรียญทดสอบ</button>' : ''}
    <div class="memories">${memories.map((tier) => {
      const key = 'memory' + tier;
      return `<div class="${tier}">${materialIcon(key)}<span>${tier}</span><b>${fmt(state.bag[key] || 0)}</b></div>`;
    }).join('')}</div>
    <div class="inventory">${Object.entries(materials)
      .filter(([key]) => !key.startsWith('memory'))
      .map(([key, label]) => `<div>${resource(key, state.bag[key] || 0)} ${label}</div>`)
      .join('')}</div>
    <div class="row">${link('equip', 'อุปกรณ์')}${link('shop', 'ไปร้านค้า', 'btn gold')}</div>`,
    );
}
