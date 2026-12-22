// File: server/public/js/core/render.js
// getRenderStats ย้ายไปรวมไว้จุดเดียวที่ js/shared/battle-math.js แล้ว (ดูหมายเหตุ
// ใน js/data/equip.js) เรียก getRenderStats(...) ตรงนี้ได้เหมือนเดิม

//  โครงสร้างด่านตอนนี้คือ 5 "บิ๊กสเตจ" (chapter) บิ๊กสเตจละ 100 ด่านย่อย รวม 500 ด่าน
// (ดูหมายเหตุใน public/stages/n-stages.js) — STAGES เก็บ key เรียงต่อเนื่อง 1..500
// เลยตรงๆ ไม่ได้แยก namespace ต่อบิ๊กสเตจ ฟังก์ชันด้านล่างนี้เป็นตัวแปลง global stage
// number (1-500) <-> (บิ๊กสเตจ, ด่านย่อยในบิ๊กสเตจนั้น 1-100) ให้ UI ใช้ร่วมกัน
const BIG_STAGE_SIZE = 100;

function getTotalBigStages() {
  const totalStages = Object.keys(STAGES).length;
  return Math.max(1, Math.ceil(totalStages / BIG_STAGE_SIZE));
}

function bigStageOf(globalStage) {
  return Math.floor((globalStage - 1) / BIG_STAGE_SIZE) + 1;
}

//  แถบเลือก "บิ๊กสเตจ" — โผล่ปุ่มครบทุกบิ๊กสเตจเสมอ (ปลดล็อคแล้วกดได้/ยังไม่ปลดล็อคก็ยัง
// เห็นเป็นปุ่มล็อคไว้ ผู้เล่นจะได้รู้ว่ามีบทต่อไปรออยู่) บิ๊กสเตจ n จะปลดล็อคเมื่อผู้เล่น
// ปลดล็อคด่านแรกของบิ๊กสเตจนั้นแล้ว คือ unlockedStage > (n-1)*BIG_STAGE_SIZE
function renderBigStageTabs() {
  const tabsEl = document.getElementById("bigStageTabs");
  if (!tabsEl) return;

  const totalBig = getTotalBigStages();

  //  ค่าเริ่มต้น/clamp ของ selectedBigStage ทำตรงนี้จุดเดียว — ถ้ายังไม่เคยเลือกไว้
  // (null) หรือค่าที่เก็บไว้เกินช่วงที่มีจริง ให้ตกไปที่บิ๊กสเตจล่าสุดที่ไปถึง
  const reachedBig = Math.min(totalBig, bigStageOf(unlockedStage));
  if (!selectedBigStage || selectedBigStage < 1 || selectedBigStage > totalBig) {
    selectedBigStage = reachedBig;
  }
  localStorage.setItem("selectedBigStage", String(selectedBigStage));

  tabsEl.innerHTML = "";
  for (let b = 1; b <= totalBig; b++) {
    const unlocked = unlockedStage > (b - 1) * BIG_STAGE_SIZE;
    const btn = document.createElement("button");
    btn.className = "bigstage-btn" + (b === selectedBigStage ? " active" : "");
    btn.id = "btn-bigstage-" + b;
    btn.innerHTML = unlocked ? ("บิ๊กสเตจ " + b) : ("<span class=gicon-lock></span> บิ๊กสเตจ " + b);
    btn.disabled = !unlocked;
    btn.onclick = () => {
      selectedBigStage = b;
      localStorage.setItem("selectedBigStage", String(b));
      renderBigStageTabs();
      renderStageButtons();
    };
    tabsEl.appendChild(btn);
  }
}

function renderStageButtons() {
  const stageList = document.getElementById("stageList");
  if (!stageList) return; // <span class=gicon-dot-green></span> ถ้าไม่มี element ก็ไม่ต้องทำอะไร

  renderBigStageTabs(); // เผื่อยังไม่เคย clamp/เซ็ต selectedBigStage มาก่อน

  stageList.innerHTML = "";
  const totalStages = Object.keys(STAGES).length;

  //  โชว์เฉพาะด่านย่อยที่ "ปลดล็อคแล้ว" ของบิ๊กสเตจที่กำลังเลือกดูอยู่เท่านั้น (ปลดทีละ
  // ด่านตามปกติของเกม) ไม่ใช่โชว์ทั้ง 100 ปุ่มตั้งแต่แรกเข้าเกม — เพราะงั้นถ้าเพิ่งเริ่ม
  // (unlockedStage=1) ก็จะเห็นแค่ปุ่มเดียว ไม่ต้องเลื่อนหาไกลๆ เหมือนตอนโชว์ครบ 100 ปุ่ม
  const bigStart = (selectedBigStage - 1) * BIG_STAGE_SIZE + 1;
  const bigEnd = Math.min(selectedBigStage * BIG_STAGE_SIZE, totalStages, unlockedStage);

  for (let n = bigStart; n <= bigEnd; n++) {
    const localN = n - bigStart + 1; // เลขด่านย่อยภายในบิ๊กสเตจนี้ (1-100) ที่โชว์บนปุ่ม
    const btn = document.createElement("button");
    btn.textContent = "Stage " + localN;
    btn.id = "btn-stage-" + n;
    btn.className = "stage-btn" + (localN % 5 === 0 ? " milestone" : "") + (n === currentStage ? " stage-selected" : "");
    btn.onclick = () => setStage(n);
    btn.disabled = n > unlockedStage;

    stageList.appendChild(btn);
  }

  //  เลื่อนแถบเลือกสเตจไปโชว์ "ด่านล่าสุดที่ไปถึง" เสมอ ถ้าด่านล่าสุดนั้นอยู่ในบิ๊กสเตจ
  // ที่กำลังดูอยู่ ไม่งั้น (เช่นกำลังย้อนดูบิ๊กสเตจเก่า) ก็เลื่อนไปเริ่มต้นบิ๊กสเตจแทน
  const scrollTargetStage = (unlockedStage >= bigStart && unlockedStage <= bigEnd) ? unlockedStage : bigStart;
  const scrollBtn = document.getElementById("btn-stage-" + scrollTargetStage);
  if (scrollBtn) scrollBtn.scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" });
}

function deepClone(obj) { 
  return JSON.parse(JSON.stringify(obj)); 
}

function getStarsDisplay(stars, isMaxed) {
  // ดาว 1-5 = ไอคอนดาว 5 แฉกปกติ ต่อกัน (เหมือนเดิม)
  // ดาว 6-8 = badge พิเศษแยกรูปแบบ ไม่ใช่ดาว 1-5 ต่อท้ายด้วยดาวเพิ่ม (ยาวเกินไป)
  //   6★ = ดาวใหญ่ 1 ดวง + ปีก, 7★ = ดาว 2 ดวง + ปีก (ไม่ทับกัน),
  //   8★ = ดาว 3 ดวง + ปีก (ดวงขวาทับดวงกลาง) — ตรงตามรูปอ้างอิง, CSS อยู่ที่ icons.css (.rank-badge)
  let out;
  if (stars <= 5) {
    out = "<span class=gicon-star></span>".repeat(stars);
  } else {
    const tier = Math.min(stars, 8); // clamp กันพลาดถ้า stars>8 หลุดมา
    const starCount = tier - 5; // 6->1, 7->2, 8->3
    out = `<span class="rank-badge rank-badge-${tier}">`
      + `<span class=rb-wing-l></span>`
      + "<span class=rb-star></span>".repeat(starCount)
      + `<span class=rb-wing-r></span>`
      + `</span>`;
  }
  return isMaxed ? `<span class="glow-stars">${out}</span>` : out;
}

// หมายเหตุ: renderDeck()/sellCard()/sellAllUnlocked()/clearSelection() (แผงจัดเด็ค
// แบบเต็ม สำหรับเลือกทีม+ขายการ์ด) ย้ายไปอยู่ที่ js/core/deck-manage.js แล้ว เพราะ
// UI จัดเด็คถูกย้ายไปอยู่หน้า "จัดเด็ค" (pages/deck.html) หน้าเดียว ไม่ซ้ำอยู่ทุกหน้า
// ต่อสู้เหมือนเดิม — ไฟล์นี้ (render.js) เหลือไว้แค่ helper ที่หน้าต่อสู้ยังต้องใช้จริง
// (getRenderStats/deepClone/getStarsDisplay/renderStageButtons/playAnim/findFirstAlive)

// ทำให้การ์ดเล่น animation
function playAnim(cardEl, type) {
  if (!cardEl) return;
  cardEl.classList.add(type);
  setTimeout(() => cardEl.classList.remove(type), 300); // reset class
}

// findFirstAlive ย้ายไปรวมไว้จุดเดียวที่ js/shared/battle-math.js แล้ว (ดูหมายเหตุ
// ใน core/battle.js) เรียก findFirstAlive(...) ตรงนี้ได้เหมือนเดิม