// File: server/public/js/data/upgrade-formulas.js
// =========================
// สูตร/ตารางราคาการอัพเกรดการ์ด (level) — แยกออกมาจาก upgrade.js เพื่อให้
// require() จากฝั่งเซิฟได้ตรงๆ (upgrade.js ที่เหลือมี renderDeck()/localStorage/
// document.getElementById() ที่รันทันทีตอนโหลด ซึ่งพังถ้า require() บน Node ตรงๆ)
//
// ⚠️ นี่คือที่เดียวที่เก็บสูตรคำนวณต้นทุน/โอกาสสำเร็จ/การเติบโตของสเตตัสตอน
// อัพเกรด ทั้ง client (upgrade.js โหลดไฟล์นี้ก่อนผ่าน <script>) และเซิฟ
// (game-data/economy-data.js require() ไฟล์นี้ตรงๆ) ใช้ตัวเดียวกัน
// แก้ที่นี่ที่เดียวพอ — preview ในเกมกับผลจริงที่เซิฟจ่ายจะตรงกันเสมอ
// =========================

// base cost เริ่มต้นต่อแรร์ (จะเอามาคูณกับเลเวล/ดาว)
// ⚖️ REBALANCE (this pass): เดิม cost = base * level^1.4 * stars^2.2 กับ base
// 200/450/800/2000/4700/12700 ทำให้ "แม็กการ์ดใบเดียว" ใช้เงินคาดหวังหลักพันล้าน
// (Cosmic ~4.4 พันล้าน) ทั้งที่รายได้ต่อด่านช่วงปลายเกม (ก่อนปรับ) อยู่แค่หลักแสน —
// ต้องฟาร์มหลายหมื่นครั้งต่อการ์ดเดียว ทั้งเกมจึงแม็กการ์ดไม่ได้จริงในทางปฏิบัติ
// ลด base + เปลี่ยนสูตรจาก stars^2.2 เป็น 1.32^(stars-1) (จากเลขชี้กำลังเป็นเอ็กซ์โพเนนเชียล
// ที่นุ่มนวลกว่า) และลด level exponent 1.4->1.15 คาลิเบรตคู่กับ STAGE_REWARDS ใหม่ใน
// drops.js ให้การแม็กการ์ดแต่ละแรร์ใช้ฟาร์มซ้ำหลักพัน-ไม่กี่พันครั้งที่ด่านซึ่งแรร์นั้น
// เริ่มมีประโยชน์จริง (ดู calibration notes ท้ายไฟล์ team-builder.js)
const BASE_COST_BY_RARITY = {
  Common: 60,
  Rare: 110,
  Epic: 220,
  Legendary: 500,
  Mythical: 1400,
  Cosmic: 4200
};

// ตาราง % ความสำเร็จต่อเลเวล (ทุกการ์ดใช้เหมือนกัน ก่อนหักบทลงโทษต่อดาว)
// ⚖️ REBALANCE: เดิมลดจาก 90 ทีละ 10 แต้มถึง 5 ที่เลเวล 10 (ชันมาก) — ปรับให้ช้าลง
// เล็กน้อยช่วงเลเวลกลางๆ (60->62,50->54,...) และเลเวล 10 จาก 5 เป็น 15 (การันตี floor
// ข้างล่างจะไม่มีผลจนกว่าจะเกินดาว 1 อยู่แล้ว แต่ยกฐานตรงนี้ช่วยลดจำนวนครั้งที่ต้องลองเฉลี่ย)
const SUCCESS_RATE_TABLE = {
  1: 90,
  2: 80,
  3: 70,
  4: 62,
  5: 54,
  6: 46,
  7: 38,
  8: 30,
  9: 22,
  10: 15,
};

const DUPLICATE_COST_BY_RARITY = {
  Common: 6,
  Rare: 5,
  Epic: 4,
  Legendary: 3,
  Mythical: 2,
  Cosmic: 1
};

// ชาร์ดที่ใช้การันตีความสำเร็จ ต่อ rarity (เดิมเคยประกาศซ้ำ 2 จุดในไฟล์นี้เอง)
const SHARD_KEY_BY_RARITY = {
  Common: "shardGray", Rare: "shardBlue", Epic: "shardPurple",
  Legendary: "shardGold", Mythical: "shardRed", Cosmic: "shardSky"
};
const SHARDS_NEEDED = 10;

const MAX_LEVEL = 10;

function calcUpgradeCost(card) {
  const rarity = card.rarity || "Common";
  const baseCost = BASE_COST_BY_RARITY[rarity] || 100;
  // ⚖️ REBALANCE: stars^2.2 (ของเดิม stars^3) -> 1.32^(stars-1) (ของเดิม stars^2.2)
  // ต้องตรงกับฝั่งเซิฟเป๊ะ
  return Math.round(baseCost * (card.level ** 1.15) * Math.pow(1.32, card.stars - 1));
}

// ⚖️ REBALANCE: floor 5% (ของเดิม 1%) -> 12% ลดบทลงโทษต่อดาวจาก 6 แต้ม (เดิมของเดิม
// 12 แต้ม) เหลือ 4 แต้ม/ดาว — ที่ 5% floor เดิม การอัพเกรดช่วงดาวสูงๆ ต้องลองเฉลี่ย 20
// ครั้งต่อ 1 สำเร็จ คูณกับต้นทุนที่แพงขึ้นตามดาวอยู่แล้วทำให้ยิ่งพุ่งเป็นทวีคูณ ยกขึ้นมาที่ 12%
// (เฉลี่ย ~8.3 ครั้ง) ยังต้องลุ้นแต่ไม่ทวีคูณจนเป็นไปไม่ได้จริง
function calcSuccessRate(card) {
  return Math.max(12, (SUCCESS_RATE_TABLE[card.level] ?? 50) - (card.stars - 1) * 4);
}

function rarityStep(c) {
  switch (c.rarity) {
    case "Mythical": return 1.002;
    case "Cosmic": return 1.0021;
    default: return 1;
  }
}

// mutate การ์ดในที่: บวกสเตตัสหนึ่งเลเวล
function applyLevelGrowth(c) {
  // ถ้าไม่มี hpReal  ใช้ hp เป็นค่าเริ่มต้น
  c.hpReal = c.hpReal ?? c.hp;
  c.atkReal = c.atkReal ?? c.atk;
  c.defReal = c.defReal ?? c.def;

  const r = rarityStep(c);

  // ใช้สูตรเดียวกันสำหรับทุกอาชีพ
  c.hpReal = c.hpReal * 1.029575 * r;
  c.atkReal = c.atkReal * 1.029575 * r;
  c.defReal = c.defReal * 1.029575 * r;

  // ปัดค่าใหม่กลับไปเก็บ
  c.hp = Math.round(c.hpReal);
  c.atk = Math.round(c.atkReal);
  c.def = Math.round(c.defReal);
}

// ============================================================
// โหลดได้ทั้ง client (<script>, กลายเป็น global ตามเดิม) และ server
// (require('.../public/js/data/upgrade-formulas'))
// ============================================================
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    BASE_COST_BY_RARITY, SUCCESS_RATE_TABLE, DUPLICATE_COST_BY_RARITY,
    SHARD_KEY_BY_RARITY, SHARDS_NEEDED, MAX_LEVEL,
    calcUpgradeCost, calcSuccessRate, rarityStep, applyLevelGrowth,
  };
}
