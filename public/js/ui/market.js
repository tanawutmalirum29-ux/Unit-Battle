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

const chosen = { GACHA: 0, GACHAE: 0 };
const gear = () => s.page === 'GACHAE';
const pools = () => Object.entries(gear() ? EQUIP_GACHA_POOLS : GACHA_POOLS);
const current = () => pools()[chosen[s.page]];
const autoList = () => (gear() ? s.equip_blacklist : s.gacha_blacklist);
const cost = (n, price) => Math.floor(n * price * { 1: 1, 3: 0.9, 10: 0.8 }[n]);
const itemImage = (c) => (gear() ? equipmentIcon(c) : portrait(c));
const nameTag = (c) => `<div class="rarity">${esc(c.rarity)}</div><b>${esc(c.name)}</b>`;

export function summon(changeBanner = false) {
  const [, pool] = current();
  const featured = pool.featuredCard;
  const sample = pool.pool.filter((c) => c.name !== featured.name).slice(0, 4);
  const banner = `<section class="scene summon"><div class="scene-title"><span class="ribbon">${esc(featured.bannerName)}</span>
    <h1>${esc(featured.name)}</h1>
    <div class="samples">${[featured, ...sample].map((c) => `<button class="${c.rarity}" data-do="rates" aria-label="อัตราออก ${esc(c.name)}">${itemImage(c)}</button>`).join('')}
      <button data-do="rates" class="text-link">อัตราออก ›</button></div>
    <div class="row rolls">${[1, 3, 10].map((n) => `<button data-do="pull" data-id="${n}" class="btn ${n === 1 ? 'gold' : 'map'}"><b>สุ่ม ${n} ครั้ง</b>${coin(cost(n, pool.cost))}</button>`).join('')}</div></div></section>`;
  if (changeBanner) {
    GameUpdates.patch(app.querySelector('.scene.summon'), banner, true);
    $$('[data-do="banner"]').forEach(el => el.classList.toggle('active', +el.dataset.id === chosen[s.page]));
    GameUpdates.pulse($('.samples button'));
    return;
  }
  app.innerHTML = `${picker(
    'อัญเชิญ',
    [
      ['ตัวละคร', 'GACHA', 'crystal'],
      ['อุปกรณ์', 'GACHAE', 'shield'],
    ],
    s.page,
  )}
    ${banner}
    <div class="box"><div class="line"><h2>${icon('crystal')} เลือกตู้</h2><button class="btn" data-do="rates">${gear() ? 'ทิ้ง' : 'ขาย'}อัตโนมัติ · ${autoList().length}</button></div>
    <div class="banners">${pools()
      .map(
        (
          [, p],
          i,
        ) => `<button class="${p.featuredCard.rarity} ${i === chosen[s.page] ? 'active' : ''}" data-do="banner" data-id="${i}">${itemImage(p.featuredCard)}
     <div><small>${esc(p.featuredCard.bannerName)}</small><b>${esc(p.featuredCard.name)}</b></div>${coin(p.cost)}</button>`,
      )
      .join('')}</div></div>`;
}
function rates() {
  const [, pool] = current();
  const total = pool.pool.reduce((sum, item) => sum + item.rate, 0);
  const blocked = new Set(autoList());
  const action = gear() ? 'ทิ้งอัตโนมัติโดยไม่ได้เหรียญ' : 'ขายคืนเป็นเหรียญอัตโนมัติ';
  const rows = pool.pool.map((item) => {
    const name = esc(item.name);
    const chance = Number(((100 * item.rate) / total).toPrecision(4));
    return `<label class="rate-option ${item.rarity}">
      <span class="rate-art" aria-hidden="true">${itemImage(item)}</span>
      <span class="rate-info"><span class="rarity">${name}</span>
        <small>${gear() ? bonus(item) : esc(item.rarity)}</small></span>
      <b>${chance}%</b>
      <input type="checkbox" value="${name}" ${blocked.has(item.name) ? 'checked' : ''}>
    </label>`;
  });
  modal(
    'อัตราออกและตัวกรอง',
    `<p id="rate-hint">แตะเพื่อขีดฆ่า เมื่อสุ่มได้จากตู้ใดก็ตาม ระบบจะ${action}</p>
    <div class="rate-list popup-scroll" role="region" aria-label="${esc(pool.featuredCard.bannerName)}"
      aria-describedby="rate-hint" tabindex="0">${rows.join('')}</div>
    <footer class="line">
      <span>ขีดฆ่าในตู้นี้ <output id="rate-count"></output> / ${rows.length}</span>
      <button class="btn gold" data-do="filters">บันทึกตัวกรอง</button>
    </footer>`,
    { layout: 'rates' },
  );
  const list = $('.rate-list');
  const count = $('#rate-count');
  function updateCount() {
    count.value = list.querySelectorAll('input:checked').length;
  }
  list.addEventListener('change', updateCount);
  updateCount();
}

async function pull(n) {
  const isGear = gear(),
    [key, pool] = current(),
    price = cost(n, pool.cost);
  if (!guard()) return;
  if (price > s.money) return toast('เหรียญไม่พอ ยังขาดอีก ' + fmt(price - s.money) + ' เหรียญ');
  const filtered = pool.pool.some((c) => autoList().includes(c.name));
  if (
    !(await uiConfirm(
      `สุ่ม${isGear ? 'อุปกรณ์' : 'ตัวละคร'} ${n} ครั้ง ใช้ ${fmt(price)} เหรียญ${filtered ? ' (เปิดตัวกรองอัตโนมัติอยู่)' : ''}?`,
    ))
  )
    return;
  const reply = await transact(() =>
    isGear ? GameAPI.equipGachaRoll(key, n, autoList()) : GameAPI.gachaRoll(key, n, autoList()),
  );
  if (!reply) return;
  const show = () =>
    modal(
      'ผลการอัญเชิญ',
      `<div class="reveals">${reply.results
        .map(
          (c, i) => `<div class="prize ${c.rarity}" style="--i:${i}">
    ${isGear ? equipmentIcon(c) : portrait(c)}${nameTag(c)}
    <small>${c._blacklisted ? (isGear ? 'ทิ้งแล้ว' : 'ขายแล้ว +' + fmt(c._autoSoldFor)) : isGear ? bonus(c) : c.skill}
    ${c._memoryGained ? ` · ความทรงจำ +${resource('memory' + c.rarity, c._memoryGained)}` : ''}</small></div>`,
        )
        .join('')}</div>
    <div class="actions">${link(isGear ? 'equip' : 'deck', isGear ? 'สวมอุปกรณ์' : 'จัดทีม', 'btn primary')}<button class="btn" data-close>ปิด</button></div>`,
      { wide: n > 3 },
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
export async function loadShop() {
  if (fetching) return;
  fetching = true;
  const [shelf, status] = await Promise.all([
    GameAPI.shopGetCurrent(), logged() ? GameAPI.shopMyStatus() : null,
  ]);
  fetching = false;
  if (!shelf?.cards || (logged() && !status?.lockedRarities)) {
    if (s.page === 'shop')
      app.innerHTML =
        '<div class="box empty">เปิดร้านไม่ได้ <button class="btn" data-do="refresh">ลองอีกครั้ง</button></div>';
    return;
  }
  if (status && shelf.cycle !== status.cycle) return loadShop();
  shopData = { ...shelf, ...status };
  if (s.page === 'shop') shop();
}
function tick() {
  if (s.page !== 'shop' || !$('#clock')) return clearInterval(timestamp);
  const left = Math.max(0, Math.ceil((shopData.nextRefreshAt - Date.now()) / 1000));
  $('#clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (!left && !s.pending) {
    clearInterval(timestamp);
    closeModal();
    loadShop();
  }
}
export function shop() {
  if (!shopData || shopData.nextRefreshAt <= Date.now()) {
    app.innerHTML = '<div class="waiting">กำลังเปิดร้าน…</div>';
    return loadShop();
  }
  app.innerHTML = `<section class="scene bazaar"><div class="scene-title">
    <span class="ribbon">ตลาดนักผจญภัย</span><h1>ร้านค้า</h1>
    <div class="countdown">${icon('shop')} เปลี่ยนสินค้าใน <b id="clock"></b></div></div></section>
    <section class="box"><div class="line"><h2>ฮีโร่ประจำรอบ</h2><button class="btn" data-do="inventory">${icon('bag')} กระเป๋า</button></div>
    <p>ซื้อได้ระดับละ 1 ใบต่อรอบ ใช้เหรียญหรือความทรงจำระดับเดียวกัน 50 ชิ้น</p>
    <div class="collection shelf">${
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
  clearInterval(timestamp);
  timestamp = setInterval(tick, 1000);
  tick();
}
export async function marketAction(cmd, id) {
  switch (cmd) {
    case 'banner':
      chosen[s.page] = +id;
      summon(true);
      return;
    case 'rates':
      return rates();
    case 'filters': {
      const list = new Set(autoList());
      for (const el of $$('.rate-list input')) el.checked ? list.add(el.value) : list.delete(el.value);
      const reply = await transact(() =>
        gear() ? GameAPI.saveEquipBlacklist([...list]) : GameAPI.saveGachaBlacklist([...list]),
      );
      if (reply) {
        closeModal();
        const filter = $('.btn[data-do="rates"]');
        if (filter) filter.textContent = (gear() ? 'ทิ้ง' : 'ขาย') + 'อัตโนมัติ · ' + autoList().length;
        toast('บันทึกตัวกรองแล้ว');
      }
      return;
    }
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
      if (shopData.nextRefreshAt <= Date.now()) {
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
