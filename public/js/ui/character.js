import { skillIcon } from './skills.js';
import {
  state as s,
  esc,
  coin,
  icon,
  fmt,
  resource,
  details,
  materials,
  equipmentIcon,
  bonus,
  team,
  link,
  modal,
} from './shared.js';

export const sellPrice = c => SummonRules.sellPrices[c.rarity] * (c.stars || 1);
export const canConsume = (c) => !c.borrowed && !c.locked && !c.equips?.length;
function gearPreview(unit, item) {
  const equips = [...(unit.equips || []).filter(e => e.type !== item.type), item];
  const value = getRenderStats({ ...unit, equips })[item.stat];
  return ' · หลังสวม ' + esc(item.stat.toUpperCase()) + ' ' + fmt(value);
}
export const gearRow = (
  item,
  cmd,
  label,
  unit,
) => `<div class="gear-row ${item.rarity}" data-entry="${esc(item.id)}">${GameArt.preview(EQUIPMENT_ART[item.name], 'pix item-art') || equipmentIcon(item)}<div><b class="rarity">${esc(item.name)}</b><small>${bonus(item)} · ${item.rarity}${unit ? gearPreview(unit, item) : ''}</small></div>
  <button class="btn" data-do="${cmd}" data-id="${item.id}">${label}</button></div>`;
export function checklist(cards) {
  const inTeam = new Set(s.teamSets.flatMap((d) => d.indexes));
  return (
    cards
      .map(
        (c) =>
          `<label class="check">${GameArt.preview(UNIT_ART[c.name], 'portrait')}<span>${esc(c.name)} · Lv.${c.level} ${inTeam.has(c.id) ? '(ติดทีม)' : ''}</span>${coin(sellPrice(c))}<input type="checkbox" value="${c.id}"></label>`,
      )
      .join('') || '<p>ไม่มีการ์ดที่ใช้ได้ การ์ดที่ล็อก ยืม หรือมีอุปกรณ์จะถูกข้าม</p>'
  );
}
function upgrade(c) {
  if (c.maxed || c.level === 'MAX') return '<p>ถึงระดับสูงสุดแล้ว</p>';
  if (c.stars >= 5 && c.stars < 8 && c.level >= MAX_LEVEL) {
    const need = (c.stars - 4) * DUPLICATE_COST_BY_RARITY[c.rarity];
    const copies = s.deck.filter((a) => a.id !== c.id && a.name === c.name && canConsume(a));
    return `<p>เลือกการ์ดซ้ำ ${need} ใบเพื่อเพิ่มดาว การ์ดที่เลือกจะหายไป ดาวที่ 6–8 เพิ่มค่าสถานะพื้นฐานดาวละ 8%</p><div class="checks">${checklist(copies)}</div>
     <button data-do="merge" class="btn gold" data-id="${need}">เพิ่มดาว</button>`;
  }
  const cost = calcUpgradeCost(c);
  const key = SHARD_KEY_BY_RARITY[c.rarity];
  const count = s.bag[key] || 0;
  const next = { ...c };
  if (c.level < MAX_LEVEL || c.stars < 8) applyLevelGrowth(next);
  const before = getRenderStats(c);
  const after = getRenderStats(next);
  const attributes = [
    ['hp', 'heart', 'พลังชีวิต'],
    ['atk', 'sword', 'โจมตี'],
    ['def', 'shield', 'ป้องกัน'],
  ];
  return `<h3>พลังหลังอัปเกรดสำเร็จ</h3>
    <div class="growth">${attributes
      .map(
        ([stat, image, label]) => `<div>
      <small>${icon(image)}${label}</small>${fmt(before[stat])} <span>→</span> <b>${fmt(after[stat])}</b></div>`,
      )
      .join('')}</div>
    <div class="materials">${coin(s.money)} <span>${materials[key]} ${resource(key, count)}</span></div>
    <div class="upgrade-actions">
      <button class="btn gold" data-do="level-up" ${s.money < cost ? 'disabled' : ''}>
        อัปเกรด ${calcSuccessRate(c)}% ${coin(cost)}</button>
      <button class="btn" data-do="guarantee" ${s.money < cost || count < SHARDS_NEEDED ? 'disabled' : ''}>
        สำเร็จแน่นอน <span>${coin(cost)} + ${resource(key, SHARDS_NEEDED)}</span></button>
    </div>
    <small>ใช้เหรียญทุกครั้งแม้อัปเกรดไม่สำเร็จ</small>`;
}

function skills(c) {
  const n = Number(c.skill?.match(/ L(\d+)$/)?.[1]);
  if (!n || n >= MAX_SKILL_LEVEL) return '<p>สกิลระดับสูงสุดแล้ว</p>';
  const cost = n * SHARD_COST_PER_LEVEL;
  const key = SHARD_KEY_BY_RARITY[c.rarity];
  const count = s.bag[key] || 0;
  return `<div class="skill-pair">${skillIcon(c.skill)} → ${skillIcon(c.skill.replace(/ L\d+$/, ' L' + (n + 1)))}</div>
    <div class="skill-progress">${Array.from(
      { length: MAX_SKILL_LEVEL },
      (_, i) => `<span class="${i < n ? 'earned' : i === n ? 'next' : ''}">L${i + 1}</span>`,
    ).join('')}</div>
    <div class="materials">${materials[key]} ${resource(key, count)} / ${fmt(cost)}
      ${count < cost ? `<small>ขาดอีก ${fmt(cost - count)} ชิ้น</small>` : ''}</div>
    <button class="btn gold full" data-do="skill-up" ${count < cost ? 'disabled' : ''}>
      อัปสกิลเป็น L${n + 1} · ${SUCCESS_RATE_BY_LEVEL[n] * 100}% ${resource(key, cost)}</button>
    <small>ใช้ชาร์ดทุกครั้งแม้อัปเกรดไม่สำเร็จ</small>`;
}

function equipment(c) {
  const equipped = c.equips || [];
  return `<h3>${icon('gear')} สวมอยู่ <small>${equipped.length} / 3</small></h3>
    <small>โบนัสค่าคงที่ส่วนที่เกิน 35% ของค่าพื้นฐาน คิดเพิ่ม 12% ของส่วนเกิน</small>
    ${equipped.map((item) => gearRow(item, 'unequip', 'ถอด')).join('') || '<p class="empty-gear">ยังไม่ได้สวมอุปกรณ์</p>'}
    <h3>${icon('bag')} ในกระเป๋า <small>${s.equip_bag.length}</small></h3>
    ${
      s.equip_bag.map((item) => gearRow(item, 'wear', 'สวม', c)).join('') ||
      `<div class="empty-gear">ไม่มีอุปกรณ์ในกระเป๋า ${link('GACHAE', 'อัญเชิญอุปกรณ์')}</div>`
    }`;
}

function info(c) {
  const position = team().indexOf(c);
  const group = esc(s.teamSets[s.slot].name);
  const reason = c.locked
    ? 'ปลดล็อกก่อนขายการ์ด'
    : c.equips?.length
      ? 'ถอดอุปกรณ์ก่อนขายการ์ด'
      : 'ขายแล้วจะนำการ์ดออกจากทุกทีม';
  const membership = `<div class="card-action">
    <div><b>${group}</b><small>${position < 0 ? 'ยังไม่อยู่ในทีมนี้' : 'ตำแหน่งที่ ' + (position + 1)}</small></div>
    <button class="btn primary" data-do="toggle-member" data-id="${esc(c.id)}">${position < 0 ? 'เพิ่มเข้าทีม' : 'นำออกจากทีม'}</button></div>`;
  if (c.borrowed) return membership + '<p>ผู้ช่วยที่ยืมมา</p>';
  return `${membership}
    <div class="card-action">
      <div><b>${c.locked ? 'ล็อกการ์ดแล้ว' : 'การ์ดยังไม่ล็อก'}</b><small>ล็อกเพื่อป้องกันการขาย</small></div>
      <button class="btn" data-do="lock">${c.locked ? 'ปลดล็อก' : 'ล็อกการ์ด'}</button>
    </div>
    <div class="card-action">
      <div><b>ขายการ์ด</b><small>${reason}</small></div>
      <button class="btn danger" data-do="sell" ${canConsume(c) ? '' : 'disabled'}>ขาย ${coin(sellPrice(c))}</button>
    </div>`;
}

const sections = {
  info: ['ข้อมูล', 'book', info],
  upgrade: ['เลเวล', 'hammer', upgrade],
  upgradeskills: ['สกิล', 'wand', skills],
  equip: ['อุปกรณ์', 'gear', equipment],
};

export function showCharacter(c, tab) {
  if (c.borrowed) tab = 'info';
  const [label, , render] = sections[tab];
  const tabs = c.borrowed
    ? ''
    : Object.entries(sections)
        .map(
          ([id, [name, art]]) =>
            `<button data-do="section" data-id="${id}" class="${id === tab ? 'on' : ''}"
      aria-pressed="${id === tab}" aria-controls="character-panel">${icon(art)}${name}</button>`,
        )
        .join('');
  // Keep the portrait and tab controls mounted. Only a change of tab resets scroll.
  modal(
    'ตัวละคร',
    `<div class="character-summary popup-scroll">${details(c)}</div>
    <div class="character-tools">
      <div class="subnav">${tabs}</div>
      <div class="popup-scroll" data-entry="${tab}" id="character-panel" tabindex="0"
        role="region" aria-label="${label}">${render(c)}</div>
    </div>`,
    { layout: 'character' },
  );
}
