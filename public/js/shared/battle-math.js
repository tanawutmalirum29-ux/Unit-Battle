// File: public/js/shared/battle-math.js
// public/js/shared/battle-math.js
//
//  รวมศูนย์: สูตรคำนวณสถานะตัวละคร/เลือกเป้าหมาย/เช็คตัวรักษา ที่แต่ก่อนถูก
// copy-paste แยกไว้ 2 จุด (ฝั่ง client: public/js/skills/Intermediaryfunction.js,
// skills/useSkill.js, skills/attack.js, core/battle.js, core/render.js
// VS ฝั่ง server (ตัวรัน battle จริง): battle/engine.js) ทำให้เวลาจะแก้สูตร
// ต้องแก้พร้อมกันหลายไฟล์ ถ้าลืมแก้จุดใดจุดหนึ่ง client กับ server จะคำนวณค่าไม่ตรงกัน
//
// ไฟล์นี้เขียนแบบ UMD เล็กๆ เพื่อให้ใช้ได้ทั้ง 2 ฝั่งจากซอร์สเดียวกันจริงๆ:
//   - ฝั่ง client: โหลดผ่าน <script src="/js/shared/battle-math.js"></script>
//     (ก่อนไฟล์ที่ใช้ฟังก์ชันพวกนี้) แล้วเรียกใช้เป็น global function ได้ตรงๆ
//     เหมือนเดิม (window.getFinalAtk(...) หรือ getFinalAtk(...) เฉยๆ)
//   - ฝั่ง server: require('../public/js/shared/battle-math.js') แล้ว destructure
//     ฟังก์ชันที่ต้องใช้ออกมา
//
// แก้สูตรตรงนี้ที่เดียว ทั้ง client และ server ใช้ผลลัพธ์เดียวกันเสมอ

(function (root, factory) {
  const mod = factory();
  if (typeof module !== 'undefined' && module.exports) {
    // Node / server (CommonJS)
    module.exports = mod;
  }
  if (root) {
    // Browser: ยังคง attach เป็น global function ตรงๆ เหมือนโค้ดเดิม
    // เพื่อไม่ต้องแก้จุดเรียกใช้ทั้งหมดในไฟล์อื่น
    Object.assign(root, mod);
  }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  function getFinalHp(actor) {
    const base = actor.baseHp ?? actor.hp ?? 0;

    const flatBuff = (actor.statusEffects || [])
      .filter(e => e.type === 'HpBuffFlat')
      .reduce((sum, e) => sum + e.value, 0);

    const percentBuff = (actor.statusEffects || [])
      .filter(e => e.type === 'HpBuffPercent')
      .reduce((sum, e) => sum + e.value, 0);

    return Math.floor((base + flatBuff) * (1 + percentBuff));
  }

  function getFinalAtk(actor) {
    const base = actor.baseAtk ?? actor.atk ?? 0;

    const flatBuff = (actor.statusEffects || [])
      .filter(e => e.type === 'AttackBuffFlat')
      .reduce((sum, e) => sum + e.value, 0);

    const percentBuff = (actor.statusEffects || [])
      .filter(e => e.type === 'AttackBuffPercent')
      .reduce((sum, e) => sum + e.value, 0);

    return Math.floor((base + flatBuff) * (1 + percentBuff));
  }

  function getFinalDef(actor) {
    const base = actor.baseDef ?? actor.defBase ?? actor.def ?? 0;

    const defBuffs = (actor.statusEffects || [])
      .filter(e => e.type === 'DefenseBuff')
      .map(e => e.value);
    const bestBuff = defBuffs.length > 0 ? Math.max(...defBuffs) : 0;

    const defDebuffs = (actor.statusEffects || [])
      .filter(e => e.type === 'DefenseDown')
      .map(e => e.value);
    const worstDebuff = defDebuffs.length > 0 ? Math.max(...defDebuffs) : 0;

    const finalDef = base + bestBuff + (actor.tempDef || 0) - worstDebuff;
    // PvP rounds 13–22 remove one tenth per round without changing the card.
    return Math.max(0, actor.fatigue ? Math.floor(finalDef * (10 - actor.fatigue) / 10) : finalDef);
  }

  function getFinalSkillBoost(actor) {
    const boosts = (actor.statusEffects || [])
      .filter(e => e.type === 'SkillBoost')
      .map(e => e.value);

    return boosts.length > 0 ? Math.max(...boosts) : 0;
  }

  function getFinalSpeed(actor) {
    let base = actor.spd || 0;

    const speedBuffs = (actor.statusEffects || [])
      .filter(e => e.type === 'SpeedBuff')
      .map(e => e.value);

    const bestBuff = speedBuffs.length > 0 ? Math.max(...speedBuffs) : 0;

    return base + bestBuff;
  }

  function findFirstAlive(list) {
    return list.find(u => u.hp > 0) || null;
  }

  function isHealer(user) {
    const healerSkills = [
      'Heal L1', 'Heal L2', 'Heal L3',
      'AOE Heal L1', 'AOE Heal L2', 'AOE Heal L3',
    ];
    return healerSkills.includes(user.baseSkill || user.skill);
  }

  function chooseTarget(user, enemies) {
    const alive = enemies.filter(e => e.hp > 0);
    if (alive.length === 0) return null;
    switch (user.class) {
      case 'Assassin':
        return alive.reduce((low, e) => (e.maxHp < low.maxHp ? e : low));
      case 'Mage':
        return alive.reduce((high, e) => (e.def < high.def ? e : high));
      default:
        return alive[0];
    }
  }

  // คำนวณ hp/atk/def จริงของการ์ด (base + อุปกรณ์ที่ใส่ ทั้งแบบ flat และ % )
  // ใช้ทั้งฝั่ง client (โชว์สเตตัสในหน้าเด็ค/หน้าอุปกรณ์) และฝั่ง server (สร้างทีมจริง
  // ก่อนรันการต่อสู้ใน battle/team-builder.js) — ต้องได้ค่าตรงกันเป๊ะเสมอ
  // ไม่งั้นตัวเลขที่โชว์ในหน้าเด็คจะไม่ตรงกับสเตตัสจริงที่ใช้สู้
  // Applied at combat/display time so upgraded cards retain their original growth.
  // Multipliers in [HP, ATK, DEF] order, grouped by rarity.
  const tuning = new Map([
    // Common
    ['นักดาบฝึกหัด', [1.1, 1.2, 1]],
    ['นักธนูฝึกหัด', [1, 0.85, 1]],
    ['นักรบฝึกหัด', [1, 1.12, 1]],
    ['นักเวทย์ฝึกหัด', [1.06, 1.23, 1]],
    ['โจรเริ่มต้น', [1.08, 1.25, 1]],
    // Rare
    ['นักธนูเฉียบคม', [1, 0.89, 1]],
    ['นักเวทย์น้ำแข็ง', [1, 1.09, 1]],
    ['นักเวทย์ไฟ', [1, 1.1, 1]],
    ['ศิษย์นักบวร', [1.14, 1.4, 1.1]],
    ['อัศวิน', [1.04, 1.06, 1]],
    ['โจรป่า', [1.04, 1.14, 1.1]],
    // Epic
    ['Duit', [1.1, 1.43, 1.1]],
    ['จอมเวทย์น้ำแข็ง', [1, 1.24, 1]],
    ['จอมเวทย์ไฟ', [1, 1.24, 1]],
    ['ช่างทำค้อนทอง', [1.08, 1.35, 1.1]],
    ['นักธนูทอง', [1, 0.93, 1]],
    ['นักบวร', [1.1, 1.3, 1.1]],
    ['นักอัญเชิญ', [1.13, 1.26, 1.13]],
    ['ผู้ชำระ', [1.12, 1.38, 1.15]],
    ['มือระเบิด', [1, 0.85, 1]],
    ['รองเผ่าไวกิ้ง', [0.93, 0.91, 1]],
    ['อัศวินปราณ', [0.93, 1, 0.87]],
    ['แม่ทัพธนู', [1, 0.92, 1]],
    ['แม่ทัพอัศวิน', [0.96, 1, 0.89]],
    ['แม่มด', [1.12, 1.38, 1.15]],
    ['แม่มดเวลา', [1.12, 1.38, 1.15]],
    ['แวมไพร์100ปี', [1.04, 1.14, 1.2]],
    // Legendary
    ['Angle', [1.12, 1.46, 1.1]],
    ['Bandit', [1, 0.75, 1]],
    ['นักดาบคู่', [0.93, 0.9, 0.87]],
    ['นักบวชศักสิทธิ์', [1.12, 1.3, 1.1]],
    ['นักลอบสังหาร', [1.08, 1.21, 1.1]],
    ['นักวางระเบิด', [1, 0.86, 1]],
    ['นักวางเพลิง', [1.1, 1.18, 1.09]],
    ['นักเวทย์ขาว', [1.13, 1.35, 1.1]],
    ['นินจา', [0.75, 0.77, 0.82]],
    ['ผู้ฝึกเวลา', [1.07, 1.28, 1.09]],
    ['ผู้ใช้ค้อนสายรุ้ง', [1.08, 1.3, 1.08]],
    ['พ่อมดเวลา', [1.13, 1.35, 1.1]],
    ['ศาสตร์อัญเชิญ', [1.13, 1.26, 1.13]],
    ['หัวหน้าเผ่าไวกิ้ง', [0.96, 0.92, 0.91]],
    ['แวมไพร์1000ปี', [1.08, 1.24, 1.13]],
    // Mythical
    ['Phoenix', [1.08, 1.2, 1.08]],
    ['นักฆ่าเงา', [1, 0.93, 1]],
    // Cosmic
    ['Void Dragon', [1, 0.94, 1]],
    ['ราชันแห่งกาลเวลา', [1.05, 1.12, 1.05]],
  ]);
  function gearStat(base, total, pct) {
    const excess = Math.max(0, total - base * 1.35);
    return Math.floor((total - excess * 0.88) * (1 + pct / 100));
  }
  function getRenderStats(card) {
    const baseHp = card.baseHp ?? card.hp ?? 0;
    const baseAtk = card.baseAtk ?? card.atk ?? 0;
    const baseDef = card.baseDef ?? card.def ?? 0;

    const factors = card.rarity && !card.isEnemy && tuning.get(card.name);
    // Stars 6–8 cost duplicates. In particular star 8 does not gain a level.
    const stars = 1 + 0.08 * Math.max(0, Math.min(8, card.stars || 1) - 5);
    const start = (value, i) => Math.round(value * (factors?.[i] || 1) * stars);
    const hpStart = start(baseHp, 0), atkStart = start(baseAtk, 1), defStart = start(baseDef, 2);
    let hp = hpStart, atk = atkStart, def = defStart;
    let hpPct = 0, atkPct = 0, defPct = 0;

    (card.equips || []).forEach(eq => {
      const mode = eq.mode || 'flat'; // fallback ถ้า item เก่าไม่มี mode
      if (mode === 'percent') {
        if (eq.stat === 'hp') hpPct += eq.bonus;
        if (eq.stat === 'atk') atkPct += eq.bonus;
        if (eq.stat === 'def') defPct += eq.bonus;
      } else {
        if (eq.stat === 'hp') hp += eq.bonus;
        if (eq.stat === 'atk') atk += eq.bonus;
        if (eq.stat === 'def') def += eq.bonus;
      }
    });

    hp = gearStat(hpStart, hp, hpPct);
    atk = gearStat(atkStart, atk, atkPct);
    def = gearStat(defStart, def, defPct);
    return { hp, atk, def };
  }

  return {
    getFinalHp,
    getFinalAtk,
    getFinalDef,
    getFinalSkillBoost,
    getFinalSpeed,
    findFirstAlive,
    isHealer,
    chooseTarget,
    getRenderStats,
  };
});
