// File: server/public/js/data/upgrade.js
function goBack(){
  if (document.referrer) {
    // ถ้ามี referrer  กลับไปหน้านั้น
    window.location.href = document.referrer;
  } else {
    // ถ้าไม่มี (เช่นเปิดตรงๆ)  กลับไปหน้า game.html เป็นค่า default
    window.location.href = "game.html";
  }
}

// === CONFIG ===
// BASE_COST_BY_RARITY, SUCCESS_RATE_TABLE, DUPLICATE_COST_BY_RARITY, MAX_LEVEL,
// calcUpgradeCost()/calcSuccessRate()/rarityStep()/applyLevelGrowth() ย้ายไปอยู่
// ที่เดียวกันแล้วที่ public/js/data/upgrade-formulas.js (เซิฟ require() ไฟล์นั้น
// ตรงๆ ด้วย ดู game-data/economy-data.js) — ต้องโหลด upgrade-formulas.js ก่อน
// ไฟล์นี้เสมอ (ดู upgrade.html) แก้สูตร/ราคาที่ไฟล์นั้นที่เดียวพอ

let money = loadMoney();
let deck = JSON.parse(localStorage.getItem("deck") || "[]");

// เดาบทบาทครั้งแรกจากสเกลฐานของกาชา (ไม่ต้องโชว์)
function ensureRole(c){
  if (c.class) return c.class;
  const h = (c.hp  || 0) / 300; // สเกลคร่าว ๆ จากฐานในกาชา
  const a = (c.atk || 0) / 40;
  const d = (c.def || 0) / 20;
  c.class = (a>=h && a>=d) ? "Striker" : (d>=h && d>=a) ? "Tank" : "Balanced";
  return c.class;
}

// rarityStep()/applyLevelGrowth() มาจาก upgrade-formulas.js แล้ว (โหลดก่อนไฟล์นี้)
// ==== แก้ applyClassUpgrade ให้เรียกอันนี้แทน ====
function applyClassUpgrade(c) {
  applyLevelGrowth(c); 
}
// เวอร์ชันจำลองสำหรับพรีวิว
function simulateLevelGrowth(clone, nextLevel){
  const tmp = JSON.parse(JSON.stringify(clone));
  tmp.level = (typeof nextLevel === "number") ? nextLevel : tmp.level;
  applyLevelGrowth(tmp);
  return { hp: tmp.hp, atk: tmp.atk, def: tmp.def };
}
// === NEW: ฟังก์ชันแยกการ sort ===
function sortDeck() {
  const rarityOrder = { "Common": 1, "Rare": 2, "Epic": 3, "Legendary": 4, "Mythical": 5, "Cosmic": 6 };
  deck.sort((a, b) => {
    if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0); 
    if ((b.level || 0) !== (a.level || 0)) return (b.level || 0) - (a.level || 0);
    const ra = rarityOrder[a.rarity] || 0;
    const rb = rarityOrder[b.rarity] || 0;
    return rb - ra;
  });
}


function renderDeck() {
  //  อ่านจาก localStorage สดทุกครั้ง แทนที่จะพึ่ง `deck` ตัวแปรค้าง — สำคัญตอนนี้
  // เพราะ applyServerDeck() (deck.js) เขียน localStorage แล้วเรียก renderDeck() ต่อ
  deck = JSON.parse(localStorage.getItem("deck") || "[]");

  const div = document.getElementById("deck-wrapper");
  div.innerHTML = "";

  if (deck.length === 0) {
    div.innerHTML = "<div>ยังไม่มีการ์ดในเด็ค (ไปสุ่ม Gacha ก่อน)</div>";
    return;
  }

  deck.forEach((card, idx) => {
    if (!card.level) card.level = 1;
    if (!card.stars) card.stars = 1;

    const rarity = card.rarity || "Common";
    const isMaxed = card.maxed === true;

    //  การแสดงเลเวล
    let lvDisplay = "";
    if (isMaxed) {
      lvDisplay = "MAX";
    } else if (card.level >= MAX_LEVEL) {
      if (card.stars < 5) {
        lvDisplay = "MAX";
      } else if (card.stars < 8) {
        lvDisplay = "MAX ";
      } else {
        lvDisplay = "MAX";   // <span class=gicon-star></span>8 Lv.10 <span class=gicon-arrow-right></span> MAX
        card.maxed = true;
      }
    } else {
      lvDisplay = `Lv.${card.level}`;
    }

    function getStarsDisplay(stars, isMaxed) {
      // ดาว 1-5 = ไอคอนดาว 5 แฉกปกติต่อกัน, ดาว 6-8 = rank-badge พิเศษ (ดู .rank-badge
      // ใน icons.css): 6★=ดาวใหญ่+ปีก, 7★=2ดาว+ปีก, 8★=3ดาว+ปีก(ขวาทับกลาง) — sync กับ
      // getStarsDisplay ใน core/render.js ห้ามแก้ไฟล์นี้เพียงไฟล์เดียว
      let out;
      if (stars <= 5) {
        out = "<span class=gicon-star></span>".repeat(stars);
      } else {
        const tier = Math.min(stars, 8);
        const starCount = tier - 5;
        out = `<span class="rank-badge rank-badge-${tier}">`
          + `<span class=rb-wing-l></span>`
          + "<span class=rb-star></span>".repeat(starCount)
          + `<span class=rb-wing-r></span>`
          + `</span>`;
      }
      return isMaxed ? `<span class="glow-stars">${out}</span>` : out;
    }
    const starsDisplay = getStarsDisplay(card.stars, isMaxed);
    const def = card.def !== undefined ? card.def : "?";

    //  บล็อกเทียบค่าก่อน/หลังต่อสเตท (HP/ATK/DEF) — แทนที่บรรทัด "HP:x|ATK:y|DEF:z"
    // เดิม + บรรทัด "→ next" แยกกันคนละบรรทัด ให้รวมเป็นแถวเดียวต่อสเตทแทน อ่านง่ายกว่า
    // เดิมมาก โดยเฉพาะเทียบเป็นคู่ๆ (ก่อน → หลัง) แทนการมองสองบรรทัดคนละที่
    function statCompareBlock(nextStats) {
      const rows = [
        ["HP", card.hp, nextStats.hp],
        ["ATK", card.atk, nextStats.atk],
        ["DEF", def, nextStats.def],
      ];
      return `<div class="stat-compare">${rows.map(([label, cur, next]) => {
        const changed = next !== undefined && next !== null && String(next) !== String(cur);
        return `
          <div class="stat-compare-row">
            <span class="stat-compare-label">${label}</span>
            <span class="stat-compare-cur">${cur}</span>
            <span class="stat-compare-arrow"><span class=gicon-arrow-right></span></span>
            <span class="stat-compare-next${changed ? " changed" : ""}">${next}</span>
          </div>`;
      }).join("")}</div>`;
    }

    let extraHTML = "";
    if (!isMaxed) {
      if (card.stars >= 8 && card.level >= MAX_LEVEL) {
        //  8 Lv.10  MAX ทันที ไม่ต้องอัปต่อ
        extraHTML = `<div class="meta" style="color:#ffd700;font-weight:bold;">MAX LEVEL</div>`;
        card.maxed = true;
      } else if (card.level >= MAX_LEVEL && card.stars >= 5 && card.stars < 8) {
        // 5–7 ที่ Lv.10  ใช้การ์ดซ้ำขึ้นดาว
        const sim = simulateNextUpgrade(card);
        const rarity = card.rarity || "Common";
const rarityFactor = DUPLICATE_COST_BY_RARITY[rarity] || 1;
const need = (card.stars - 4) * rarityFactor;
        const have = deck.filter((cc, j) => cc.name === card.name && j !== idx && !cc.locked).length;
        const cantStarUp = have < need;
        extraHTML = `
          <div class="meta"><span class=gicon-star></span> ต้องใช้การ์ด: ${have}/${need}</div>
          <div class="meta">${sim.note}</div>
          ${statCompareBlock(sim.next)}
          <div class="progress-bar"><div id="progress-${idx}" class="progress-fill" style="width:${Math.min(100,(have/need)*100)}%"></div></div>
          <button id="upgrade-btn-${idx}" onclick="upgradeCard(${idx})" ${cantStarUp ? "disabled title=\"การ์ดซ้ำไม่พอ\"" : ""}><span class=gicon-arrow-up></span> ขึ้นดาว</button>
        `;
      } else {
        // การอัปเกรดปกติ — cost/successRate มาจาก upgrade-formulas.js (ที่เดียว
        // กับที่เซิฟใช้จริง) ตัวเลขตรงนี้ใช้แค่โชว์ preview ใน UI เท่านั้น
        const cost = calcUpgradeCost(card);
        const successRate = calcSuccessRate(card);

        const sim = simulateNextUpgrade(card);
        const maxNote = sim.willMax ? ` <span style="color:#80e27e;font-weight:bold;"><span class=gicon-arrow-right></span> จะเป็น MAX</span>` : "";

        //  เพิ่มส่วนการันตีด้วยชาร์ด (SHARD_KEY_BY_RARITY/SHARDS_NEEDED จาก upgrade-formulas.js)
        const rarity = card.rarity || "Common";
        const shardKey = SHARD_KEY_BY_RARITY[rarity];
        const bag = loadBag();
        const needShards = SHARDS_NEEDED;
        const haveShards = bag[shardKey] || 0;

        const cantAffordMoney = money < cost;
        // Guarantee now also costs money (same amount as the normal roll),
        // on top of the shards — it buys a guaranteed success, not a discount.
        const cantAffordGuarantee = money < cost || haveShards < needShards;
        const shardIcon = typeof itemIconHTML === "function" ? itemIconHTML(shardKey) : "";

        extraHTML = `
          <div class="meta"><span class=gicon-coin></span> Cost: ${cost} | <span class=gicon-target></span> Success: ${successRate}%</div>
          ${statCompareBlock(sim.next)}
          ${maxNote}
          <div class="progress-bar"><div id="progress-${idx}" class="progress-fill"></div></div>
          <button id="upgrade-btn-${idx}" onclick="upgradeCard(${idx})" ${cantAffordMoney ? "disabled title=\"เงินไม่พอ\"" : ""}><span class=gicon-arrow-up></span> อัพเกรด</button>
          <button onclick="guaranteeUpgrade(${idx})" ${cantAffordGuarantee ? `disabled title="${haveShards < needShards ? "ชาร์ดไม่พอ" : "เงินไม่พอ"}"` : ""}>${shardIcon}การันตี (${haveShards}/${needShards}) — <span class=gicon-coin></span>${cost}</button>
        `;
      }
    } else {
      // กรณีการ์ด maxed ไปแล้ว
      extraHTML = `<div class="meta" style="color:#ffd700;font-weight:bold;">MAX LEVEL</div>`;
    }

    if (card.borrowed) {
      extraHTML = `<div class="meta" style="color:#7dd3fc;font-weight:bold;"><span class=gicon-handshake></span> ยืมจาก ${card.lenderName || "เพื่อน"} — ใช้ต่อสู้ได้ แต่อัพเกรด/ขายไม่ได้</div>`;
    }

    //  ตอนนี้แสดง current stats ผ่าน statCompareBlock() ในตัว extraHTML ไปแล้วเมื่อการ์ด
    // ยังอัปเกรดต่อได้ (มี "ก่อน → หลัง" ให้เทียบ) เหลือแค่การ์ด MAX/ยืมมาที่ไม่มี compare
    // block เลยที่ยังต้องโชว์สเตทปัจจุบันแบบเรียบๆ บรรทัดเดียวแทน กันไม่ให้ซ้ำกันสองที่
    const showFlatStats = isMaxed || card.borrowed;

    const el = document.createElement("div");
    el.className = "card-box rarity-" + rarity;
    el.innerHTML = `
      <div class="title">${card.name} ${starsDisplay} ${lvDisplay}</div>
      <div class="meta">Rarity: ${rarity}</div>
      ${showFlatStats ? `<div class="meta">HP: ${card.hp} | ATK: ${card.atk} | DEF:${def}</div>` : ""}
      <div class="meta">Skill: ${card.skill || "None"}</div>
      ${extraHTML}
    `;
    div.appendChild(el);
  });
}

//  อัปเกรดการ์ด (เสียเงิน + สุ่มสำเร็จ) — เดิมทั้งหมดนี้คำนวณและตัดสินผลฝั่ง
// client เอง (หักเงินเอง สุ่มเอง บวกสเตตัสเอง) ตอนนี้เซิฟเป็นคนหัก/สุ่ม/บวก
// สเตตัสทั้งหมด (ดู routes/economy.js POST /upgrade/paid และ /upgrade/duplicate)
// ตัวเลข cost/successRate ที่คำนวณในเครื่องยังใช้แค่ "โชว์ preview" ใน UI เท่านั้น
function setUpgradeButtonsDisabled(i, disabled) {
  const btn = document.getElementById("upgrade-btn-" + i);
  const gbtn = document.querySelector(`#deck-wrapper .card-box:nth-child(${i+1}) button[onclick="guaranteeUpgrade(${i})"]`);
  [btn, gbtn].forEach(b => {
    if (!b) return;
    b.disabled = disabled;
    b.style.opacity = disabled ? "0.5" : "1";
    b.style.cursor = disabled ? "not-allowed" : "pointer";
  });
}

async function upgradeCard(i) {
  let c = deck[i];
  if (!c.stars) c.stars = 1;
  if (c.maxed) return;

  if (!window.GameAPI || !GameAPI.isLoggedIn()) {
    alert("ต้องเข้าสู่ระบบ (username + PIN) ก่อนอัปเกรด");
    return;
  }

  setUpgradeButtonsDisabled(i, true);

  const lv = c.level;

  // 5–7 ที่เลเวล 10  ใช้การ์ดซ้ำขึ้นดาว (ฟรี ไม่เสียเงิน แต่ต้องมีการ์ดซ้ำพอ)
  if (lv >= MAX_LEVEL && c.stars >= 5 && c.stars < 8) {
    const rarity = c.rarity || "Common";
    const rarityFactor = DUPLICATE_COST_BY_RARITY[rarity] || 1;
    const need = (c.stars - 4) * rarityFactor;
    const sameCards = deck.filter((cc, j) => cc.name === c.name && j !== i && !cc.locked);
    const duplicateCardIds = sameCards.slice(0, need).map(cc => cc.id);

    if (sameCards.length < need) {
      alert(`ต้องใช้การ์ด ${c.name} อีก ${need} ใบ`);
      setUpgradeButtonsDisabled(i, false);
      return;
    }

    const result = await GameAPI.upgradeDuplicate(c.id, duplicateCardIds);
    if (!result || !result.ok) {
      alert("ขึ้นดาวไม่สำเร็จ: " + (result?.error || "unknown error"));
      setUpgradeButtonsDisabled(i, false);
      return;
    }
    applyServerDeck(result.deck);
    alert(`${result.card.name} ขึ้นเป็น ${result.card.stars} Lv.1 แล้ว!`);
    return;
  }

  // === กรณีปกติ (1–4 หรือ 5–7 ที่ยังไม่ MAX) — เสียเงิน + สุ่มสำเร็จบนเซิฟ ===
  const bar = document.getElementById("progress-" + i);
  if (bar) bar.style.width = "0%";

  const result = await GameAPI.upgradePaid(c.id);
  if (!result || !result.ok) {
    alert("อัปเกรดไม่สำเร็จ: " + (result?.error || "unknown error"));
    setUpgradeButtonsDisabled(i, false);
    return;
  }

  applyServerMoney(result.money);

  // แถบ progress แค่โชว์ผลลัพธ์จริงจากเซิฟ (สำเร็จ = เต็ม, ไม่สำเร็จ = ตามระยะห่างจาก roll)
  let percent;
  if (result.success) {
    percent = 100;
  } else {
    const distance = Math.abs(result.roll - result.successRate);
    const maxDistance = Math.max(result.successRate, 100 - result.successRate);
    const closeness = 1 - (distance / maxDistance);
    percent = Math.max(5, Math.round(closeness * 100));
  }
  if (bar) bar.style.width = percent + "%";

  setTimeout(() => {
    applyServerDeck(result.deck); // renderDeck() ไม่ sort <span class=gicon-arrow-right></span> อยู่ตำแหน่งเดิม
    setUpgradeButtonsDisabled(i, false);
  }, 1200);
}
function simulateNextUpgrade(card) {
  const clone = JSON.parse(JSON.stringify(card));
  const currHp = clone.hp || 0;
  const currAtk = clone.atk || 0;
  const currDef = clone.def || 0;

  // 5–7 MAX  ใช้การ์ดซ้ำขึ้นดาว
  if (clone.level >= MAX_LEVEL && clone.stars >= 5 && clone.stars < 8) {
    return { note: "", next: { hp: currHp, atk: currAtk, def: currDef }, willMax: false };
  }

  //  8 ที่ Lv.10  MAX ทันที
  if (clone.stars >= 8 && clone.level >= MAX_LEVEL) {
    return {
      note: "MAX แล้ว",
      next: { hp: currHp, atk: currAtk, def: currDef },
      willMax: true
    };
  }

  let nextLevel = (clone.level === "MAX") ? "MAX" : clone.level + 1;
  let willMax = false;

  if (typeof nextLevel === "number" && nextLevel > MAX_LEVEL) {
    if (clone.stars < 5) {
      clone.stars++;
      nextLevel = 1;
    } else if (clone.stars >= 8) {
      nextLevel = "MAX";
      willMax = true;
    } else {
      nextLevel = MAX_LEVEL;
    }
  }

  //  ใช้สูตรเดียวกับอัปจริง
  if (!clone.maxed && nextLevel !== "MAX") {
    clone.level = nextLevel;
    applyClassUpgrade(clone);
  }

  return { note: "อัปเกรดปกติ", next: { hp: clone.hp, atk: clone.atk, def: clone.def }, willMax };
}
//  อัปเกรดการันตีด้วยชาร์ด — เดิมหักชาร์ดและบวกสเตตัสฝั่ง client เอง (แถมยัง
// ไม่ตรงกับ endpoint /upgrade/guaranteed ที่มีอยู่แล้วบนเซิฟเลย) ตอนนี้เรียก
// เซิฟจริง เซิฟเป็นคนเช็คชาร์ด หัก และบวกสเตตัสให้
async function guaranteeUpgrade(i) {
  let c = deck[i];
  if (!c.stars) c.stars = 1;
  if (c.maxed) return;

  if (!window.GameAPI || !GameAPI.isLoggedIn()) {
    alert("ต้องเข้าสู่ระบบ (username + PIN) ก่อนอัปเกรด");
    return;
  }

  const shardKey = SHARD_KEY_BY_RARITY[c.rarity || "Common"];
  const bag = loadBag();
  const needShards = SHARDS_NEEDED;
  if ((bag[shardKey] || 0) < needShards) {
    alert(`ต้องใช้ ${needShards} ${shardKey} แต่มี ${bag[shardKey] || 0}`);
    return;
  }
  // Guarantee also costs money now (same as the normal roll-based cost).
  const cost = calcUpgradeCost(c);
  if (money < cost) {
    alert(`เงินไม่พอ ต้องใช้ ${cost}`);
    return;
  }

  setUpgradeButtonsDisabled(i, true);
  const bar = document.getElementById("progress-" + i);
  if (bar) bar.style.width = "0%";

  const result = await GameAPI.upgradeGuaranteed(c.id);
  if (!result || !result.ok) {
    alert("อัปเกรดไม่สำเร็จ: " + (result?.error || "unknown error"));
    setUpgradeButtonsDisabled(i, false);
    return;
  }

  applyServerBag(result.bag);
  if (typeof result.money === "number") applyServerMoney(result.money);
  if (bar) bar.style.width = "100%";

  setTimeout(() => {
    // deck ไม่ได้ส่งกลับมาจาก endpoint นี้ (มีแค่ card เดียว)  sync ทั้งก้อนจากเซิฟ
    syncDeckFromServer();
    setUpgradeButtonsDisabled(i, false);
  }, 1200);
}
// === โหลดครั้งแรก: sort ก่อนแสดง ===
updateMoneyUI();
sortDeck();
renderDeck();