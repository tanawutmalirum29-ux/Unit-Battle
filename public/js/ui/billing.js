import { $, closeModal, coin, esc, fmt, icon, logged, modal, state, sync, toast } from './shared.js';

const app = window.UnitBattleApp;
const names = { coins_1000: 'ถุงเหรียญ', coins_5500: 'หีบสมบัติ', coins_12000: 'คลังหลวง' };
const art = { coins_1000: 'bag', coins_5500: 'chest', coins_12000: 'crown' };
const prices = new Map();
const isDemoHost = ['unitbattle-test.pages.dev', 'unit-battle-test.tanawutmalirum29.workers.dev'].includes(location.hostname);
let catalog, ads, busy, rewardEnd, pendingKey;
const send = (action, fields = {}) => app?.postMessage(JSON.stringify({ action, ...fields }));
const showing = () => !!$('#shade .topups');
const draft = () => localStorage.getItem(pendingKey);

function rewardFrame() {
  clearTimeout(rewardEnd);
  const left = Number(localStorage.getItem('ub-frame-' + catalog.account)) - Date.now();
  document.documentElement.classList.toggle('royal-trial', left > 0);
  if (left > 0) rewardEnd = setTimeout(rewardFrame, Math.min(left, 900000));
}

function openShop(message = '') {
  if (!catalog) return;
  AccountPanel.close();
  const demo = catalog.source === 'demo';
  const rows = Object.entries(catalog.packs).map(([id, coins]) => {
    const ready = demo || prices.has(id);
    const price = demo ? 'ทดลองเติม' : prices.get(id) || 'รอราคา';
    return `<button type="button" class="pack" data-order="${id}" ${!ready || busy || draft() ? 'disabled' : ''}>
      ${icon(art[id])}<span><small>${names[id]}</small><strong>${fmt(coins)} เหรียญ</strong></span><b>${esc(price)}</b></button>`;
  }).join('');
  modal('เติมเหรียญ', `<section class="topups popup-scroll" tabindex="0">
    <div class="purse"><span>ยอดคงเหลือ</span>${coin(state.money)}</div>
    <p class="test-note">${demo ? 'โหมดทดสอบ · ไม่หักเงินจริง' : 'เฉพาะผู้ทดสอบ Google Play · ใช้บัตรทดสอบเท่านั้น'}</p>
    ${message ? `<p class="order-info" role="status">${esc(message)}</p>` : ''}
    ${draft() ? '<button class="btn gold" data-retry>ตรวจสอบรายการค้าง</button>' : ''}
    ${rows || '<p>ผูกบัญชีด้วยชื่อและ PIN ก่อนใช้ Google Play</p>'}
    <p>เหรียญใช้ได้ในเซิร์ฟเวอร์ทดสอบเท่านั้น โอนเข้าเกมจริงหรือถอนเป็นเงินสดไม่ได้</p>
    ${demo ? '' : '<button class="btn" data-restore>ตรวจสอบรายการจาก Google Play</button>'}
    ${ads ? `<div class="preview-ad">
      <button class="btn" data-ad>${icon('crown')} ดูโฆษณาทดสอบเพื่อใช้กรอบทอง 15 นาที</button>
      <button data-ad-privacy>ตัวเลือกความเป็นส่วนตัวของโฆษณา</button></div>` : ''}
    </section>`, {layout:'pack-dialog'});
}

async function claim(product, token, demo) {
  if (!catalog || demo !== (catalog.source === 'demo') || !Object.hasOwn(catalog.packs, product)) return;
  if (demo && busy) return;
  if (demo) {
    busy = true;
    localStorage.setItem(pendingKey, JSON.stringify({product, token}));
    openShop('กำลังตรวจสอบรายการ…');
  }
  const result = await GameAPI.billingClaim(product, token);
  if (demo) busy = false;
  if (!result?.credited) {
    const msg = 'ยังยืนยันรายการไม่ได้ ลองตรวจสอบอีกครั้ง';
    return showing() ? openShop(msg) : toast(msg);
  }
  if (demo) localStorage.removeItem(pendingKey);
  else send('consume', {token});
  sync({money:result.money});
  $('#acctMoney').textContent = fmt(state.money);
  const msg = result.duplicate ? 'รับเหรียญรายการนี้แล้ว' : 'เติมสำเร็จ +' + fmt(result.coins) + ' เหรียญ';
  if (showing()) openShop(msg);
  else toast(msg);
}

function demoConfirm(product) {
  modal('ยืนยันการทดลอง', `<section class="topups popup-scroll" tabindex="0">
    <div class="confirm-coins">${icon(art[product])}${coin(catalog.packs[product])}</div>
    <p class="test-note">ไม่มีการเรียกเก็บเงินจริง</p>
    <div class="row"><button class="btn" data-cancel>ยกเลิก</button>
    <button class="btn gold" data-confirm="${product}">ยืนยันเติมเหรียญ</button></div></section>`, {layout:'pack-dialog'});
}

let receipts = Promise.resolve();
function nativeMessage(event) {
  let msg;
  try { msg = JSON.parse(event.data); } catch { return; }
  const {type, value} = msg;
  if (type === 'error' || type === 'pending') return toast(value);
  if (type === 'ads') ads = value === 'test';
  if (type === 'reward' && value === 'royal_gold') {
    localStorage.setItem('ub-frame-' + catalog.account, String(Date.now() + 900000));
    rewardFrame();
    toast('เปิดกรอบทอง 15 นาทีแล้ว');
  }
  if (type === 'price' || type === 'purchase') {
    const [product, info] = value.split('|');
    if (!Object.hasOwn(catalog.packs, product) || !info) return;
    if (type === 'price') prices.set(product, info);
    else receipts = receipts.then(() => claim(product, info, false)).catch(() => toast('ลองตรวจสอบรายการอีกครั้ง'));
  }
  if ((type === 'price' || type === 'ads') && $('.pack')) openShop();
}

export async function initStore() {
  if (isDemoHost) {
    document.documentElement.classList.add('demo-game');
    const label = $('#login-view')?.content.querySelector('#authui-title');
    label?.insertAdjacentHTML('afterend', '<p class="test-note">เกมทดสอบ · เลือกบัญชีชั่วคราวได้<br>อย่าใช้ PIN เดียวกับเกมจริง</p>');
  }
  window.unitBattleBack = () => {
    const dismiss = $('#authui-close') || $('#acctCosmeticsOverlay.open button') || $('#acctpOverlay.open #acctpCloseBtn');
    if (dismiss) { dismiss.click(); return true; }
    if ($('#shade')) { closeModal(); return true; }
    return false;
  };
  if (!logged() || (!isDemoHost && !app && !['localhost','127.0.0.1'].includes(location.hostname))) return;
  catalog = await GameAPI.billingCatalog();
  if (!catalog?.packs || !['demo', 'license'].includes(catalog.source)) return;
  if (catalog.source === 'license' && !app) return;
  pendingKey = 'ub-demo-receipt-' + catalog.account;
  state.coinPacks = true;
  rewardFrame();
  if (app) {
    app.onmessage = nativeMessage;
    send('init', {license:catalog.source === 'license'});
  }
  $('.acct-actions')?.insertAdjacentHTML('afterend', '<button class="pack-open" data-shop-coins>เติมเหรียญทดสอบ</button>');
  const plus = $('#mast .balance span');
  plus?.setAttribute('title', 'เติมเหรียญทดสอบ');
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-shop-coins],[data-order],[data-cancel],[data-confirm],[data-retry],[data-restore],[data-ad],[data-ad-privacy],#mast .balance span');
    if (!button || button.disabled || state.fight || state.pending) return;
    e.stopPropagation();
    const d = button.dataset;
    if (d.order) {
      if (catalog.source === 'demo') demoConfirm(d.order);
      else send('buy', {account:catalog.account, product:d.order});
    } else if (d.confirm) {
      if (!draft()) claim(d.confirm, 'demo.' + crypto.randomUUID(), true);
    } else if (d.retry != null) {
      try {
        const {product, token} = JSON.parse(draft());
        claim(product, token, true);
      } catch { localStorage.removeItem(pendingKey); openShop(); }
    } else if (d.restore != null) send('restore');
    else if (d.ad != null) send('reward');
    else if (d.adPrivacy != null) send('privacy');
    else openShop();
  }, true);
  if (draft() && catalog.source === 'demo') toast('มีรายการค้าง แตะ + ข้างยอดเหรียญเพื่อตรวจสอบ');
}
