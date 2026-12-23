import { gridPages } from './pages.js';
import { persistTeams } from './team-sync.js';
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
  rarities,
  roles,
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
import { canConsume, checklist, gearRow, sellPrice, showCharacter } from './character.js';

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
        <span class="image">${GameArt.preview(EQUIPMENT_ART[c.name], 'pix item-art') || equipmentIcon(c)}${gearNames.has(c.name) ? '<em>✓</em>' : ''}</span>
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
    app.innerHTML = `<div class="tabs" role="group" aria-label="หมวดหมู่สมุดภาพ">
      <button class="${source === 'heroes' ? 'on' : ''}" data-do="catalog" data-id="heroes">ฮีโร่ · ${heroes.length}</button>
      <button class="${source === 'foes' ? 'on' : ''}" data-do="catalog" data-id="foes">ศัตรูและบอส · ${bestiary.length}</button>
      <button class="${source === 'gear' ? 'on' : ''}" data-do="catalog" data-id="gear">อุปกรณ์ · ${gearList.length}</button></div>
      <div class="box">${filters()}</div>`;
  } else {
    const heading = modes.find((m) => m[1] === s.page)[0];
    const tabs = picker('ตัวละคร', modes, s.page);
    const manage = edit ? `<div class="manage">${party(true)}<section class="box quick" aria-label="จัดทีม">
        <div class="row"><button class="btn" data-do="rename">เปลี่ยนชื่อ</button><button class="btn" data-do="clear">ล้างทีม</button></div>
        <button class="btn primary" data-do="suggest" title="จัดทีมแนะนำ">ทีมแนะนำ</button>
        ${link('game', 'ไปต่อสู้', 'btn gold')}</section></div>` : '';
    const title = `<div class="line"><h2>${edit ? 'คลังตัวละคร' : 'เลือกตัวละคร · ' + heading} <small>${s.deck.length} ใบ</small></h2>
      ${edit ? '<button class="btn" data-do="sell-list">ขายหลายใบ</button>' :
        s.page === 'equip' ? `<button class="btn" data-do="gear-bag">${icon('bag')} กระเป๋า · ${s.equip_bag.length}</button>` : link('deck', 'จัดทีม')}</div>`;
    const vault = $('.vault', app);
    if (vault) {
      // These four tabs share the same cards, search, focus and current page.
      GameUpdates.patch($('.tabs', app), tabs, true);
      GameUpdates.patch($('.line', vault), title, true);
      const controls = $('.manage', app);
      if (!!controls !== edit) {
        if (edit) vault.insertAdjacentHTML('beforebegin', manage);
        else controls.remove();
        for (const card of $$('.unit', vault)) card.dataset.do = edit ? 'pick' : 'hero';
        gridPages($('#collection', vault));
      }
      return;
    }
    app.innerHTML = `${tabs}${manage}<section class="box vault">${title}${filters()}</section>`;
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
    const bag = $('[data-do="gear-bag"]');
    if (bag && bag.lastChild.nodeValue !== ' กระเป๋า · ' + s.equip_bag.length)
      bag.lastChild.nodeValue = ' กระเป๋า · ' + s.equip_bag.length;
  }
}
function save(ids) {
  s.teamSets[s.slot].indexes = ids;
  if (logged()) persistTeams(s, toast);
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
function gearBag() {
  return `<div><div class="line"><h2>${icon('bag')} อุปกรณ์ <small>${s.equip_bag.length}</small></h2>${link('GACHAE', 'อัญเชิญอุปกรณ์')}</div>
   ${
     s.equip_bag.length
       ? `<div class="gear-grid">${s.equip_bag.map((i) => gearRow(i, 'delete-item', 'ทิ้ง')).join('')}</div>
   <button class="btn" data-do="clear-gear">ทิ้งตามระดับ</button>`
       : '<p>กระเป๋าว่าง เลือกตัวละครในหน้าจออุปกรณ์เพื่อดูของที่สวมใส่</p>'
   }</div>`;
}
let section = 'info';
function inspect(id, tab = 'info') {
  const c = s.deck.find((a) => a.id === id);
  if (!c) return closeModal();
  s.focusId = id;
  section = tab;
  showCharacter(c, tab);
}

export async function rosterAction(cmd, id) {
  const ids = team().map((c) => c.id);
  const c = s.deck.find((a) => a.id === s.focusId);
  const selected = $$('#shade input:checked').map((el) => el.value);
  let task, done;
  switch (cmd) {
    case 'gear-bag':
      return modal('กระเป๋าอุปกรณ์', gearBag(), { wide: true });
    case 'hero':
      return inspect(id, ['upgrade', 'upgradeskills', 'equip'].includes(s.page) ? s.page : 'info');
    case 'section': {
      const tabs = ['info', 'upgrade', 'upgradeskills', 'equip'];
      const direction = tabs.indexOf(id) - tabs.indexOf(section);
      inspect(c.id, id);
      GameUpdates.slideContents($('#character-panel'), direction);
      return;
    }
    case 'catalog': {
      const tabs = Object.keys(library);
      if (id === source) return;
      const direction = tabs.indexOf(id) - tabs.indexOf(source);
      resetFilters();
      source = id;
      redraw();
      GameUpdates.slideIn($('#collection'), direction);
      return;
    }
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
