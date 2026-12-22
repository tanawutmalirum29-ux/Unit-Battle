// File: server/public/js/data/skill-upgrade-formulas.js
// =========================
// สูตร/ตารางการอัพเกรดสกิลการ์ด (คนละกลไกกับอัพเลเวลใน upgrade-formulas.js —
// อันนี้ขยับ "Name LN" ใน card.skill) แยกออกมาจาก upgradeSkills.js เพื่อให้
// require() จากฝั่งเซิฟได้ตรงๆ (upgradeSkills.js ที่เหลือมี document.getElementById()/
// document.addEventListener() ที่รันทันทีตอนโหลด ซึ่งพังถ้า require() บน Node ตรงๆ)
//
// ⚠️ นี่คือที่เดียวที่เก็บ MAX_LEVEL/ต้นทุนชาร์ดต่อครั้ง/โอกาสสำเร็จของการอัพสกิล
// ทั้ง client (upgradeSkills.js โหลดไฟล์นี้ก่อนผ่าน <script>) และเซิฟ
// (game-data/economy-data.js require() ไฟล์นี้ตรงๆ) ใช้ตัวเดียวกัน
//
// หมายเหตุ: ชาร์ดที่ใช้ (SHARD_KEY_BY_RARITY) ใช้ตัวเดียวกับฝั่งอัพเลเวลการ์ด
// (public/js/data/upgrade-formulas.js / UPGRADE_SHARD_KEY_BY_RARITY บนเซิฟ) —
// ไม่ต้องประกาศซ้ำที่นี่
// =========================

// ต้องตรงกับ SKILL_UPGRADE_MAX_LEVEL บนเซิฟ
const MAX_SKILL_LEVEL = 3;

// cost ต่อครั้ง = SHARD_COST_PER_LEVEL * เลเวลปัจจุบัน
const SHARD_COST_PER_LEVEL = 10;

// L3 เดิม 1% ทำให้คาดหวังต้องใช้ ~3,000 ชาร์ด (100 ครั้ง x 30 ชาร์ด) กว่าจะสำเร็จ 1 ครั้ง
// ปรับเป็น 4% (คาดหวัง ~750 ชาร์ด) ยังหายากสมกับเป็นเลเวลสกิลสูงสุด แต่ไม่ใช่กำแพงที่แทบเป็นไปไม่ได้
const SUCCESS_RATE_BY_LEVEL = { 1: 0.25, 2: 0.10, 3: 0.04 };

// ============================================================
// โหลดได้ทั้ง client (<script>, กลายเป็น global ตามเดิม) และ server
// (require('.../public/js/data/skill-upgrade-formulas'))
// ============================================================
if (typeof module !== "undefined" && module.exports) {
  module.exports = { MAX_LEVEL: MAX_SKILL_LEVEL, SHARD_COST_PER_LEVEL, SUCCESS_RATE_BY_LEVEL };
}
