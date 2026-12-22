// File: server/public/js/data/shop-pool-data.js
// =========================
// SHOP_CARD_POOL — รายชื่อ+ราคาการ์ดที่ "อาจ" ขึ้นในร้านค้าแต่ละ rarity
// (สุ่มจริงว่าช่องไหนออกอะไร/ว่างไหม ทำที่ generateShopDeck() บนเซิฟ —
// ดู game-data/economy-data.js SHOP_SLOTS/generateShopDeck)
//
// แยกออกมาจาก shop-data.js เป็นไฟล์นี้ (pure data ล้วนๆ ไม่มีโค้ด UI/DOM/
// GameAPI เลย) เพื่อให้ require() จากฝั่งเซิฟได้ตรงๆ โดยไม่เสี่ยงรันโค้ด
// เบราว์เซอร์ (fetch/DOM) พลาดตอน require — shop-data.js ที่เหลือมี
// refreshShopByDeck()/buyCard()/setInterval() ที่รันทันทีตอนโหลด ซึ่งพัง
// แน่นอนถ้า require() บน Node ตรงๆ
//
// สเตตัสตัวละคร (rarity, hp, atk, def, skill, class) ทุก rarity รวมถึง
// Cosmic/Mythical ดึงมาจาก CHARACTER_DB ที่เดียว (character-data.js) ผ่าน
// buildCard() — ต้องโหลด character-data.js ก่อนไฟล์นี้เสมอ ทั้งฝั่ง client
// (<script> ตามลำดับ) และฝั่งเซิฟ (require ด้านล่าง)
// =========================
if (typeof module !== "undefined" && module.exports) {
  const { buildCard } = require("./character-data");
  global.buildCard = buildCard;
}

// ⚖️ REBALANCE (this pass): ราคาเดิมคาลิเบรตกับรายได้ STAGE_REWARDS แบบเก่า (สูงสุด
// ~995,730/ด่านที่ 500) ตอนนี้ปรับ STAGE_REWARDS ใหม่ (โตช้าลง, สูงสุด ~109,514) แล้ว
// ราคาช็อปเดิมจึงแพงเกินจริงไปมาก ปรับลงตามสัดส่วนรายได้ใหม่/เก่าที่ด่านซึ่งแรร์นั้นๆ
// เริ่มมีความหมาย (ดู joint_calibration ใน notes ท้าย team-builder.js)
const SHOP_CARD_POOL = {
  Cosmic: [
    buildCard({ name: "Cosmic Titan", price: 4500000 }),
    buildCard({ name: "Void Dragon", price: 5000000 }),
    buildCard({ name: "เทพอัคคีจักรวาล", price: 5400000 }),
    buildCard({ name: "ราชันแห่งกาลเวลา", price: 5800000 }),
    buildCard({ name: "เทพีแห่งการชุบชีวิต", price: 6300000 })
  ],
  Mythical: [
    buildCard({ name: "Dragon", price: 2800000 }),
    buildCard({ name: "Phoenix", price: 2800000 }),
    buildCard({ name: "จอมยุทธ์เทพเจ้า", price: 3100000 }),
    buildCard({ name: "นักฆ่าเงา", price: 2950000 }),
    buildCard({ name: "ผู้เรียกวิญญาณเทพ", price: 2950000 })
  ],
  Legendary: ["Angle", "ผู้ชำนาญพิษ", "นักดาบคู่", "หัวหน้าเผ่าไวกิ้ง", "นักลอบสังหาร", "ท่านแม่ทัพสงคราม", "นักวางระเบิด",
    "นักบวชศักสิทธิ์", "ศาสตร์อัญเชิญ", "พ่อมดเวลา", "Bandit", "นักเวทย์ขาว", "นักวางเพลิง", "นินจา",
    "ผู้ใช้ค้อนสายรุ้ง", "แวมไพร์1000ปี", "ผู้ฝึกเวลา"].map(name => buildCard({ name, price: 400000 })),
  Epic: ["คาวบอย", "มือระเบิด", "นักวางพิษ", "อัศวินปราณ", "นักบวร", "นักธนูทอง", "แวมไพร์100ปี", "Duit",
    "จอมเวทย์ไฟ", "จอมเวทย์น้ำแข็ง", "รองเผ่าไวกิ้ง", "ช่างทำค้อนทอง", "แม่ทัพอัศวิน", "แม่มด", "แม่มดเวลา",
    "ผู้ชำระ", "นักอัญเชิญ", "แม่ทัพธนู"].map(name => buildCard({ name, price: 28000 })),
  Rare: ["หัวหน้าอัศวิน", "นักเวทย์ไฟ", "นักเวทย์น้ำแข็ง", "อัศวิน", "นักธนูเฉียบคม", "ศิษย์นักบวร", "ซามูไร",
    "ซามูไรดาบยาว", "ไวกิ้ง", "โจรป่า"].map(name => buildCard({ name, price: 1800 })),
};

// ============================================================
// โหลดได้ทั้ง client (<script>, กลายเป็น global ตามเดิม) และ server
// (require('.../public/js/data/shop-pool-data'))
// ============================================================
if (typeof module !== "undefined" && module.exports) {
  module.exports = { SHOP_CARD_POOL };
}
