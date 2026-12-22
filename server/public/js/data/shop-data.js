// File: server/public/js/data/shop-data.js

// ระบบร้านค้า — เซิฟเป็นคนคุมรายการ+ราคาทั้งหมด (ดู routes/economy.js, game-data/economy-data.js)
// รายการการ์ดที่อาจขึ้นในร้าน (SHOP_CARD_POOL) ย้ายไปอยู่ที่เดียวกันแล้วที่
// public/js/data/shop-pool-data.js (เซิฟ require() ไฟล์นั้นตรงๆ) — ไฟล์นี้เหลือ
// แค่โค้ด UI/API ที่คุยกับเซิฟ ต้องโหลด shop-pool-data.js ก่อนไฟล์นี้ (ดู shop.html)
// ถ้าต้องอ้างอิง/แสดงผลรายการการ์ด ให้ใช้ window.SHOP_CARD_POOL จากไฟล์นั้น

async function refreshShopByDeck(){
  const data = await GameAPI.shopGetCurrent();
  if (!data) {
    console.warn("[shop] โหลดร้านค้าจากเซิฟไม่สำเร็จ (ออฟไลน์?)");
    return;
  }
  window.SHOP_CARDS = data.cards; // แต่ละใบมี slotIndex + price จริงจากเซิฟ
  window.SHOP_NEXT_REFRESH_AT = data.nextRefreshAt;
  window.SHOP_REFRESH_INTERVAL_MS = data.refreshMs; // ค่าจริงจาก SHOP_REFRESH_INTERVAL_MS ฝั่งเซิฟ (economy-data.js) — ห้าม hardcode ซ้ำที่ฝั่ง client
  if (typeof applyFilters === "function") applyFilters();
}

// ฟังก์ชันซื้อการ์ด — ยิงไปเซิฟ เซิฟเช็คเงิน/สล็อต/ซื้อซ้ำเองทั้งหมด
async function buyCard(card){
  if (!GameAPI.isLoggedIn()) {
    alert("ต้องเข้าสู่ระบบ (username + PIN) ก่อนซื้อของ");
    return;
  }
  const result = await GameAPI.shopBuy(card.slotIndex);
  if (!result || !result.ok) {
    alert("ซื้อไม่สำเร็จ: " + (result?.error || "unknown error"));
    return;
  }
  applyServerMoney(result.money);
  console.log(`ซื้อการ์ด ${result.card.name} สำเร็จ`);
  return result;
}

// เริ่มต้นร้านค้า — refresh อัตโนมัติทุกครั้งที่ cycle เปลี่ยน (ตาม nextRefreshAt ที่เซิฟบอกมา)
refreshShopByDeck();
setInterval(() => {
  if (window.SHOP_NEXT_REFRESH_AT && Date.now() >= window.SHOP_NEXT_REFRESH_AT) refreshShopByDeck();
}, 5000);