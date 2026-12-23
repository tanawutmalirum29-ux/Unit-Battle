// File: public/js/data/equip-gacha-pools.js
// =========================
// EQUIP_GACHA_POOLS — pure data ล้วนๆ (8 ตู้: 4 ระดับราคา x 2 สาย —
// อาวุธ&เกราะ / เครื่องประดับ), แยกออกมาจาก equip-gacha.js เพื่อให้ require()
// จากฝั่งเซิฟได้ตรงๆ โดยไม่เสี่ยงรันโค้ด UI/DOM (renderEquipGachaBoxes,
// showEquipRates, gachaEquipPull ฯลฯ ที่เหลืออยู่ใน equip-gacha.js ยังรัน
// document.addEventListener(...) ที่ top level อยู่ — require() ตรงๆ ไม่ได้)
//
// ⚠️ นี่คือที่เดียวที่เก็บรายการ/rate/cost ของตู้กาชาอุปกรณ์ ทั้ง client
// (equip-gacha.js โหลดไฟล์นี้ก่อนผ่าน <script>) และเซิฟ (economy-data.js
// require() ไฟล์นี้ตรงๆ) ใช้ตัวเดียวกัน แก้ที่นี่ที่เดียวพอ
// =========================
const EQUIP_GACHA_POOLS = {

  // ===== ระดับ 1: มือใหม่ =====
  EQUIP_POOL_1: {
    cost: 75,
    featuredCard: {
      name: "Dragon Slayer",
      type: "Weapon",
      stat: "atk",
      base: 300,
      mode: "flat",
      rarity: "Legendary",
      bannerName: "มือใหม่ • อาวุธ & เกราะ",
      icon: "<span class=gicon-battle></span>"
    },
    pool: [
      // ── Weapons ──
      // Flat ATK
      { name: "Bronze Sword",    type: "Weapon",    stat: "atk", base: 20,  mode: "flat",    rarity: "Common",    rate: 8.00 },
      { name: "Iron Sword",      type: "Weapon",    stat: "atk", base: 50,  mode: "flat",    rarity: "Common",    rate: 6.00 },
      { name: "Steel Sword",     type: "Weapon",    stat: "atk", base: 80,  mode: "flat",    rarity: "Rare",      rate: 4.00 },
      { name: "Flaming Dagger",  type: "Weapon",    stat: "atk", base: 120, mode: "flat",    rarity: "Rare",      rate: 3.00 },
      { name: "Shadow Katana",   type: "Weapon",    stat: "atk", base: 150, mode: "flat",    rarity: "Rare",      rate: 2.50 },
      { name: "Titan Axe",       type: "Weapon",    stat: "atk", base: 200, mode: "flat",    rarity: "Epic",      rate: 1.50 },
      { name: "Obsidian Blade",  type: "Weapon",    stat: "atk", base: 250, mode: "flat",    rarity: "Epic",      rate: 1.00 },
      { name: "Dragon Slayer",   type: "Weapon",    stat: "atk", base: 300, mode: "flat",    rarity: "Legendary", rate: 0.40 },
      { name: "Celestial Sword", type: "Weapon",    stat: "atk", base: 350, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Apocalypse Axe",  type: "Weapon",    stat: "atk", base: 400, mode: "flat",    rarity: "Legendary", rate: 0.10 },
      // Percent ATK
      { name: "Mystic Blade",    type: "Weapon",    stat: "atk", base: 5,   mode: "percent", rarity: "Rare",      rate: 2.00 },
      { name: "Thunder Axe",     type: "Weapon",    stat: "atk", base: 5,   mode: "percent", rarity: "Rare",      rate: 2.00 },
      { name: "Crystal Staff",   type: "Weapon",    stat: "atk", base: 6,   mode: "percent", rarity: "Rare",      rate: 1.80 },
      { name: "Dragon Fang",     type: "Weapon",    stat: "atk", base: 7,   mode: "percent", rarity: "Epic",      rate: 1.20 },
      { name: "Phoenix Blade",   type: "Weapon",    stat: "atk", base: 8,   mode: "percent", rarity: "Epic",      rate: 1.00 },
      { name: "Infinity Edge",   type: "Weapon",    stat: "atk", base: 19,  mode: "percent", rarity: "Legendary", rate: 0.10 },
      // ── Armor ──
      // Flat DEF
      { name: "Wooden Shield",   type: "Armor",     stat: "def", base: 20,  mode: "flat",    rarity: "Common",    rate: 8.00 },
      { name: "Iron Shield",     type: "Armor",     stat: "def", base: 50,  mode: "flat",    rarity: "Common",    rate: 6.00 },
      { name: "Steel Armor",     type: "Armor",     stat: "def", base: 80,  mode: "flat",    rarity: "Rare",      rate: 4.00 },
      { name: "Dragon Armor",    type: "Armor",     stat: "def", base: 120, mode: "flat",    rarity: "Rare",      rate: 3.00 },
      { name: "Titan Plate",     type: "Armor",     stat: "def", base: 150, mode: "flat",    rarity: "Rare",      rate: 2.50 },
      { name: "Obsidian Mail",   type: "Armor",     stat: "def", base: 200, mode: "flat",    rarity: "Epic",      rate: 1.50 },
      { name: "Celestial Plate", type: "Armor",     stat: "def", base: 250, mode: "flat",    rarity: "Epic",      rate: 1.00 },
      { name: "Aegis Shield",    type: "Armor",     stat: "def", base: 300, mode: "flat",    rarity: "Legendary", rate: 0.40 },
      { name: "Divine Armor",    type: "Armor",     stat: "def", base: 350, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Apocalypse Plate",type: "Armor",     stat: "def", base: 400, mode: "flat",    rarity: "Legendary", rate: 0.10 },
      // Percent DEF
      { name: "Guardian Shield", type: "Armor",     stat: "def", base: 5,   mode: "percent", rarity: "Rare",      rate: 2.00 },
      { name: "Dragon Mail",     type: "Armor",     stat: "def", base: 7,   mode: "percent", rarity: "Epic",      rate: 1.20 },
      { name: "Infinity Aegis",  type: "Armor",     stat: "def", base: 19,  mode: "percent", rarity: "Legendary", rate: 0.10 },
    ]
  },

  EQUIP_POOL_2: {
    cost: 95,
    featuredCard: {
      name: "Divine Amulet",
      type: "Accessory",
      stat: "hp",
      base: 400,
      mode: "flat",
      rarity: "Legendary",
      bannerName: "มือใหม่ • เครื่องประดับ",
      icon: "<span class=gicon-sparkle></span>"
    },
    pool: [
      // ── Accessories ──
      // Flat HP
      { name: "Silver Ring",            type: "Accessory", stat: "hp", base: 20,  mode: "flat",    rarity: "Common",    rate: 8.00 },
      { name: "Ruby Necklace",          type: "Accessory", stat: "hp", base: 50,  mode: "flat",    rarity: "Common",    rate: 6.00 },
      { name: "Emerald Bracelet",       type: "Accessory", stat: "hp", base: 80,  mode: "flat",    rarity: "Rare",      rate: 4.00 },
      { name: "Sapphire Ring",          type: "Accessory", stat: "hp", base: 120, mode: "flat",    rarity: "Rare",      rate: 3.00 },
      { name: "Golden Amulet",          type: "Accessory", stat: "hp", base: 150, mode: "flat",    rarity: "Rare",      rate: 2.50 },
      { name: "Diamond Bracelet",       type: "Accessory", stat: "hp", base: 200, mode: "flat",    rarity: "Epic",      rate: 1.50 },
      { name: "Titan Ring",             type: "Accessory", stat: "hp", base: 250, mode: "flat",    rarity: "Epic",      rate: 1.00 },
      { name: "Celestial Necklace",     type: "Accessory", stat: "hp", base: 300, mode: "flat",    rarity: "Legendary", rate: 0.40 },
      { name: "Apocalypse Ring",        type: "Accessory", stat: "hp", base: 350, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Divine Amulet",          type: "Accessory", stat: "hp", base: 400, mode: "flat",    rarity: "Legendary", rate: 0.10 },
      // Percent HP
      { name: "Amethyst Pendant",       type: "Accessory", stat: "hp", base: 5,   mode: "percent", rarity: "Rare",      rate: 2.00 },
      { name: "Topaz Ring",             type: "Accessory", stat: "hp", base: 6,   mode: "percent", rarity: "Rare",      rate: 1.80 },
      { name: "Celestial Locket",       type: "Accessory", stat: "hp", base: 7,   mode: "percent", rarity: "Rare",      rate: 1.60 },
      { name: "Dragon Heart Amulet",    type: "Accessory", stat: "hp", base: 8,   mode: "percent", rarity: "Epic",      rate: 1.20 },
      { name: "Phoenix Ring",           type: "Accessory", stat: "hp", base: 9,   mode: "percent", rarity: "Epic",      rate: 1.00 },
      { name: "Titan Pendant",          type: "Accessory", stat: "hp", base: 10,  mode: "percent", rarity: "Epic",      rate: 0.80 },
      { name: "Oblivion Ring",          type: "Accessory", stat: "hp", base: 11,  mode: "percent", rarity: "Epic",      rate: 0.60 },
      { name: "Eternal Pendant",        type: "Accessory", stat: "hp", base: 12,  mode: "percent", rarity: "Legendary", rate: 0.40 },
      { name: "Shadow Ring",            type: "Accessory", stat: "hp", base: 13,  mode: "percent", rarity: "Legendary", rate: 0.30 },
      { name: "Divine Pendant",         type: "Accessory", stat: "hp", base: 14,  mode: "percent", rarity: "Legendary", rate: 0.20 },
      { name: "Starlight Charm",        type: "Accessory", stat: "hp", base: 15,  mode: "percent", rarity: "Legendary", rate: 0.15 },
      { name: "Infinity Relic",         type: "Accessory", stat: "hp", base: 19,  mode: "percent", rarity: "Legendary", rate: 0.05 },
      // Bonus: Weapon & Armor ติดมาบ้างในตู้นี้ด้วย
      { name: "Steel Sword",            type: "Weapon",    stat: "atk", base: 80,  mode: "flat",   rarity: "Rare",      rate: 2.00 },
      { name: "Steel Armor",            type: "Armor",     stat: "def", base: 80,  mode: "flat",   rarity: "Rare",      rate: 2.00 },
      { name: "Mystic Blade",           type: "Weapon",    stat: "atk", base: 5,   mode: "percent",rarity: "Rare",      rate: 1.00 },
      { name: "Guardian Shield",        type: "Armor",     stat: "def", base: 5,   mode: "percent",rarity: "Rare",      rate: 1.00 },
    ]
  },

  // ===== ระดับ 2: มือฝึกหัด (Rare พื้น -> Legendary) =====
  EQUIP_POOL_3: {
    cost: 600,
    featuredCard: {
      name: "Stormbreaker", type: "Weapon", stat: "atk", base: 22, mode: "flat", rarity: "Legendary",
      bannerName: "มือฝึกหัด • อาวุธ & เกราะ",
      icon: "<span class=gicon-sword></span>"
    },
    pool: [
      { name: "Adept Blade",         type: "Weapon", stat: "atk", base: 5,  mode: "flat",    rarity: "Rare",      rate: 8.00 },
      { name: "Hunter's Cutlass",    type: "Weapon", stat: "atk", base: 7,  mode: "flat",    rarity: "Rare",      rate: 6.00 },
      { name: "Runic Saber",         type: "Weapon", stat: "atk", base: 9,  mode: "flat",    rarity: "Epic",      rate: 4.00 },
      { name: "Warlord's Axe",       type: "Weapon", stat: "atk", base: 11, mode: "flat",    rarity: "Epic",      rate: 3.00 },
      { name: "Frost Fang",          type: "Weapon", stat: "atk", base: 13, mode: "flat",    rarity: "Epic",      rate: 2.00 },
      { name: "Meteor Cleaver",      type: "Weapon", stat: "atk", base: 18, mode: "flat",    rarity: "Legendary", rate: 0.80 },
      { name: "Stormbreaker",        type: "Weapon", stat: "atk", base: 22, mode: "flat",    rarity: "Legendary", rate: 0.50 },
      { name: "Solar Flare Blade",   type: "Weapon", stat: "atk", base: 26, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Adept's Focus",       type: "Weapon", stat: "atk", base: 6.6,   mode: "percent",  rarity: "Rare",      rate: 2.50 },
      { name: "Keen Edge",           type: "Weapon", stat: "atk", base: 7.4,   mode: "percent",  rarity: "Rare",      rate: 2.00 },
      { name: "Runic Empowerment",   type: "Weapon", stat: "atk", base: 10.2,  mode: "percent",  rarity: "Epic",      rate: 1.20 },
      { name: "Warlord's Fury",      type: "Weapon", stat: "atk", base: 11.8,  mode: "percent",  rarity: "Epic",      rate: 0.80 },
      { name: "Meteor Core",         type: "Weapon", stat: "atk", base: 16,  mode: "percent",  rarity: "Legendary", rate: 0.15 },
      { name: "Adept Plate",         type: "Armor",  stat: "def", base: 2,  mode: "flat",    rarity: "Rare",      rate: 8.00 },
      { name: "Hunter's Guard",      type: "Armor",  stat: "def", base: 3,  mode: "flat",    rarity: "Rare",      rate: 6.00 },
      { name: "Runic Bulwark",       type: "Armor",  stat: "def", base: 4,  mode: "flat",    rarity: "Epic",      rate: 4.00 },
      { name: "Warlord's Aegis",     type: "Armor",  stat: "def", base: 5, mode: "flat",    rarity: "Epic",      rate: 3.00 },
      { name: "Frost Barrier",       type: "Armor",  stat: "def", base: 6, mode: "flat",    rarity: "Epic",      rate: 2.00 },
      { name: "Meteor Wall",         type: "Armor",  stat: "def", base: 7, mode: "flat",    rarity: "Legendary", rate: 0.80 },
      { name: "Storm Fortress",      type: "Armor",  stat: "def", base: 8, mode: "flat",    rarity: "Legendary", rate: 0.50 },
      { name: "Solar Ward",          type: "Armor",  stat: "def", base: 10, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Adept's Vigor",       type: "Armor",  stat: "def", base: 6.6,   mode: "percent",  rarity: "Rare",      rate: 2.50 },
      { name: "Iron Will",           type: "Armor",  stat: "def", base: 7.4,   mode: "percent",  rarity: "Rare",      rate: 2.00 },
      { name: "Runic Sanctuary",     type: "Armor",  stat: "def", base: 10.2,  mode: "percent",  rarity: "Epic",      rate: 1.20 },
      { name: "Warlord's Bastion",   type: "Armor",  stat: "def", base: 11.8,  mode: "percent",  rarity: "Epic",      rate: 0.80 },
      { name: "Meteor Bulwark",      type: "Armor",  stat: "def", base: 16,  mode: "percent",  rarity: "Legendary", rate: 0.15 },
    ]
  },
  EQUIP_POOL_4: {
    cost: 800,
    featuredCard: {
      name: "Solar Crest", type: "Accessory", stat: "hp", base: 127, mode: "flat", rarity: "Legendary",
      bannerName: "มือฝึกหัด • เครื่องประดับ",
      icon: "<span class=gicon-gem></span>"
    },
    pool: [
      { name: "Adept Ring",          type: "Accessory", stat: "hp", base: 27,  mode: "flat",    rarity: "Rare",      rate: 8.00 },
      { name: "Hunter's Charm",      type: "Accessory", stat: "hp", base: 35,  mode: "flat",    rarity: "Rare",      rate: 6.00 },
      { name: "Runic Amulet",        type: "Accessory", stat: "hp", base: 47,  mode: "flat",    rarity: "Epic",      rate: 4.00 },
      { name: "Warlord's Emblem",    type: "Accessory", stat: "hp", base: 57, mode: "flat",    rarity: "Epic",      rate: 3.00 },
      { name: "Frost Talisman",      type: "Accessory", stat: "hp", base: 68, mode: "flat",    rarity: "Epic",      rate: 2.00 },
      { name: "Meteor Pendant",      type: "Accessory", stat: "hp", base: 88, mode: "flat",    rarity: "Legendary", rate: 0.80 },
      { name: "Storm Relic",         type: "Accessory", stat: "hp", base: 107, mode: "flat",    rarity: "Legendary", rate: 0.50 },
      { name: "Solar Crest",         type: "Accessory", stat: "hp", base: 127, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Adept's Blessing",    type: "Accessory", stat: "hp", base: 6.6,   mode: "percent",  rarity: "Rare",      rate: 2.50 },
      { name: "Lucky Charm",         type: "Accessory", stat: "hp", base: 7.4,   mode: "percent",  rarity: "Rare",      rate: 2.20 },
      { name: "Runic Vitality",      type: "Accessory", stat: "hp", base: 9.4,  mode: "percent",  rarity: "Epic",      rate: 1.40 },
      { name: "Warlord's Resolve",   type: "Accessory", stat: "hp", base: 11,  mode: "percent",  rarity: "Epic",      rate: 1.00 },
      { name: "Frost Heart",         type: "Accessory", stat: "hp", base: 12.6,  mode: "percent",  rarity: "Epic",      rate: 0.70 },
      { name: "Meteor Spirit",       type: "Accessory", stat: "hp", base: 14.1,  mode: "percent",  rarity: "Legendary", rate: 0.30 },
      { name: "Storm Soul",          type: "Accessory", stat: "hp", base: 16,  mode: "percent",  rarity: "Legendary", rate: 0.20 },
      { name: "Solar Aura",          type: "Accessory", stat: "hp", base: 17.9,  mode: "percent",  rarity: "Legendary", rate: 0.12 },
      { name: "Runic Saber",         type: "Weapon",    stat: "atk", base: 11, mode: "flat",    rarity: "Epic",      rate: 1.00 },
      { name: "Runic Bulwark",       type: "Armor",     stat: "def", base: 5, mode: "flat",    rarity: "Epic",      rate: 1.00 },
    ]
  },

  // ===== ระดับ 3: มือฉกาจ (Epic พื้น -> Legendary แรง) =====
  EQUIP_POOL_5: {
    cost: 5200,
    featuredCard: {
      name: "Ragnarok Blade", type: "Weapon", stat: "atk", base: 72, mode: "flat", rarity: "Legendary",
      bannerName: "มือฉกาจ • อาวุธ & เกราะ",
      icon: "<span class=gicon-dragon></span>"
    },
    pool: [
      { name: "Master's Greatsword", type: "Weapon", stat: "atk", base: 23,  mode: "flat",    rarity: "Epic",      rate: 8.00 },
      { name: "Void Reaver",         type: "Weapon", stat: "atk", base: 27,  mode: "flat",    rarity: "Epic",      rate: 5.00 },
      { name: "Abyssal Fang",        type: "Weapon", stat: "atk", base: 38,  mode: "flat",    rarity: "Legendary", rate: 1.50 },
      { name: "Chaos Edge",          type: "Weapon", stat: "atk", base: 48, mode: "flat",    rarity: "Legendary", rate: 1.00 },
      { name: "Eclipse Blade",       type: "Weapon", stat: "atk", base: 58, mode: "flat",    rarity: "Legendary", rate: 0.60 },
      { name: "Ragnarok Blade",      type: "Weapon", stat: "atk", base: 72, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Master's Precision",  type: "Weapon", stat: "atk", base: 11.2,   mode: "percent",  rarity: "Epic",      rate: 3.00 },
      { name: "Void Surge",          type: "Weapon", stat: "atk", base: 12.8,   mode: "percent",  rarity: "Epic",      rate: 2.00 },
      { name: "Abyssal Might",       type: "Weapon", stat: "atk", base: 17.1,   mode: "percent",  rarity: "Legendary", rate: 0.50 },
      { name: "Chaos Fury",          type: "Weapon", stat: "atk", base: 20,   mode: "percent",  rarity: "Legendary", rate: 0.30 },
      { name: "Eclipse Power",       type: "Weapon", stat: "atk", base: 22.9,   mode: "percent",  rarity: "Legendary", rate: 0.15 },
      { name: "Master's Bulwark",    type: "Armor",  stat: "def", base: 10,  mode: "flat",    rarity: "Epic",      rate: 8.00 },
      { name: "Void Guard",          type: "Armor",  stat: "def", base: 12,  mode: "flat",    rarity: "Epic",      rate: 5.00 },
      { name: "Abyssal Plate",       type: "Armor",  stat: "def", base: 16,  mode: "flat",    rarity: "Legendary", rate: 1.50 },
      { name: "Chaos Aegis",         type: "Armor",  stat: "def", base: 19, mode: "flat",    rarity: "Legendary", rate: 1.00 },
      { name: "Eclipse Barrier",     type: "Armor",  stat: "def", base: 23, mode: "flat",    rarity: "Legendary", rate: 0.60 },
      { name: "Ragnarok Wall",       type: "Armor",  stat: "def", base: 29, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Master's Resilience", type: "Armor",  stat: "def", base: 11.2,   mode: "percent",  rarity: "Epic",      rate: 3.00 },
      { name: "Void Shell",          type: "Armor",  stat: "def", base: 12.8,   mode: "percent",  rarity: "Epic",      rate: 2.00 },
      { name: "Abyssal Fortitude",   type: "Armor",  stat: "def", base: 17.1,   mode: "percent",  rarity: "Legendary", rate: 0.50 },
      { name: "Chaos Bastion",       type: "Armor",  stat: "def", base: 20,   mode: "percent",  rarity: "Legendary", rate: 0.30 },
      { name: "Eclipse Ward",        type: "Armor",  stat: "def", base: 22.9,   mode: "percent",  rarity: "Legendary", rate: 0.15 },
    ]
  },
  EQUIP_POOL_6: {
    cost: 6900,
    featuredCard: {
      name: "Ragnarok Core", type: "Accessory", stat: "hp", base: 363, mode: "flat", rarity: "Legendary",
      bannerName: "มือฉกาจ • เครื่องประดับ",
      icon: "<span class=gicon-crown></span>"
    },
    pool: [
      { name: "Master's Signet",     type: "Accessory", stat: "hp", base: 118,  mode: "flat",    rarity: "Epic",      rate: 8.00 },
      { name: "Void Locket",         type: "Accessory", stat: "hp", base: 141,  mode: "flat",    rarity: "Epic",      rate: 5.00 },
      { name: "Abyssal Idol",        type: "Accessory", stat: "hp", base: 193,  mode: "flat",    rarity: "Legendary", rate: 1.50 },
      { name: "Chaos Relic",         type: "Accessory", stat: "hp", base: 242, mode: "flat",    rarity: "Legendary", rate: 1.00 },
      { name: "Eclipse Charm",       type: "Accessory", stat: "hp", base: 290, mode: "flat",    rarity: "Legendary", rate: 0.60 },
      { name: "Ragnarok Core",       type: "Accessory", stat: "hp", base: 363, mode: "flat",    rarity: "Legendary", rate: 0.25 },
      { name: "Master's Vitality",   type: "Accessory", stat: "hp", base: 11.2,   mode: "percent",  rarity: "Epic",      rate: 3.00 },
      { name: "Void Essence",        type: "Accessory", stat: "hp", base: 12.8,   mode: "percent",  rarity: "Epic",      rate: 2.00 },
      { name: "Abyssal Spirit",      type: "Accessory", stat: "hp", base: 16,   mode: "percent",  rarity: "Legendary", rate: 0.50 },
      { name: "Chaos Soul",          type: "Accessory", stat: "hp", base: 18.7,   mode: "percent",  rarity: "Legendary", rate: 0.30 },
      { name: "Eclipse Heart",       type: "Accessory", stat: "hp", base: 21.3,   mode: "percent",  rarity: "Legendary", rate: 0.20 },
      { name: "Ragnarok Aura",       type: "Accessory", stat: "hp", base: 24,   mode: "percent",  rarity: "Legendary", rate: 0.10 },
      { name: "Master's Greatsword", type: "Weapon",    stat: "atk", base: 25, mode: "flat",    rarity: "Epic",      rate: 1.50 },
      { name: "Master's Bulwark",    type: "Armor",     stat: "def", base: 11, mode: "flat",    rarity: "Epic",      rate: 1.50 },
    ]
  },

  // ===== ระดับ 4: มิธิก/คอสมิค (Legendary พื้นชิ้นเล็กๆ -> Mythical -> Cosmic หายากสุด) =====
  EQUIP_POOL_7: {
    cost: 52000,
    featuredCard: {
      name: "Cosmic Ender", type: "Weapon", stat: "atk", base: 526, mode: "flat", rarity: "Cosmic",
      bannerName: "มิธิก/คอสมิค • อาวุธ & เกราะ",
      icon: "<span class=gicon-infinity></span>"
    },
    pool: [
      { name: "Ancient Legend Blade", type: "Weapon", stat: "atk", base: 78,  mode: "flat",    rarity: "Legendary", rate: 5.000 },
      { name: "Mythic Ravager",       type: "Weapon", stat: "atk", base: 222,  mode: "flat",    rarity: "Mythical",  rate: 0.800 },
      { name: "Divine Executioner",   type: "Weapon", stat: "atk", base: 285,  mode: "flat",    rarity: "Mythical",  rate: 0.500 },
      { name: "Worldbreaker",         type: "Weapon", stat: "atk", base: 380,  mode: "flat",    rarity: "Mythical",  rate: 0.250 },
      { name: "Cosmic Ender",         type: "Weapon", stat: "atk", base: 526, mode: "flat",    rarity: "Cosmic",    rate: 0.015 },
      { name: "Astral Oblivion",      type: "Weapon", stat: "atk", base: 789, mode: "flat",    rarity: "Cosmic",    rate: 0.005 },
      { name: "Mythic Ascendance",    type: "Weapon", stat: "atk", base: 27.3,    mode: "percent",  rarity: "Mythical",  rate: 0.300 },
      { name: "Divine Wrath",         type: "Weapon", stat: "atk", base: 32.7,    mode: "percent",  rarity: "Mythical",  rate: 0.150 },
      { name: "Cosmic Singularity",   type: "Weapon", stat: "atk", base: 42.7,    mode: "percent",  rarity: "Cosmic",    rate: 0.010 },
      { name: "Astral Infinity",      type: "Weapon", stat: "atk", base: 53.3,   mode: "percent",  rarity: "Cosmic",    rate: 0.004 },
      { name: "Ancient Legend Plate", type: "Armor",  stat: "def", base: 30,  mode: "flat",    rarity: "Legendary", rate: 5.000 },
      { name: "Mythic Warden",        type: "Armor",  stat: "def", base: 79,  mode: "flat",    rarity: "Mythical",  rate: 0.800 },
      { name: "Divine Bastion",       type: "Armor",  stat: "def", base: 102,  mode: "flat",    rarity: "Mythical",  rate: 0.500 },
      { name: "Worldbreaker Aegis",   type: "Armor",  stat: "def", base: 136,  mode: "flat",    rarity: "Mythical",  rate: 0.250 },
      { name: "Cosmic Bulwark",       type: "Armor",  stat: "def", base: 189, mode: "flat",    rarity: "Cosmic",    rate: 0.015 },
      { name: "Astral Sanctum",       type: "Armor",  stat: "def", base: 283, mode: "flat",    rarity: "Cosmic",    rate: 0.005 },
      { name: "Mythic Resolve",       type: "Armor",  stat: "def", base: 27.3,    mode: "percent",  rarity: "Mythical",  rate: 0.300 },
      { name: "Divine Fortitude",     type: "Armor",  stat: "def", base: 32.7,    mode: "percent",  rarity: "Mythical",  rate: 0.150 },
      { name: "Cosmic Eternity",      type: "Armor",  stat: "def", base: 42.7,    mode: "percent",  rarity: "Cosmic",    rate: 0.010 },
      { name: "Astral Absolute",      type: "Armor",  stat: "def", base: 53.3,   mode: "percent",  rarity: "Cosmic",    rate: 0.004 },
    ]
  },
  EQUIP_POOL_8: {
    cost: 69000,
    featuredCard: {
      name: "Cosmic Nexus", type: "Accessory", stat: "hp", base: 2345, mode: "flat", rarity: "Cosmic",
      bannerName: "มิธิก/คอสมิค • เครื่องประดับ",
      icon: "<span class=gicon-moon></span>"
    },
    pool: [
      { name: "Ancient Legend Crest",     type: "Accessory", stat: "hp", base: 393,  mode: "flat",    rarity: "Legendary", rate: 5.000 },
      { name: "Mythic Soulstone",         type: "Accessory", stat: "hp", base: 1058,  mode: "flat",    rarity: "Mythical",  rate: 0.800 },
      { name: "Divine Reliquary",         type: "Accessory", stat: "hp", base: 1360,  mode: "flat",    rarity: "Mythical",  rate: 0.500 },
      { name: "Worldbreaker Core",        type: "Accessory", stat: "hp", base: 1813,  mode: "flat",    rarity: "Mythical",  rate: 0.250 },
      { name: "Cosmic Nexus",             type: "Accessory", stat: "hp", base: 2345, mode: "flat",    rarity: "Cosmic",    rate: 0.015 },
      { name: "Astral Genesis",           type: "Accessory", stat: "hp", base: 3517, mode: "flat",    rarity: "Cosmic",    rate: 0.005 },
      { name: "Mythic Transcendence",     type: "Accessory", stat: "hp", base: 25,    mode: "percent",  rarity: "Mythical",  rate: 0.300 },
      { name: "Divine Blessing",          type: "Accessory", stat: "hp", base: 30,    mode: "percent",  rarity: "Mythical",  rate: 0.200 },
      { name: "Worldbreaker Vitality",    type: "Accessory", stat: "hp", base: 35,    mode: "percent",  rarity: "Mythical",  rate: 0.100 },
      { name: "Cosmic Eternity Heart",    type: "Accessory", stat: "hp", base: 43.2,    mode: "percent",  rarity: "Cosmic",    rate: 0.012 },
      { name: "Astral Omniscience",       type: "Accessory", stat: "hp", base: 52.8,   mode: "percent",  rarity: "Cosmic",    rate: 0.004 },
      { name: "Mythic Ravager",           type: "Weapon",    stat: "atk", base: 296, mode: "flat",    rarity: "Mythical",  rate: 0.400 },
      { name: "Mythic Warden",            type: "Armor",     stat: "def", base: 106, mode: "flat",    rarity: "Mythical",  rate: 0.400 },
    ]
  }

};

// ============================================================
// โหลดได้ทั้ง client (<script>, กลายเป็น global ตามเดิม) และ server
// (require('.../public/js/data/equip-gacha-pools'))
// ============================================================
// Reduce high-tier weight on beginner banners. The rate screen uses these same weights.
for (const key of ['EQUIP_POOL_1', 'EQUIP_POOL_2']) {
  for (const item of EQUIP_GACHA_POOLS[key].pool) {
    if (item.rarity === 'Epic') item.rate *= 0.35;
    if (item.rarity === 'Legendary') item.rate *= 0.1;
  }
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { EQUIP_GACHA_POOLS };
}
