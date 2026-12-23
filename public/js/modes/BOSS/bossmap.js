// File: public/js/modes/BOSS/bossmap.js
const BOSSES = {
  slime: {
    name: "Slime King",
    hp:4236,
    atk: 44,
    def: 17,
    class: "BigBoss",
    skill: "AOE Attack Boss",   // <span class=gicon-check></span> บอสสกิลพิษ
    stages: [
      { dmg: 6,  reward: { money:[3,6],  items:{ shardGray:[1,2] } } },
      { dmg: 21,  reward: { money:[6,13], items:{ shardGray:[1,2] } } },
      { dmg: 64, reward: { money:[13,26], items:{ shardGray:[1,2] } } },
      { dmg: 106, reward: { money:[26,52], items:{ shardGray:[1,2] } } },
      { dmg: 212, reward: { money:[52,77], items:{ shardGray:[2,4] } } },
      { dmg: 275, reward: { money:[77,97], items:{ shardGray:[2,4] } } },
      { dmg: 318, reward: { money:[97,116], items:{ shardGray:[1,4],shardBlue:[1,1] } } },
       { dmg: 424, reward: { money:[116,142], items:{ shardGray:[1,4],shardBlue:[1,1] } } },
       { dmg: 508, reward: { money:[142,155], items:{ shardGray:[1,4],shardBlue:[1,2] } } },
       { dmg: 826, reward: { money:[155,181], items:{ shardGray:[1,4],shardBlue:[1,3] } } },
       { dmg: 932, reward: { money:[181,206], items:{ shardGray:[1,4],shardBlue:[1,4] } } },
       { dmg: 1038, reward: { money:[206,245], items:{ shardGray:[1,4],shardBlue:[1,5] } } },
       { dmg: 1177, reward: { money:[245,271], items:{ shardGray:[1,4],shardBlue:[2,3] } } },
       { dmg: 1271, reward: { money:[271,290], items:{ shardGray:[1,4],shardBlue:[2,4] } } },
       { dmg: 1483, reward: { money:[245,271], items:{ shardGray:[1,4],shardBlue:[2,4] ,shardPurple:[1,1]} } },
       { dmg: 1694, reward: { money:[245,271], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[1,2]} } },
       { dmg: 1906, reward: { money:[271,310], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[1,3]} } },
       { dmg: 2118, reward: { money:[310,335], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[1,3]} } },
       { dmg: 2542, reward: { money:[335,374], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[2,4]} } },
       { dmg: 2753, reward: { money:[245,271], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[1,4]
       ,shardGold:[1,1]} } },
       { dmg: 2965, reward: { money:[271,310], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[1,4]
       ,shardGold:[1,2]} } },
       { dmg: 3177, reward: { money:[310,387], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[1,4]
       ,shardGold:[1,3]} } },
       { dmg: 3389, reward: { money:[387,516], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[1,4]
       ,shardGold:[1,4]} } },
       { dmg: 3601, reward: { money:[516,645], items:{ shardGray:[1,4],shardBlue:[1,4] ,shardPurple:[1,4]
       ,shardGold:[2,4]} } },
       { dmg: 4236, reward: { money:[645,1290], items:{ shardGray:[1,5],shardBlue:[1,5] ,shardPurple:[1,5]
       ,shardGold:[1,5]} } },
       
       
    ]
  },
  dragon: {
    name: "Dragon",
    hp:8575,
    atk: 74,
    def: 28,
    class: "PhantomBoss", // เกล็ดมังกรโบราณ — หลบการโจมตี/สกิลแบบสุ่ม และเปิด Shadow Shield เมื่อ HP ต่ำกว่า 30%
    skill: "เพลิงมังกร",
    stages: [
      { dmg: 17,  reward: { money:[1,2],  items:{ shardBlue:[1,2] } } },
      { dmg: 26, reward: { money:[1,2], items:{ shardBlue:[1,3],  } } },
     { dmg: 69, reward: { money:[1,3], items:{ shardBlue:[1,4],  } } },
     { dmg: 137, reward: { money:[3,4], items:{ shardBlue:[2,4],  } } },
     { dmg: 223, reward: { money:[4,7], items:{ shardBlue:[1,4],shardPurple:[1,2],  } } },
     { dmg: 309, reward: { money:[7,15], items:{ shardBlue:[1,4],shardPurple:[1,3],  } } },
     { dmg: 394, reward: { money:[15,22], items:{ shardBlue:[1,4],shardPurple:[1,3],  } } },
     { dmg: 515, reward: { money:[22,34], items:{ shardBlue:[1,4],shardPurple:[1,4],  } } },
     { dmg: 600, reward: { money:[34,44], items:{ shardBlue:[1,4],shardPurple:[2,4],  } } },
     { dmg: 686, reward: { money:[44,59], items:{ shardBlue:[1,4],shardPurple:[1,4],shardGold:[1,2],  } } },
     { dmg: 953, reward: { money:[59,74], items:{ shardBlue:[1,4],shardPurple:[1,4],shardGold:[1,3],  } } },
     { dmg: 1201, reward: { money:[74,118], items:{ shardBlue:[1,4],shardPurple:[1,4],shardGold:[1,4],  } } },
     { dmg: 1715, reward: { money:[118,162], items:{ shardBlue:[1,4],shardPurple:[1,4],shardGold:[2,4],  } } },
      { dmg: 2401, reward: { money:[162,221], items:{ shardBlue:[2,5],shardPurple:[2,5],shardGold:[2,5],  } } },
      { dmg: 3087, reward: { money:[221,294], items:{ shardBlue:[2,6],shardPurple:[2,6],shardGold:[2,6],  } } },
      { dmg: 3773, reward: { money:[294,735], items:{ shardBlue:[3,6],shardPurple:[3,6],shardGold:[3,6],  } } },
      { dmg: 4288, reward: { money:[735,1470], items:{ shardBlue:[3,6],shardPurple:[3,6],shardGold:[3,6], shardRed:[1,2] } } },
       { dmg: 5145, reward: { money:[1470,2058], items:{ shardBlue:[3,6],shardPurple:[3,6],shardGold:[3,6], shardRed:[1,3] } } },
       { dmg: 6002, reward: { money:[2058,2646], items:{ shardBlue:[3,6],shardPurple:[3,6],shardGold:[3,6], shardRed:[1,4] } } },
       { dmg: 6860, reward: { money:[2646,3234], items:{ shardBlue:[3,6],shardPurple:[3,6],shardGold:[3,6], shardRed:[2,4] } } },
       { dmg: 7717, reward: { money:[3234,3675], items:{ shardBlue:[3,6],shardPurple:[3,6],shardGold:[3,6], shardRed:[2,5] } } },
       { dmg: 8575, reward: { money:[3675,4410], items:{ shardBlue:[3,6],shardPurple:[3,6],shardGold:[3,6], shardRed:[2,6] } } },
     
    ]
  },
  golem: {
    name: "Ancient Golem",
    hp: 21120,
    atk: 156,
    def: 59,
    class: "MidBoss", // หินโบราณปลุกร่างเล็กออกมาช่วยรบ (ซัมมอนลูกน้อง 1 ตัว)
    skill: "Stun L2",   // <span class=gicon-check></span> บอสสกิลสตัน
    stages: [
      { dmg: 47,    reward: { money:[7,11],       items:{ shardGray:[2,4] } } },
      { dmg: 141,    reward: { money:[11,20],      items:{ shardGray:[2,4], shardBlue:[1,1] } } },
      { dmg: 352,   reward: { money:[20,33],      items:{ shardBlue:[1,3] } } },
      { dmg: 704,   reward: { money:[33,54],      items:{ shardBlue:[1,4] } } },
      { dmg: 1291,   reward: { money:[54,87],      items:{ shardBlue:[2,4], shardPurple:[1,1] } } },
      { dmg: 2112,   reward: { money:[87,141],     items:{ shardBlue:[2,4], shardPurple:[1,2] } } },
      { dmg: 3051,  reward: { money:[141,217],    items:{ shardPurple:[1,3] } } },
      { dmg: 4224,  reward: { money:[217,325],    items:{ shardPurple:[2,4] } } },
      { dmg: 5632,  reward: { money:[325,488],    items:{ shardPurple:[2,4], shardGold:[1,1] } } },
      { dmg: 7275,  reward: { money:[488,705],    items:{ shardPurple:[1,4], shardGold:[1,2] } } },
      { dmg: 9152,  reward: { money:[705,976],    items:{ shardGold:[1,3] } } },
      { dmg: 11029,  reward: { money:[976,1409],   items:{ shardGold:[2,4] } } },
      { dmg: 12907,  reward: { money:[1409,1951],  items:{ shardGold:[2,4], shardRed:[1,1] } } },
      { dmg: 14784,  reward: { money:[1951,2710],  items:{ shardGold:[1,4], shardRed:[1,2] } } },
      { dmg: 16427,  reward: { money:[2710,3794],  items:{ shardGold:[1,4], shardRed:[1,3] } } },
      { dmg: 17835,  reward: { money:[3794,5420],  items:{ shardGold:[1,4], shardRed:[2,3] } } },
      { dmg: 19008,  reward: { money:[5420,7588],  items:{ shardGold:[1,4], shardRed:[2,4] } } },
      { dmg: 19947,  reward: { money:[7588,10840], items:{ shardGold:[1,4], shardRed:[3,5] } } },
      { dmg: 20651,  reward: { money:[10840,16260],items:{ shardGold:[2,5], shardRed:[3,6] } } },
      { dmg: 21120,  reward: { money:[16260,21680],items:{ shardGold:[3,6], shardRed:[4,7] } } },
    ]
  },
  เทพเจ้า: {
    name: "เทพเจ้า",
    hp: 77295,
    atk: 445,
    def: 168,
    class: "UltraBoss", // บอสสุดท้าย — อัญเชิญ MiniBoss ลูกน้องมาช่วย และมีโอกาสสังหารทันทีเมื่อโดนสกิลผู้เล่น (แต่ก็เสี่ยงกลับผู้เล่นได้เหมือนกัน)
    skill: "AOE Stun L2",   // <span class=gicon-check></span> สตันทั้งทีมผู้เล่นพร้อมกัน สมกับเป็นบอสระดับเทพ
    stages: [
      { dmg: 155,    reward: { money:[36,73],      items:{ shardGray:[2,4], shardBlue:[1,1] } } },
      { dmg: 412,    reward: { money:[73,127],      items:{ shardBlue:[1,3] } } },
      { dmg: 1031,   reward: { money:[127,218],      items:{ shardBlue:[1,4] } } },
      { dmg: 2061,   reward: { money:[218,363],     items:{ shardBlue:[2,4], shardPurple:[1,1] } } },
      { dmg: 3865,   reward: { money:[363,654],    items:{ shardPurple:[1,3] } } },
      { dmg: 6184,  reward: { money:[654,1089],    items:{ shardPurple:[2,4] } } },
      { dmg: 9275,  reward: { money:[1089,1815],    items:{ shardPurple:[2,4], shardGold:[1,2] } } },
      { dmg: 13398,  reward: { money:[1815,2905],    items:{ shardGold:[1,3] } } },
      { dmg: 18551,  reward: { money:[2905,4720],   items:{ shardGold:[2,4] } } },
      { dmg: 24734,  reward: { money:[4720,7262],  items:{ shardGold:[2,4], shardRed:[1,1] } } },
      { dmg: 31949,  reward: { money:[7262,10893],  items:{ shardGold:[1,4], shardRed:[1,2] } } },
      { dmg: 40193,  reward: { money:[10893,16339],  items:{ shardRed:[2,3] } } },
      { dmg: 48438,  reward: { money:[16339,23600],  items:{ shardRed:[2,4] } } },
      { dmg: 55652, reward: { money:[23600,32678],  items:{ shardRed:[3,5] } } },
      { dmg: 61836, reward: { money:[32678,47201], items:{ shardRed:[3,6], shardSky:[1,1] } } },
      { dmg: 66989, reward: { money:[47201,65355],items:{ shardRed:[4,6], shardSky:[1,2] } } },
      { dmg: 71111, reward: { money:[65355,90771],items:{ shardRed:[4,7], shardSky:[1,3] } } },
      { dmg: 74203, reward: { money:[90771,127079],items:{ shardRed:[5,7], shardSky:[2,3] } } },
      { dmg: 76264, reward: { money:[127079,163388],items:{ shardRed:[5,8], shardSky:[2,4] } } },
      { dmg: 77295, reward: { money:[163388,217850],items:{ shardRed:[6,8], shardSky:[3,5] } } },
    ]
  }
};

// ============================================================
// โหลดได้ทั้ง client (<script>, กลายเป็น global ตามเดิม) และ server
// (require('.../public/js/modes/BOSS/bossmap')) — server ต้องการแค่
// dmg/reward ต่อบอส (ไม่สนใจ hp/atk/def/skill ที่ใช้แสดงผลอย่างเดียว)
// จึงดึงเฉพาะ .stages ออกมาเป็น BOSS_REWARD_TIERS ให้ตรงรูปแบบเดิม
// ที่ game-data/economy-data.js เคยประกาศเองแบบก็อปมา
// ============================================================
// Each win pays roughly the budget below. Use incremental damage so a new
// run that stops after the first few hits never pays a full clear bonus.
const bossBudget = { slime: 1200, dragon: 4200, golem: 15000, 'เทพเจ้า': 120000 };
for (const [id, boss] of Object.entries(BOSSES)) {
  let previous = 0;
  for (const tier of boss.stages) {
    const cost = bossBudget[id] * (tier.dmg - previous) / boss.hp;
    tier.reward.money = [Math.max(1, Math.round(cost * 0.9)), Math.max(1, Math.round(cost * 1.1))];
    previous = tier.dmg;
  }
}
if (typeof module !== "undefined" && module.exports) {
  const BOSS_REWARD_TIERS = {};
  for (const key of Object.keys(BOSSES)) {
    // client shape is { dmg, reward: { money, items } } — flatten to
    // { dmg, money, items } to match what routes/economy.js expects
    // (tier.money / tier.items directly, no nested .reward).
    BOSS_REWARD_TIERS[key] = BOSSES[key].stages.map(s => ({
      dmg: s.dmg, money: s.reward.money, items: s.reward.items,
    }));
  }
  module.exports = { BOSSES, BOSS_REWARD_TIERS };
}