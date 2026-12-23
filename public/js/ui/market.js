import { sound } from './sound.js';
import { skillIcon } from './skills.js';
import {
  $,
  $$,
  state as s,
  app,
  picker,
  icon,
  portrait,
  card,
  fmt,
  esc,
  coin,
  equipmentIcon,
  bonus,
  details,
  link,
  resource,
  modal,
  closeModal,
  guard,
  logged,
  transact,
  toast,
} from './shared.js';
import { summonFilters } from './summon-filters.js';

const chosen = { GACHA: 0, GACHAE: 0 };
const gear = () => s.page === 'GACHAE';
const pools = () => Object.entries(gear() ? EQUIP_GACHA_POOLS : GACHA_POOLS);
const current = () => pools()[chosen[s.page]];
const cost = SummonRules.cost;
const itemImage = (c) => gear()
  ? GameArt.preview(EQUIPMENT_ART[c.name], 'pix item-art') || equipmentIcon(c)
  : GameArt.preview(UNIT_ART[c.name], 'portrait') || portrait(c);
const nameTag = (c) => `<div class="rarity">${esc(c.rarity)}</div><b>${esc(c.name)}</b>`;

function guarantee(key) {
  const { target, remaining } = SummonRules.progress(key, s.pity);
  return `การันตี ${target}+ ใน ${remaining} ครั้ง`;
}

export function summon(changeBanner = false) {
  const [, pool] = current();
  const featured = pool.featuredCard;
  const sample = pool.pool.filter((c) => c.name !== featured.name).slice(0, 4);
  const banner = `<section class="scene summon"><div class="scene-title"><span class="ribbon" id="pity" aria-live="polite">${guarantee(current()[0])}</span>
    <h1>${esc(featured.name)}</h1>
    <div class="samples">${[featured, ...sample].map((c) => `<button class="${c.rarity}" data-do="rates" aria-label="อัตราออก ${esc(c.name)}">${itemImage(c)}</button>`).join('')}
      <button data-do="rates" class="text-link">อัตราออก ›</button></div>
    <div class="row rolls">${[1, 3, 10].map((n) => `<button data-do="pull" data-id="${n}" class="btn ${n === 1 ? 'gold' : 'map'}"><b>สุ่ม ${n} ครั้ง</b>${coin(cost(n, pool.cost))}</button>`).join('')}</div></div></section>`;
  if (changeBanner || $(`[data-entry="pools-${s.page}"]`, app)) {
    GameUpdates.patch(app.querySelector('.scene.summon'), banner, true);
    $$('[data-do="banner"]').forEach(el => el.classList.toggle('active', +el.dataset.id === chosen[s.page]));
    return;
  }
  const html = `${picker(
    'อัญเชิญ',
    [
      ['ตัวละคร', 'GACHA', 'crystal'],
      ['อุปกรณ์', 'GACHAE', 'shield'],
    ],
    s.page,
  )}
    ${banner}
    <div class="box" data-entry="pools-${s.page}"><div class="line"><h2>${icon('crystal')} เลือกตู้</h2><button class="btn" data-do="rates">${gear() ? 'ทิ้ง' : 'ขาย'}อัตโนมัติ · <span id="filter-total">${summonFilters[s.page].items().length}</span></button></div>
    <div class="banners">${pools()
      .map(
        (
          [, p],
          i,
        ) => `<button class="${p.featuredCard.rarity} ${i === chosen[s.page] ? 'active' : ''}" data-do="banner" data-id="${i}">${itemImage(p.featuredCard)}
     <div><small>${esc(p.featuredCard.bannerName)}</small><b>${esc(p.featuredCard.name)}</b></div>${coin(p.cost)}</button>`,
      )
      .join('')}</div></div>`;
  if ($('.scene.summon', app)) GameUpdates.patch(app, html);
  else app.innerHTML = html;
}
function rates() {
  const [, pool] = current();
  const key = current()[0];
  const { remaining, qualifies } = SummonRules.progress(key, s.pity);
  const rate = item => remaining > 1 || qualifies(item) ? item.rate : 0;
  const total = pool.pool.reduce((sum, item) => sum + rate(item), 0);
  const filter = summonFilters[s.page];
  const blocked = new Set(filter.items());
  const action = gear() ? 'ทิ้งอัตโนมัติโดยไม่ได้เหรียญ' : 'ขายคืนเป็นเหรียญอัตโนมัติ';
  const rows = pool.pool.map((item, index) => {
    const name = esc(item.name);
    const chance = Number(((100 * rate(item)) / total).toPrecision(4));
    return `<div class="rate-option ${item.rarity}">
      <button type="button" class="rate-art" data-preview="${index}" aria-label="ดูข้อมูล ${name}">${itemImage(item)}</button>
      <span class="rate-info"><span class="rarity">${name}</span>
        <small>${gear() ? bonus(item) : esc(item.rarity)}</small></span>
      <b>${chance}%</b>
      <label class="rate-check"><input type="checkbox" aria-label="${action} ${name}" value="${name}" ${blocked.has(item.name) ? 'checked' : ''}></label>
    </div>`;
  });
  const title = 'อัตราออกและตัวกรอง';
  modal(
    title,
    `<p id="rate-hint">${guarantee(key)} · แตะรูปเพื่อดูข้อมูล ติ๊กช่องขวาเพื่อ${action} ยกเว้นรอบการันตี</p>
    <div class="rate-list popup-scroll" role="region" aria-label="${esc(pool.featuredCard.bannerName)}"
      aria-describedby="rate-hint" tabindex="0">${rows.join('')}</div>
    <footer class="line">
      <span>ขีดฆ่าในตู้นี้ <output id="rate-count"></output> / ${rows.length}</span>
      <span>${logged() ? 'บันทึกเมื่อปิด' : 'ใช้ชั่วคราวในหน้านี้'}</span>
    </footer>`,
    { layout: 'rates', onClose: filter.onClose, back: closePreview },
  );
  const dialog = $('#shade .rates');
  const body = $('.dialog-body', dialog);
  const list = $('.rate-list', body);
  let trigger, scrollTop;
  // Keep the actual list mounted. Closing a preview must never commit the filter.
  function closePreview() {
    if (!trigger) return false;
    $('.rate-detail', dialog).remove();
    $('header h2', dialog).textContent = title;
    dialog.setAttribute('aria-label', title);
    body.hidden = false;
    list.scrollTop = scrollTop;
    trigger.focus({ preventScroll: true });
    trigger = null;
    GameUpdates.slideIn(body, -1);
    return true;
  }
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-preview]');
    if (!button || trigger) return;
    const item = pool.pool[Number(button.dataset.preview)];
    const type = { Weapon: 'อาวุธ', Armor: 'ชุดเกราะ', Accessory: 'เครื่องประดับ' };
    const content = gear()
      ? `<div class="bio ${item.rarity}">${equipmentIcon(item)}
          <div><span class="rarity">${esc(item.rarity)}</span> · ${type[item.type]}
          <h3>${esc(item.name)}</h3><b>${bonus(item)}</b></div></div>`
      : details(item);
    trigger = button;
    scrollTop = list.scrollTop;
    body.hidden = true;
    const heading = gear() ? 'ข้อมูลอุปกรณ์' : 'ข้อมูลตัวละคร';
    $('header h2', dialog).textContent = heading;
    dialog.setAttribute('aria-label', heading);
    dialog.insertAdjacentHTML('beforeend', `<div class="rate-detail popup-scroll" tabindex="0">
      ${content}
      <button class="btn" type="button" data-back>กลับไปที่อัตราออก</button>
    </div>`);
    const preview = $('.rate-detail', dialog);
    const skill = $('[data-skill]', preview);
    if (skill) skill.after(skill.title);
    const back = $('[data-back]', preview);
    back.onclick = closePreview;
    back.focus({ preventScroll: true });
    GameUpdates.slideIn(preview, 1);
  });
  const count = $('#rate-count');
  function updateCount() {
    count.value = list.querySelectorAll('input:checked').length;
  }
  list.addEventListener('change', ({ target }) => {
    filter.toggle(target.value, target.checked);
    $('#filter-total').textContent = filter.items().length;
    updateCount();
  });
  updateCount();
}

async function pull(n) {
  const isGear = gear(),
    [key, pool] = current(),
    price = cost(n, pool.cost);
  if (!guard()) return;
  if (price > s.money) return toast('เหรียญไม่พอ ยังขาดอีก ' + fmt(price - s.money) + ' เหรียญ');
  const filter = summonFilters[s.page];
  const filtered = pool.pool.some((c) => filter.items().includes(c.name));
  if (
    !(await uiConfirm(
      `สุ่ม${isGear ? 'อุปกรณ์' : 'ตัวละคร'} ${n} ครั้ง ใช้ ${fmt(price)} เหรียญ${filtered ? ' (เปิดตัวกรองอัตโนมัติอยู่)' : ''}?`,
    ))
  )
    return;
  const reply = await transact(async () => {
    // The server also checks its saved list. Wait for removals before spending.
    if (!(await filter.whenSaved())) return { error: 'ยังไม่ได้บันทึกตัวกรอง เปิดแล้วปิดตัวกรองเพื่อลองอีกครั้ง' };
    return isGear ? GameAPI.equipGachaRoll(key, n, filter.items()) : GameAPI.gachaRoll(key, n, filter.items());
  });
  if (!reply) return;
  sound('pull');
  if ($('#pity')) $('#pity').textContent = guarantee(current()[0]);
  const show = () =>
    modal(
      'ผลการอัญเชิญ',
      `<div class="reveals popup-scroll" role="region" aria-label="ของที่ได้รับ" tabindex="0">${reply.results
        .map(
          (c, i) => `<div class="prize ${c.rarity}" style="--i:${i}">
    ${isGear ? equipmentIcon(c) : portrait(c)}${nameTag(c)}
    <small>${c._blacklisted ? (isGear ? 'ทิ้งแล้ว' : 'ขายแล้ว +' + fmt(c._autoSoldFor)) : isGear ? bonus(c) : skillIcon(c.skill)}${c._guaranteed ? ' <span class=gicon-star></span> การันตี' : ''}
    ${c._memoryGained ? ` · ความทรงจำ +${resource('memory' + c.rarity, c._memoryGained)}` : ''}</small></div>`,
        )
        .join('')}</div>
    <div class="actions">${link(isGear ? 'equip' : 'deck', isGear ? 'สวมอุปกรณ์' : 'จัดทีม', 'btn primary')}<button class="btn" data-close>ปิด</button></div>`,
      { wide: n > 3, layout: 'summon-results' },
    );
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return show();
  modal(
    'อัญเชิญ',
    `<div class="casting">${icon('crystal')}</div><button class="btn full" id="skip">ข้าม</button>`,
  );
  const skip = $('#skip');
  const timer = setTimeout(() => {
    if (skip.isConnected) show();
  }, 920);
  skip.onclick = () => {
    clearTimeout(timer);
    show();
  };
}

let shopData,
  timestamp,
  fetching = false;
export async function loadShop(retry = true) {
  if (fetching) return;
  fetching = true;
  const [shelf, status] = await Promise.all([
    GameAPI.shopGetCurrent(), logged() ? GameAPI.shopMyStatus() : null,
  ]);
  fetching = false;
  // A phone with a fast clock would otherwise keep reloading a valid shelf.
  const now = Date.now();
  const remaining = shelf?.nextRefreshAt - (shelf?.serverNow ?? now);
  const stale = shelf && (!(remaining > 0) || (status && shelf.cycle !== status.cycle));
  // The two requests can straddle a refresh. Retry once, then let the player retry.
  if (stale && retry && s.page === 'shop') return loadShop(false);
  if (!shelf?.cards || stale || (logged() && !status?.lockedRarities)) {
    if (s.page === 'shop')
      app.innerHTML =
        '<div class="box empty">เปิดร้านไม่ได้ <button class="btn" data-do="refresh">ลองอีกครั้ง</button></div>';
    return;
  }
  shopData = { ...shelf, ...status, expiresAt: now + remaining };
  if (s.page === 'shop') shop();
}
function tick() {
  if (s.page !== 'shop' || !$('#clock')) return clearInterval(timestamp);
  const left = Math.max(0, Math.ceil((shopData.expiresAt - Date.now()) / 1000));
  $('#clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (!left && !s.pending) {
    clearInterval(timestamp);
    closeModal();
    loadShop();
  }
}
export function shop() {
  const banner = `<section class="scene bazaar"><div class="scene-title">
    <span class="ribbon">ตลาดนักผจญภัย</span>
    <div class="countdown">${icon('shop')} เปลี่ยนสินค้าใน <b id="clock">–</b></div></div></section>`;
  if (!shopData || shopData.expiresAt <= Date.now()) {
    app.innerHTML = banner + '<div class="box empty">กำลังเปิดร้าน…</div>';
    return loadShop();
  }
  const html = `${banner}
    <section class="box"><div class="line"><small>ซื้อได้ระดับละ 1 ใบต่อรอบ</small>
    <button class="btn" data-do="inventory">${icon('bag')} กระเป๋า</button></div>
    <div class="collection shelf popup-scroll" tabindex="0" aria-label="รายการสินค้า">${
      shopData.cards
        .map((c) => {
          const locked = shopData.lockedRarities?.includes(c.rarity);
          return card(
            c,
            'offer',
            c.slotIndex,
            '',
            `<span class="rarity">${c.rarity}</span>${locked ? '<small>ซื้อครบแล้ว</small>' : coin(c.price)}`,
          );
        })
        .join('') || '<p>รอบนี้ไม่มีสินค้า</p>'
    }</div></section>`;
  if ($('.scene.bazaar', app)) GameUpdates.patch(app, html);
  else app.innerHTML = html;
  clearInterval(timestamp);
  timestamp = setInterval(tick, 1000);
  tick();
}
export async function marketAction(cmd, id) {
  switch (cmd) {
    case 'banner':
      if (chosen[s.page] === +id) return;
      chosen[s.page] = +id;
      summon(true);
      return;
    case 'rates':
      return rates();
    case 'pull':
      return pull(+id);
    case 'refresh':
      return loadShop();
    case 'offer': {
      const c = shopData.cards.find((c) => c.slotIndex === +id);
      const key = 'memory' + c.rarity;
      modal(
        'ซื้อฮีโร่',
        details(c) +
          (shopData.lockedRarities?.includes(c.rarity)
            ? '<p>ซื้อระดับนี้ครบแล้วในรอบปัจจุบัน</p>'
            : `<p>มีความทรงจำ ${c.rarity} ${resource(key, s.bag[key])}</p>
        ${logged() && s.money < c.price ? `<p>ยังขาดอีก ${fmt(c.price - s.money)} เหรียญ</p>` : ''}
        <div class="actions"><button class="btn gold" ${logged() && s.money < c.price ? 'disabled' : ''} data-do="buy" data-id="${id}">ซื้อ ${coin(c.price)}</button>
        <button class="btn" ${logged() && (s.bag[key] || 0) < 50 ? 'disabled' : ''} data-do="exchange" data-id="${id}">แลก ${resource(key, 50)}</button></div>`),
      );
      return;
    }
    case 'buy':
    case 'exchange': {
      if (!guard()) return;
      const cycle = shopData.cycle;
      if (shopData.expiresAt <= Date.now()) {
        closeModal();
        return loadShop();
      }
      const reply = await transact(() =>
        cmd === 'buy' ? GameAPI.shopBuy(+id, cycle) : GameAPI.shopBuyWithShard(+id, cycle),
      );
      if (reply) {
        closeModal();
        toast('ได้รับ ' + reply.card.name);
        const tier = reply.card.rarity;
        shopData.lockedRarities.push(tier);
        for (const card of $$('.shelf [data-do="offer"]')) {
          if (!card.classList.contains(tier)) continue;
          const sold = document.createElement('small');
          sold.textContent = 'ซื้อครบแล้ว';
          card.querySelector('.amount')?.replaceWith(sold);
          if (card.dataset.id === id) GameUpdates.pulse(card);
        }
      }
      return;
    }
  }
}
