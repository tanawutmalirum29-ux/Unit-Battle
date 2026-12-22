import {
  $,
  $$,
  app,
  state as s,
  team,
  redraw,
  card,
  icon,
  esc,
  coin,
  resource,
  rarities,
  roles,
  portrait,
  stats,
  details,
  equipmentIcon,
  bonus,
  guard,
  logged,
  modal,
  closeModal,
  toast,
  picker,
  link,
  transact,
} from './shared.js';
import { party } from './adventure.js';

let search = '',
  rarity = '',
  role = '',
  source = 'heroes',
  sort = 'default';
const modes = [
  ['จัดทีม', 'deck', 'helmet'],
  ['เลเวล', 'upgrade', 'hammer'],
  ['สกิล', 'upgradeskills', 'wand'],
  ['อุปกรณ์', 'equip', 'shield'],
];
const heroes = Object.entries(CHARACTER_DB).map(([name, c]) => ({ name, ...c }));
const monsters = Object.values(STAGES)
  .slice(0, 100)
  .flat()
  .map((c, i) => ({ ...c, isEnemy: true, zone: ZONES[Math.floor(i / 19)] }));
const bestiary = [
  ...monsters,
  ...Object.values(BOSSES).map((b) => ({ ...b, isEnemy: true, zone: 'ล่าบอส' })),
];
const itemTypes = { Weapon: 'อาวุธ', Armor: 'ชุดเกราะ', Accessory: 'เครื่องประดับ' };
const gearPools = Object.values(EQUIP_GACHA_POOLS);
const gearList = [
  ...new Map(gearPools.flatMap((pool) => pool.pool).map((item) => [item.name, item])).values(),
];
const library = { heroes, foes: bestiary, gear: gearList };
const owned = (name) => logged() && s.deck.some((c) => c.name === name);
const sellPrice = (c) =>
  ({ Common: 45, Rare: 440, Epic: 2600, Legendary: 8000, Mythical: 17000, Cosmic: 63000 })[c.rarity] *
  (c.stars || 1);
const power = (c) => {
  const { hp, atk, def } = getRenderStats(c);
  return hp + atk * 4 + def * 3;
};
function filtered(list) {
  const query = search.trim().toLowerCase();
  const hasGear = source === 'gear';
  const output = list.filter(
    (c) =>
      (!rarity || c.rarity === rarity) &&
      (!role || (hasGear ? c.type : c.class) === role) &&
      [c.name, c.class, c.skill, roles[c.class], c.zone, itemTypes[c.type], c.stat]
        .join(' ')
        .toLowerCase()
        .includes(query),
  );
  if (sort === 'rarity') output.sort((a, b) => rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity));
  if (sort === 'power') output.sort((a, b) => (hasGear ? b.base - a.base : power(b) - power(a)));
  return output;
}
function filters() {
  const items = source === 'gear';
  const typeText = items ? 'ประเภท' : 'อาชีพ';
  const collection = s.page === 'codex'
    ? '<div id="collection" class="collection codex-list" role="region" aria-label="รายการในสมุดภาพ" tabindex="0"></div>'
    : '<div id="collection" class="collection"></div>';
  return `<div class="filters"><input type="search" id="find" value="${esc(search)}" aria-label="ค้นหา" placeholder="${items ? 'ค้นหาชื่อ ประเภท หรือค่าสถานะ' : 'ค้นหาชื่อ อาชีพ หรือสกิล'}">
   ${source === 'foes' ? '' : gameChoice('rarity', 'ระดับ', [['', 'ทุกระดับ'], ...rarities.map(r => [r, r])], rarity)}
   ${gameChoice('role', typeText, [['', 'ทุก' + typeText], ...Object.entries(items ? itemTypes : roles)], role)}
   ${gameChoice('sort', 'เรียงลำดับ', [
     ['default', 'ลำดับเดิม'],
     ['power', items ? 'โบนัสสูงสุด' : 'พลังสูงสุด'],
     ['rarity', 'หายากที่สุด'],
   ], sort)}
   </div>${collection}`;
}
function grid() {
  const catalog = s.page === 'codex',
    list = catalog ? library[source] : s.deck;
  const selected = team().map((c) => c.id);
  const gearNames = new Set([...s.equip_bag, ...s.deck.flatMap((c) => c.equips || [])].map((i) => i.name));
  GameUpdates.patch($('#collection'),
    filtered(list)
      .map((c) => {
        if (source === 'gear') {
          return `<button data-entry="item-${list.indexOf(c)}" class="unit item-card ${c.rarity}" data-do="catalog-item" data-id="${list.indexOf(c)}">
        <span class="image">${equipmentIcon(c)}${gearNames.has(c.name) ? '<em>✓</em>' : ''}</span>
        <strong>${esc(c.name)}</strong><span class="rarity">${c.rarity}</span><small>${bonus(c)}</small></button>`;
        }
        const index = selected.indexOf(c.id);
        const badge = catalog
          ? owned(c.name) && !c.isEnemy
            ? '<em>✓</em>'
            : ''
          : index !== -1
            ? `<em>${index + 1}</em>`
            : c.locked
              ? '<em class="lock"><span class="gicon-lock"></span></em>'
              : c.borrowed
                ? '<em>ยืม</em>'
                : '';
        return card(
          c,
          catalog ? 'catalog-item' : s.page === 'deck' ? 'pick' : 'hero',
          catalog ? list.indexOf(c) : c.id,
          badge,
          `<span class="rarity">${c.rarity || c.zone}</span>${stats(c)}`,
        );
      })
      .join('') ||
    `<div class="empty">${!list.length ? `ยังไม่มีตัวละคร ${link('GACHA', 'อัญเชิญตัวละคร')}` : 'ไม่พบรายการที่ตรงกัน'}</div>`);
}
export function resetFilters() {
  search = rarity = role = '';
  sort = 'default';
  source = 'heroes';
}
export function roster() {
  const catalog = s.page === 'codex',
    edit = s.page === 'deck';
  if (catalog) {
    const count = heroes.filter((c) => owned(c.name)).length;
    app.innerHTML = `<div class="line heading"><h1>${icon('book')}สมุดภาพ</h1><small>ฮีโร่ในคลัง ${count} / ${heroes.length}</small></div>
      <div class="tabs"><button class="${source === 'heroes' ? 'on' : ''}" data-do="catalog" data-id="heroes">ฮีโร่ · ${heroes.length}</button>
      <button class="${source === 'foes' ? 'on' : ''}" data-do="catalog" data-id="foes">ศัตรูและบอส · ${bestiary.length}</button>
      <button class="${source === 'gear' ? 'on' : ''}" data-do="catalog" data-id="gear">อุปกรณ์ · ${gearList.length}</button></div>
      <div class="box">${filters()}</div>`;
  } else {
    const heading = modes.find((m) => m[1] === s.page)[0];
    app.innerHTML = `${picker('ตัวละคร', modes, s.page)}
      ${
        edit
          ? `<div class="manage">${party(true)}<section class="box quick"><h2>${icon('helmet')}จัดแถวต่อสู้</h2>
        <p>เลือกการ์ดด้านล่างเพื่อเพิ่มเข้าทีม แตะการ์ดในทีมเพื่อนำออก ระบบบันทึกให้ทันที</p>
        <div class="row"><button class="btn" data-do="rename">เปลี่ยนชื่อ</button><button class="btn" data-do="clear">ล้างทีม</button></div>
        <button class="btn primary" data-do="suggest">จัดทีมแนะนำ</button>
        ${link('game', 'กลับไปต่อสู้', 'btn gold')}</section></div>`
          : ''
      }
      <section class="box"><div class="line"><h2>${edit ? 'คลังตัวละคร' : 'เลือกตัวละคร · ' + heading} <small>${s.deck.length} ใบ</small></h2>
      ${edit ? '<button class="btn" data-do="sell-list">ขายหลายใบ</button>' :
        s.page === 'equip' ? `<button class="btn" data-do="gear-bag">${icon('bag')} กระเป๋า · ${s.equip_bag.length}</button>` : link('deck', 'จัดทีม')}</div>
      ${!logged() ? '<p>ทีมเริ่มต้นสำหรับบัญชีใหม่ เข้าสู่ระบบเพื่อบันทึกการเปลี่ยนแปลง</p>' : ''}
      ${filters()}</section>`;
  }
  function showResults() {
    grid();
    if (catalog) $('#collection').scrollTop = 0;
  }
  grid();
  $('#find').oninput = (e) => {
    search = e.target.value;
    showResults();
  };
  if ($('#rarity'))
    $('#rarity').onchange = (e) => {
      rarity = e.target.value;
      showResults();
    };
  $('#role').onchange = (e) => {
    role = e.target.value;
    showResults();
  };
  $('#sort').onchange = (e) => {
    sort = e.target.value;
    showResults();
  };
}
export function refreshRoster() {
  GameUpdates.patch($('#app .party'), party(s.page === 'deck'), true);
  if ($('#collection')) {
    grid();
    const count = $('#app > section.box > .line h2 small');
    if (count && count.textContent !== s.deck.length + ' ใบ') count.textContent = s.deck.length + ' ใบ';
    const codex = $('#app .heading small');
    if (codex) codex.textContent = `ฮีโร่ในคลัง ${heroes.filter(c => owned(c.name)).length} / ${heroes.length}`;
    const bag = $('[data-do="gear-bag"]');
    if (bag && bag.lastChild.nodeValue !== ' กระเป๋า · ' + s.equip_bag.length)
      bag.lastChild.nodeValue = ' กระเป๋า · ' + s.equip_bag.length;
  }
}
function save(ids) {
  s.teamSets[s.slot].indexes = ids;
  if (logged()) saveTeamDecks(s.teamSets);
  refreshRoster();
}
function suggest() {
  const pool = s.deck.filter((c) => s.mode !== 'inf' || !c.borrowed).sort((a, b) => power(b) - power(a));
  const picked = [];
  for (const role of ['Tank', 'Warrior', 'Rogue', 'Healer']) {
    const match = pool.find((c) => c.class === role);
    if (match) picked.push(match);
  }
  for (const c of pool)
    if (!picked.includes(c) && picked.length < 4) picked.splice(Math.min(2, picked.length), 0, c);
  save(picked.map((c) => c.id));
}
const gearRow = (
  item,
  cmd,
  label,
) => `<div class="gear-row ${item.rarity}">${equipmentIcon(item)}<div><b class="rarity">${esc(item.name)}</b><small>${bonus(item)} · ${item.rarity}</small></div>
  <button class="btn" data-do="${cmd}" data-id="${item.id}">${label}</button></div>`;
function gearBag() {
  return `<div><div class="line"><h2>${icon('bag')} อุปกรณ์ <small>${s.equip_bag.length}</small></h2>${link('GACHAE', 'อัญเชิญอุปกรณ์')}</div>
   ${
     s.equip_bag.length
       ? `<div class="gear-grid">${s.equip_bag.map((i) => gearRow(i, 'delete-item', 'ทิ้ง')).join('')}</div>
   <button class="btn" data-do="clear-gear">ทิ้งตามระดับ</button>`
       : '<p>กระเป๋าว่าง เลือกตัวละครในหน้าจออุปกรณ์เพื่อดูของที่สวมใส่</p>'
   }</div>`;
}
const canConsume = (c) => !c.borrowed && !c.locked && !c.equips?.length;
function upgrade(c) {
  if (c.maxed || c.level === 'MAX') return '<p>ถึงระดับสูงสุดแล้ว</p>';
  if (c.stars >= 5 && c.stars < 8 && c.level >= MAX_LEVEL) {
    const need = (c.stars - 4) * DUPLICATE_COST_BY_RARITY[c.rarity];
    const copies = s.deck.filter((a) => a.id !== c.id && a.name === c.name && canConsume(a));
    return `<p>เลือกการ์ดซ้ำ ${need} ใบเพื่อเพิ่มดาว การ์ดที่เลือกจะหายไป</p><div class="checks">${checklist(copies)}</div>
     <button data-do="merge" class="btn gold" data-id="${need}">เพิ่มดาว</button>`;
  }
  const cost = calcUpgradeCost(c),
    key = SHARD_KEY_BY_RARITY[c.rarity],
    n = s.bag[key] || 0;
  const next = { ...c };
  applyLevelGrowth(next);
  return `<p>พลังหลังอัปเกรดสำเร็จ</p>${stats(next)}
   <div class="actions"><button class="btn gold" data-do="level-up" ${s.money < cost ? 'disabled' : ''}>อัปเกรด ${calcSuccessRate(c)}% ${coin(cost)}</button>
   <button class="btn" data-do="guarantee" ${s.money < cost || n < SHARDS_NEEDED ? 'disabled' : ''}>สำเร็จแน่นอน ${coin(cost)} + ${resource(key, SHARDS_NEEDED)}</button></div>
   <p>มี ${resource(key, n)} ${esc(materialsLabel(key))} · เสียเหรียญแม้อัปเกรดไม่สำเร็จ</p>`;
}
function materialsLabel(key) {
  return {
    shardGray: 'ชาร์ดเทา',
    shardBlue: 'ชาร์ดฟ้า',
    shardPurple: 'ชาร์ดม่วง',
    shardGold: 'ชาร์ดทอง',
    shardRed: 'ชาร์ดแดง',
    shardSky: 'ชาร์ดสวรรค์',
  }[key];
}
function skills(c) {
  const n = Number(c.skill?.match(/ L(\d+)$/)?.[1]);
  if (!n || n >= MAX_SKILL_LEVEL) return '<p>สกิลระดับสูงสุดแล้ว</p>';
  const cost = n * SHARD_COST_PER_LEVEL,
    key = SHARD_KEY_BY_RARITY[c.rarity],
    count = s.bag[key] || 0;
  return `<p>เลื่อนสกิลจาก L${n} เป็น L${n + 1} · มี ${materialsLabel(key)} ${count} ชิ้น</p>
    <div class="actions"><button class="btn gold" data-do="skill-up" ${count < cost ? 'disabled' : ''}>อัปสกิล ${SUCCESS_RATE_BY_LEVEL[n] * 100}% ${resource(key, cost)}</button></div>
    <p>ใช้ชาร์ดทุกครั้งแม้อัปเกรดไม่สำเร็จ</p>`;
}
function equipment(c) {
  return `<h3>สวมอยู่</h3>${c.equips?.map((item) => gearRow(item, 'unequip', 'ถอด')).join('') || '<p>ไม่มีอุปกรณ์</p>'}
    <h3>ในกระเป๋า</h3>${s.equip_bag.map((item) => gearRow(item, 'wear', 'สวม')).join('') || link('GACHAE', 'อัญเชิญอุปกรณ์')}`;
}
let section = 'info';
function inspect(id, tab = 'info') {
  const c = s.deck.find((a) => a.id === id);
  if (!c) return closeModal();
  s.focusId = id;
  section = tab;
  const info = `<div class="actions">
    <button class="btn primary" data-do="toggle-member" data-id="${id}">${team().includes(c) ? 'นำออกจากทีม' : 'เพิ่มเข้าทีม'}</button>
    ${
      c.borrowed
        ? '<p>ผู้ช่วยที่ยืมมา</p>'
        : `<button class="btn" data-do="lock">${c.locked ? 'ปลดล็อก' : 'ล็อกการ์ด'}</button>
    <button class="btn danger" data-do="sell" ${canConsume(c) ? '' : 'disabled'}>ขาย ${coin(sellPrice(c))}</button>`
    }</div>
    ${c.equips?.length ? '<p>ถอดอุปกรณ์ก่อนขายการ์ด</p>' : ''}`;
  modal(
    'ตัวละคร',
    details(c) +
      (c.borrowed
        ? info
        : `<div class="subnav">${[
            ['info', 'ข้อมูล'],
            ['upgrade', 'เลเวล'],
            ['upgradeskills', 'สกิล'],
            ['equip', 'อุปกรณ์'],
          ]
            .map(
              ([key, label]) =>
                `<button class="${section === key ? 'on' : ''}" data-do="section" data-id="${key}">${label}</button>`,
            )
            .join('')}</div>
    ${section === 'upgrade' ? upgrade(c) : section === 'upgradeskills' ? skills(c) : section === 'equip' ? equipment(c) : info}`),
  );
}
function checklist(cards) {
  const inTeam = new Set(s.teamSets.flatMap((d) => d.indexes));
  return (
    cards
      .map(
        (c) =>
          `<label class="check">${portrait(c)}<span>${esc(c.name)} · Lv.${c.level} ${inTeam.has(c.id) ? '(ติดทีม)' : ''}</span>${coin(sellPrice(c))}<input type="checkbox" value="${c.id}"></label>`,
      )
      .join('') || '<p>ไม่มีการ์ดที่ใช้ได้ การ์ดที่ล็อก ยืม หรือมีอุปกรณ์จะถูกข้าม</p>'
  );
}
export async function rosterAction(cmd, id) {
  const ids = team().map((c) => c.id);
  const c = s.deck.find((a) => a.id === s.focusId);
  const selected = $$('#shade input:checked').map((el) => el.value);
  let task, done;
  switch (cmd) {
    case 'gear-bag':
      return modal('กระเป๋าอุปกรณ์', gearBag(), true);
    case 'hero':
      return inspect(id, ['upgrade', 'upgradeskills', 'equip'].includes(s.page) ? s.page : 'info');
    case 'section':
      return inspect(c.id, id);
    case 'catalog':
      resetFilters();
      source = id;
      return redraw();
    case 'catalog-item': {
      const item = library[source][id];
      if (source === 'gear') {
        const pools = gearPools.filter((p) => p.pool.some((i) => i.name === item.name));
        return modal(
          item.name,
          `<div class="bio ${item.rarity}">${equipmentIcon(item)}
          <div><span class="rarity">${item.rarity}</span> · ${itemTypes[item.type]}<h3>${bonus(item)}</h3></div></div>
          <h3>ตู้ที่พบ</h3>${pools.map((p) => `<div class="line"><p>${esc(p.featuredCard.bannerName)}</p>${coin(p.cost)}</div>`).join('')}
          ${link('GACHAE', 'อัญเชิญอุปกรณ์', 'btn primary full')}`,
        );
      }
      return modal(
        item.name,
        details(item) + `<p>${item.zone || (owned(item.name) ? 'มีในคลังแล้ว' : 'ยังไม่ได้สะสม')}</p>`,
      );
    }
    case 'rename': {
      const name = await uiPrompt('ตั้งชื่อทีมได้ไม่เกิน 12 ตัวอักษร', s.teamSets[s.slot].name);
      if (name?.trim()) {
        s.teamSets[s.slot].name = name.trim().slice(0, 12);
        save(ids);
      }
      return;
    }
    case 'choose':
      $('#find').focus();
      return;
    case 'clear':
      if (await uiConfirm('นำตัวละครออกจากทีมนี้ทั้งหมด?')) save([]);
      return;
    case 'suggest':
      if (s.deck.length) suggest();
      else toast('ยังไม่มีตัวละครในคลัง');
      return;
    case 'earlier':
    case 'later': {
      const target = +id + (cmd === 'earlier' ? -1 : 1);
      if (target >= 0 && target < ids.length) {
        [ids[id], ids[target]] = [ids[target], ids[id]];
        save(ids);
      }
      return;
    }
    case 'remove':
    case 'pick':
    case 'toggle-member':
      if (ids.includes(id)) save(ids.filter((i) => i !== id));
      else if (ids.length >= 4) return toast('ทีมเต็มแล้ว เลือกสมาชิกเพื่อนำออกก่อน');
      else save([...ids, id]);
      closeModal();
      return;
    case 'level-up':
      task = () => GameAPI.upgradePaid(c.id);
      break;
    case 'guarantee':
      task = () => GameAPI.upgradeGuaranteed(c.id);
      break;
    case 'skill-up':
      task = () => GameAPI.skillUpgrade(c.id);
      break;
    case 'merge':
      if (selected.length !== +id) return toast('เลือกให้ครบ ' + id + ' ใบ');
      if (!(await uiConfirm('ใช้การ์ดที่เลือกเพื่อเพิ่มดาว? การ์ดที่ใช้จะหายไปถาวร'))) return;
      task = () => GameAPI.upgradeDuplicate(c.id, selected);
      break;
    case 'lock':
      task = () => GameAPI.setCardLock(c.id, !c.locked);
      break;
    case 'sell':
      if (!(await uiConfirm(`ขาย ${c.name} รับ ${sellPrice(c)} เหรียญ? การ์ดจะหายไปจากทุกทีม`))) return;
      task = () => GameAPI.sellCard(c.id);
      done = 'ขายการ์ดแล้ว';
      break;
    case 'sell-list':
      if (!guard()) return;
      return modal(
        'ขายหลายใบ',
        `<div class="checks">${checklist(s.deck.filter(canConsume))}</div><div class="actions"><button class="btn" data-do="check-all">เลือกทุกใบ</button><button class="btn danger" data-do="sell-batch">ขายที่เลือก</button></div>`,
      );
    case 'check-all':
      $$('#shade input').forEach((el) => (el.checked = true));
      return;
    case 'sell-batch':
      if (!selected.length) return toast('กรุณาเลือกการ์ด');
      if (!(await uiConfirm(`ขายการ์ด ${selected.length} ใบถาวร รวมถึงใบที่อยู่ในทีม?`))) return;
      task = () => GameAPI.sellAllCards(selected);
      done = 'ขายการ์ดแล้ว';
      break;
    case 'wear':
      task = () => GameAPI.equipItemOnCard(c.id, id);
      break;
    case 'unequip':
      task = () => GameAPI.unequipItemFromCard(c.id, id);
      break;
    case 'delete-item':
      if (!(await uiConfirm('ทิ้งอุปกรณ์ชิ้นนี้ถาวร?'))) return;
      task = () => GameAPI.deleteEquip(id);
      done = 'ทิ้งอุปกรณ์แล้ว';
      break;
    case 'clear-gear':
      return modal(
        'ทิ้งอุปกรณ์ตามระดับ',
        rarities.map((r) => `<button class="btn" data-do="discard" data-id="${r}">${r}</button>`).join(' '),
      );
    case 'discard':
      if (!(await uiConfirm(`ทิ้งอุปกรณ์ระดับ ${id} ในกระเป๋าทั้งหมดถาวร?`))) return;
      task = () => GameAPI.deleteEquipByRarityServer(id);
      done = 'ทิ้งอุปกรณ์แล้ว';
      break;
    default:
      return;
  }
  const dialog = $('#shade .dialog');
  const reply = await transact(task);
  if (!reply) return;
  refreshRoster();
  if (dialog?.isConnected) {
    if (done) closeModal();
    else {
      inspect(c.id, section);
      if (reply.success !== false) GameUpdates.pulse($('#shade .bio .portrait'));
    }
  }
  toast(done || (reply.success === false ? 'อัปเกรดไม่สำเร็จ' : 'สำเร็จ'));
}
