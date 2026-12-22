// File: public/js/core/daily-fab.js
// js/core/daily-fab.js — ล็อกอินรายวัน + ภารกิจ (รายวัน/รายสัปดาห์/รายเดือน)
// ลูกบอลลอยตัว มุมขวาล่าง ซ้อนอยู่เหนือ mailFabBall เสมอ เหมือนที่ mail-fab.js
// ซ้อนอยู่เหนือ navFabBall
//
// ต้องโหลดหลัง js/core/api.js (ใช้ GameAPI) และ js/core/ui-popup.js (ใช้ uiAlert)
// โหลดก่อน/หลัง mail-fab.js / nav-fab.js ก็ได้ ไม่ผูกลำดับกัน — แค่ตำแหน่งลูกบอล
// อ้างอิงค่าคงที่ชุดเดียวกัน (BALL_SIZE/EDGE_MARGIN/GAP) เพื่อเรียงซ้อนกันพอดี
//
// v2 — เพิ่มแท็บ "รายสัปดาห์" / "รายเดือน" ต่อ GameAPI.weeklyStatus() /
// GameAPI.monthlyStatus() (มีอยู่แล้วใน api.js ตั้งแต่แรก แค่ยังไม่เคยมี UI
// เรียกใช้) ทั้งสองบอร์ดใช้ shape เดียวกับภารกิจรายวันเป๊ะ (missions[]/bonus)
// จึงใช้ renderQuestSection() ตัวเดียวกันเรนเดอร์ทั้ง 3 บอร์ด แค่เปลี่ยนสี
// ประจำหมวดกับฟังก์ชัน claim ที่เรียก — ดู routes/daily.js + game-data/
// cycle-quest-data.js ฝั่งเซิร์ฟเวอร์ประกอบ
(function () {
  "use strict";

  const BALL_SIZE = 56;
  const EDGE_MARGIN = 10;
  const GAP_ABOVE_NAV_BALL = 14;
  const BOTTOM_SAFE_FALLBACK = 28;
  const TAP_TIME_THRESHOLD = 500; // ms
  const POLL_INTERVAL_MS = 60000; // เช็คสถานะใหม่เป็นระยะระหว่างเปิดหน้าค้างไว้

  const BAG_LABELS = {
    memoryRare: "ความทรงจำ Rare", memoryEpic: "ความทรงจำ Epic",
    memoryLegendary: "ความทรงจำ Legendary", memoryMythical: "ความทรงจำ Mythical",
    memoryCosmic: "ความทรงจำ Cosmic", shardGray: "ชาร์ดเทา", shardBlue: "ชาร์ดน้ำเงิน",
    shardPurple: "ชาร์ดม่วง", shardGold: "ชาร์ดทอง", shardRed: "ชาร์ดแดง", shardSky: "ชาร์ดฟ้า",
  };

  // สำเนาฝั่ง client ของ LOGIN_REWARD_CYCLE (game-data/daily-data.js) — ใช้แค่
  // "แสดงผล" ของที่ได้ไปแล้วใต้กล่องที่เปิดแล้วในแถวสตรีค ไม่ได้ใช้คำนวณ/แจกของจริง
  // (ฝั่ง server ยังคง authoritative เหมือนเดิมทุกจุด) ถ้าปรับตัวเลขที่ server
  // ต้องแก้ชุดนี้ให้ตรงกันด้วยเพื่อไม่ให้ตัวเลขที่โชว์เพี้ยนจากของจริง
  const LOGIN_REWARD_CYCLE_DISPLAY = [
    { money: 500, bagKey: null, bagQty: 0 },
    { money: 800, bagKey: "shardGray", bagQty: 20 },
    { money: 1200, bagKey: "shardBlue", bagQty: 10 },
    { money: 1500, bagKey: "memoryRare", bagQty: 10 },
    { money: 2000, bagKey: "shardPurple", bagQty: 5 },
    { money: 2500, bagKey: "memoryEpic", bagQty: 5 },
    { money: 5000, bagKey: "shardGold", bagQty: 5 },
  ];

  // ไอคอนประจำ "ชนิด" ภารกิจ (m.type จาก daily-data.js / cycle-quest-data.js)
  // ใช้ร่วมกันทั้ง 3 บอร์ด เพราะ type เดียวกันแปลว่ากิจกรรมเดียวกันเป๊ะ
  const MISSION_TYPE_ICON = {
    win_battle: "gicon-sword",
    gacha_roll: "gicon-dice",
    shop_buy: "gicon-cart",
    pvp_attack: "gicon-target",
  };
  function missionTypeIcon(type) { return MISSION_TYPE_ICON[type] || "gicon-star"; }

  // สีประจำหมวด (login/daily/weekly/monthly) — ให้ผู้เล่นแยกบอร์ดออกจากกันด้วย
  // สายตาโดยไม่ต้องอ่านตัวหนังสือ: ทอง=ล็อกอิน, ฟ้าเขียว=รายวัน (ของเดิม),
  // ม่วง=รายสัปดาห์, ส้มอบอุ่น=รายเดือน (จับคู่กับรางวัลก้อนใหญ่ตอนจบเดือน)
  const SCOPE_META = {
    login:   { title: "ล็อกอินรายวัน",     tabLabel: "ล็อกอิน",   icon: "gicon-gift",     accent: "#f4b942", soft: "rgba(244,185,66,.14)" },
    daily:   { title: "ภารกิจรายวัน",      tabLabel: "รายวัน",    icon: "gicon-bolt",     accent: "#3ddad7", soft: "rgba(61,218,215,.14)" },
    weekly:  { title: "ภารกิจรายสัปดาห์",  tabLabel: "รายสัปดาห์", icon: "gicon-chart-up", accent: "#b98cf4", soft: "rgba(185,140,244,.14)" },
    monthly: { title: "ภารกิจรายเดือน",    tabLabel: "รายเดือน",  icon: "gicon-crown",    accent: "#ff8a65", soft: "rgba(255,138,101,.14)" },
  };
  const TAB_ORDER = ["login", "daily", "weekly", "monthly"];

  // เรียก GameAPI ตัวไหนตอน claim มิชชัน/โบนัส แยกตามหมวด (login ไม่มีในนี้
  // เพราะปุ่มล็อกอินเป็นเคสพิเศษ ใช้ dailyClaimLogin() ตรงๆ ใน claim)
  const CLAIM_MISSION_FN = { daily: "dailyClaimMission", weekly: "weeklyClaimMission", monthly: "monthlyClaimMission" };
  const CLAIM_BONUS_FN = { daily: "dailyClaimBonus", weekly: "weeklyClaimBonus", monthly: "monthlyClaimBonus" };

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function iconFor(key) {
    return typeof itemIconHTML === "function" ? itemIconHTML(key) : "";
  }

  // ย่อรางวัลเป็น HTML เดียว: " 500 · [icon]ชาร์ดเทา × 20"
  function rewardHTML(reward) {
    const parts = [];
    if (reward.money > 0) parts.push(`<span class="gicon-coin"></span> ${reward.money.toLocaleString()}`);
    if (reward.bagKey && reward.bagQty > 0) {
      parts.push(`${iconFor(reward.bagKey)}${BAG_LABELS[reward.bagKey] || reward.bagKey} × ${reward.bagQty}`);
    }
    return parts.join(" · ") || "-";
  }

  // เวอร์ชันย่อกว่าอีกที สำหรับใต้กล่องสตรีครายวัน (กว้างแค่ ~70px) — ไม่มีชื่อไอเทม
  // เต็ม แค่ไอคอน + จำนวน เช่น "500" หรือ "×20"
  function compactRewardHTML(reward) {
    const parts = [];
    if (reward.money > 0) parts.push(`<span class="gicon-coin"></span>${reward.money.toLocaleString()}`);
    if (reward.bagKey && reward.bagQty > 0) parts.push(`${iconFor(reward.bagKey)}×${reward.bagQty}`);
    return parts.join(" ");
  }

  // รวมฟังก์ชันนับถอยหลังของทั้ง 3 บอร์ดเป็นตัวเดียว: รายวันเหลือแค่ไม่กี่ชม.
  // เลยโชว์ ชม./นาที พอ ส่วนรายสัปดาห์/รายเดือนอาจเหลือเป็นวัน จึงโชว์ วัน+ชม.
  // แทนเมื่อเกิน 24 ชม. — สลับรูปแบบอัตโนมัติตามเวลาที่เหลือจริง ไม่ต้องส่ง flag เข้ามา
  function fmtCountdown(iso) {
    try {
      const ms = new Date(iso).getTime() - Date.now();
      if (ms <= 0) return "กำลังรีเซ็ต…";
      const totalMin = Math.floor(ms / 60000);
      const days = Math.floor(totalMin / 1440);
      const hours = Math.floor((totalMin % 1440) / 60);
      const mins = totalMin % 60;
      if (days > 0) return `รีเซ็ตใน ${days} วัน ${hours} ชม.`;
      return `รีเซ็ตใน ${hours} ชม. ${mins} นาที`;
    } catch { return ""; }
  }

  function injectStyles() {
    if (document.getElementById("dailyFabStyles")) return;
    const style = document.createElement("style");
    style.id = "dailyFabStyles";
    style.textContent = `
#dailyFabBall{
  position:fixed;
  right:${EDGE_MARGIN}px;
  bottom:${EDGE_MARGIN + BOTTOM_SAFE_FALLBACK + (BALL_SIZE + GAP_ABOVE_NAV_BALL) * 2}px;
  bottom:calc(${EDGE_MARGIN}px + max(env(safe-area-inset-bottom,0px), ${BOTTOM_SAFE_FALLBACK}px) + ${(BALL_SIZE + GAP_ABOVE_NAV_BALL) * 2}px);
  width:${BALL_SIZE}px; height:${BALL_SIZE}px;
  margin:0; padding:0;
  border-radius:50%;
  border:1px solid var(--border, rgba(255,255,255,.15));
  background:linear-gradient(135deg,#3a2f52,#1c1a30);
  color:#fff;
  font-size:22px;
  line-height:1;
  display:flex;
  align-items:center;
  justify-content:center;
  box-shadow:0 8px 20px rgba(0,0,0,.45),0 0 0 2px rgba(244,185,66,.15);
  cursor:pointer;
  z-index:9996;
  touch-action:manipulation;
  user-select:none;
  -webkit-user-select:none;
  visibility:hidden;
  opacity:0;
  transition:box-shadow .15s ease, opacity .2s ease, transform .15s ease;
}
#dailyFabBall.daily-fab-ready{ visibility:visible; opacity:1; }
#dailyFabBall:active{ filter:brightness(1.1); transform:scale(.94); }

#dailyFabDot{
  position:absolute;
  top:2px; right:2px;
  width:13px; height:13px;
  border-radius:50%;
  background:#f4b942;
  border:2px solid var(--bg-1,#090b15);
  display:none;
  box-shadow:0 0 0 1px rgba(244,185,66,.5);
}
#dailyFabDot.show{ display:block; animation:dailyFabPulse 1.8s ease-in-out infinite; }
@keyframes dailyFabPulse{
  0%,100%{ box-shadow:0 0 0 1px rgba(244,185,66,.5), 0 0 0 0 rgba(244,185,66,.55); }
  50%{ box-shadow:0 0 0 1px rgba(244,185,66,.5), 0 0 0 5px rgba(244,185,66,0); }
}

.daily-fab-overlay{
  display:none; position:fixed; inset:0; background:rgba(4,6,10,.72);
  align-items:center; justify-content:center; padding:16px; z-index:10041;
  color:var(--text,#eef1fa);
  backdrop-filter:blur(2px);
}
.daily-fab-overlay.open{ display:flex; }
.daily-fab-modal{
  width:100%; max-width:480px; height:min(630px, 100%);
  background:linear-gradient(180deg, var(--panel,#141a2c), var(--bg-2,#0f1420));
  border:1px solid var(--border, rgba(255,255,255,.08));
  border-radius:var(--radius,14px);
  box-shadow:var(--shadow,0 8px 24px rgba(0,0,0,.45));
  padding:0;
  animation:dailyFabModalIn .18s ease;
}
@keyframes dailyFabModalIn{ from{ opacity:0; transform:translateY(10px) scale(.98); } to{ opacity:1; transform:none; } }

.daily-fab-header{
  flex:none; display:flex; align-items:center; gap:10px;
  padding:14px 16px; border-bottom:1px solid var(--border);
  background:linear-gradient(180deg, var(--panel,#141a2c), var(--panel,#141a2c));
  z-index:2;
}
.daily-fab-header-icon{
  flex:0 0 auto; width:32px; height:32px; border-radius:10px;
  display:flex; align-items:center; justify-content:center;
  background:var(--h-soft, rgba(244,185,66,.14)); color:var(--h-accent,#f4b942);
  font-size:16px; transition:background .15s ease, color .15s ease;
}
.daily-fab-header strong{ flex:1; min-width:0; font-size:15px; color:var(--text,#eef1fa); }
.daily-fab-header button{ background:none; border:none; color:var(--muted); font-size:18px; cursor:pointer; line-height:1; padding:4px; flex:0 0 auto; }
.daily-fab-header button:hover{ color:var(--text); }

.daily-fab-tabs{ flex:none; display:flex; gap:4px; padding:10px 10px 0; }
.daily-fab-tab{
  flex:1; display:flex; flex-direction:column; align-items:center; gap:3px;
  text-align:center; padding:8px 4px 9px; border-radius:10px 10px 0 0;
  background:var(--panel-soft,rgba(255,255,255,.03)); border:1px solid var(--border);
  border-bottom:none; color:var(--muted); font-size:11px; font-weight:700; cursor:pointer;
  position:relative; transition:background .15s ease, color .15s ease, border-color .15s ease;
}
.daily-fab-tab [class^="gicon-"]{ font-size:15px; line-height:1; }
.daily-fab-tab.active{
  color:var(--t-accent,#f4b942); background:var(--t-soft, rgba(244,185,66,.1));
  border-color:var(--t-accent,#f4b942); box-shadow:inset 0 -2px 0 var(--t-accent,#f4b942);
}
.daily-fab-tab-dot{
  position:absolute; top:5px; right:9px; width:7px; height:7px; border-radius:50%;
  background:#ff5a5a; box-shadow:0 0 0 2px var(--panel,#141a2c); display:none;
}
.daily-fab-tab-dot.show{ display:block; }

.daily-fab-body{
  display:flex; flex-direction:column; flex:1; min-height:0;
  padding:0 16px 16px;
}
.daily-fab-body > *{ flex:none; }
.daily-fab-countdown{
  flex:none; display:flex; align-items:center; justify-content:center; gap:6px;
  text-align:center; font-size:11.5px; color:var(--muted); margin:12px 16px;
  padding:6px 10px; border-radius:99px; background:rgba(255,255,255,.03);
  border:1px solid var(--border);
}
#dailyFabProgress:not(:empty){
  border-left:1px solid var(--border); margin-left:5px; padding-left:11px;
  color:var(--text,#eef1fa); font-variant-numeric:tabular-nums;
}
#dailyFabProgress:empty{ display:none; }

/* ---- login tab ---- */
.daily-fab-streak-row{ position:relative; display:flex; gap:6px; overflow-x:auto; padding:12px 4px 6px; margin-bottom:14px; }
.daily-fab-streak-row::before{
  content:""; position:absolute; left:16px; right:16px; top:29px; height:2px;
  background:var(--border); z-index:0;
}
.daily-fab-streak-day{
  position:relative; z-index:1;
  flex:0 0 auto; width:70px; padding:10px 6px; border-radius:10px;
  border:1px solid var(--border); background:var(--panel,#141a2c);
  text-align:center; font-size:11px; color:var(--muted);
}
.daily-fab-streak-day.done{ border-color:rgba(57,217,138,.4); background:rgba(57,217,138,.08); color:#7be8b3; }
.daily-fab-streak-day.today{
  border-color:rgba(244,185,66,.6); background:rgba(244,185,66,.12); color:#f4b942;
  box-shadow:0 0 0 1px rgba(244,185,66,.3); animation:dailyFabTodayGlow 1.8s ease-in-out infinite;
}
@keyframes dailyFabTodayGlow{
  0%,100%{ box-shadow:0 0 0 1px rgba(244,185,66,.3); }
  50%{ box-shadow:0 0 0 3px rgba(244,185,66,.18); }
}
.daily-fab-streak-day-num{ font-weight:700; font-size:12.5px; margin-bottom:4px; }
.daily-fab-streak-day-reward{ font-size:15px; line-height:1.2; }
.daily-fab-streak-day-got{
  margin-top:4px; font-size:9.5px; line-height:1.3; color:#7be8b3;
  display:flex; flex-direction:column; align-items:center; gap:1px; white-space:nowrap;
}
.daily-fab-streak-day-got [class^="gicon-"]{ font-size:11px; vertical-align:-1px; margin-right:2px; }
.daily-fab-streak-day-got .item-icon{ width:10px; height:10px; margin-right:3px; vertical-align:-1px; }

.daily-fab-login-box{
  flex:1 0 auto; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px;
  padding:16px; border-radius:12px;
  background:radial-gradient(ellipse at top, rgba(244,185,66,.13), transparent 75%), rgba(244,185,66,.04);
  border:1px solid rgba(244,185,66,.25); text-align:center;
}
.daily-fab-login-chest{ font-size:clamp(29px, 5.8dvh, 44px); filter:drop-shadow(0 3px 8px #f4b94244); }
.daily-fab-login-streak-label{ font-size:13px; color:var(--muted); }
.daily-fab-login-streak-label strong{ color:#f4b942; font-size:15px; }
.daily-fab-login-reward{ font-size:16px; font-weight:700; color:var(--text,#eef1fa); }
.daily-fab-claim-btn{
  background:#f4b942; color:#1a1406; border:none; border-radius:9px;
  padding:9px 22px; font-weight:700; cursor:pointer; font-size:13.5px;
  transition:transform .1s ease, filter .15s ease;
}
.daily-fab-claim-btn:hover:not(:disabled){ filter:brightness(1.06); }
.daily-fab-claim-btn:active:not(:disabled){ transform:scale(.97); }
.daily-fab-claim-btn:disabled{ opacity:.55; cursor:default; }
.daily-fab-claimed-label{ color:#39d98a; font-weight:700; font-size:13px; display:inline-flex; align-items:center; gap:5px; }
.daily-fab-login-total{
  margin-top:2px; font-size:11px; color:var(--muted);
  display:flex; align-items:center; gap:5px;
}

/* ---- quest sections: daily/weekly/monthly missions + bonus ---- */
.daily-fab-mission{
  display:flex; gap:10px;
  padding:12px; border-radius:12px; border:1px solid var(--border);
  background:var(--panel-soft,rgba(255,255,255,.03)); margin-bottom:10px;
  position:relative; overflow:hidden;
}
.daily-fab-mission::before{
  content:""; position:absolute; left:0; top:0; bottom:0; width:3px;
  background:var(--accent,#f4b942); opacity:.35; transition:opacity .15s ease;
}
.daily-fab-mission.done::before{ opacity:.9; }
.daily-fab-mission.claimed::before{ background:#39d98a; opacity:.9; }
.daily-fab-mission.claimed{ border-color:rgba(57,217,138,.3); }
.daily-fab-mission-icon{
  flex:0 0 auto; width:32px; height:32px; margin-top:1px; border-radius:9px;
  display:flex; align-items:center; justify-content:center; font-size:15px;
  background:var(--soft, rgba(244,185,66,.12)); color:var(--accent,#f4b942);
}
.daily-fab-mission-main{ flex:1; min-width:0; }
.daily-fab-mission-top{ display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; }
.daily-fab-mission-label{ font-size:13px; color:var(--text,#eef1fa); line-height:1.35; }
.daily-fab-mission-progress-text{ font-size:11.5px; color:var(--muted); flex-shrink:0; }
.daily-fab-progress-bar{ height:7px; border-radius:99px; background:rgba(255,255,255,.08); overflow:hidden; margin-bottom:8px; }
.daily-fab-progress-fill{ height:100%; background:linear-gradient(90deg, var(--accent,#f4b942), var(--accent,#f4b942)); opacity:.9; border-radius:99px; transition:width .25s ease; }
.daily-fab-mission-bottom{ display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:12.5px; }
.daily-fab-mission-bottom > .daily-fab-claimed-label, .daily-fab-bonus > .daily-fab-claimed-label,
.daily-fab-mission-claim{ flex:none; width:84px; min-height:32px; justify-content:center; }
.daily-fab-mission-reward{ color:var(--muted); }
.daily-fab-mission-claim{
  background:var(--accent,#3ddad7); color:#08171a; border:none; border-radius:8px; padding:5px 14px;
  font-weight:700; cursor:pointer; font-size:12.5px; flex-shrink:0;
  transition:transform .1s ease, filter .15s ease;
}
.daily-fab-mission-claim:hover:not(:disabled){ filter:brightness(1.08); }
.daily-fab-mission-claim:active:not(:disabled){ transform:scale(.96); }
.daily-fab-mission-claim:disabled{ opacity:.5; cursor:default; }

.daily-fab-bonus{
  margin-top:6px; padding:12px; border-radius:10px;
  border:1px dashed var(--accent, rgba(244,185,66,.4)); background:var(--soft, rgba(244,185,66,.06));
  display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:12.5px;
}
.daily-fab-bonus [class^="gicon-"]{ color:var(--accent,#f4b942); margin-right:2px; }
.daily-fab-empty{ text-align:center; color:var(--muted); padding:30px 12px; font-size:13px; }

@media (prefers-reduced-motion: reduce){
  #dailyFabDot.show, .daily-fab-streak-day.today, .daily-fab-modal{ animation:none !important; }
}
`;
    document.head.appendChild(style);
  }

  function buildBall() {
    const ball = document.createElement("button");
    ball.id = "dailyFabBall";
    ball.type = "button";
    ball.setAttribute("aria-label", "ล็อกอิน / ภารกิจรายวัน รายสัปดาห์ รายเดือน");
    ball.innerHTML = `<span class=gicon-gift></span><span id="dailyFabDot"></span>`;
    ball.addEventListener("contextmenu", (e) => e.preventDefault());
    return ball;
  }

  function buildModal() {
    const overlay = document.createElement("div");
    overlay.id = "dailyFabOverlay";
    overlay.className = "daily-fab-overlay";

    const modal = document.createElement("div");
    modal.className = "daily-fab-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-labelledby", "dailyFabHeaderTitle");
    modal.addEventListener("click", (e) => e.stopPropagation());

    const tabsHtml = TAB_ORDER.map((scope) => {
      const meta = SCOPE_META[scope];
      return `
      <button type="button" class="daily-fab-tab${scope === "login" ? " active" : ""}" data-scope-tab="${scope}"
        aria-pressed="${scope === "login"}" aria-controls="dailyFabBody"
        style="--t-accent:${meta.accent}; --t-soft:${meta.soft}">
        <span class="${meta.icon}"></span>
        <span>${meta.tabLabel}</span>
        <span class="daily-fab-tab-dot" id="dailyFabTabDot_${scope}"></span>
      </button>`;
    }).join("");

    modal.innerHTML = `
      <div class="daily-fab-header">
        <span class="daily-fab-header-icon" id="dailyFabHeaderIcon"><span class=gicon-gift></span></span>
        <strong id="dailyFabHeaderTitle">${SCOPE_META.login.title}</strong>
        <button type="button" id="dailyFabCloseBtn" aria-label="ปิด"><span class=gicon-x></span></button>
      </div>
      <div class="daily-fab-tabs">${tabsHtml}</div>
      <div class="daily-fab-countdown" hidden>
        <span class=gicon-clock></span><span id="dailyFabTimer"></span><span id="dailyFabProgress"></span>
      </div>
      <div class="daily-fab-body" id="dailyFabBody" tabindex="0" role="region" aria-labelledby="dailyFabHeaderTitle">
        <div class="daily-fab-empty">กำลังโหลด…</div>
      </div>
    `;

    modal.querySelector("#dailyFabBody").addEventListener("click", claim);
    overlay.appendChild(modal);
    overlay.addEventListener("click", () => closeModal());
    modal.querySelector("#dailyFabCloseBtn").addEventListener("click", () => closeModal());
    modal.querySelectorAll("[data-scope-tab]").forEach((btn) => {
      btn.addEventListener("click", () => setTab(btn.dataset.scopeTab));
    });

    return overlay;
  }

  let activeTab = "login";
  let lastStatus = { daily: null, weekly: null, monthly: null };

  function setTab(scope) {
    if (scope === activeTab) return;
    activeTab = scope;
    const meta = SCOPE_META[scope];
    TAB_ORDER.forEach((s) => {
      const button = document.querySelector(`[data-scope-tab="${s}"]`);
      button.classList.toggle("active", s === scope);
      button.setAttribute("aria-pressed", String(s === scope));
    });
    const headerIcon = document.getElementById("dailyFabHeaderIcon");
    headerIcon.style.setProperty("--h-accent", meta.accent);
    headerIcon.style.setProperty("--h-soft", meta.soft);
    headerIcon.innerHTML = `<span class="${meta.icon}"></span>`;
    document.getElementById("dailyFabHeaderTitle").textContent = meta.title;
    renderBody();
    document.getElementById("dailyFabBody").scrollTop = 0;
  }

  // สถานะ "รับได้ไหม" ของบอร์ดมิชชัน (daily/weekly/monthly) — ใช้ทั้งเช็คจุดแดง
  // บนแท็บ และเช็คจุดแดงบนลูกบอลลอย
  function questClaimable(status) {
    if (!status) return false;
    return status.missions.some((m) => m.done && !m.claimed) || (status.bonus.available && !status.bonus.claimed);
  }
  function loginClaimable(dailyStatus) {
    return !!dailyStatus && !dailyStatus.login.claimedToday;
  }

  function renderBody() {
    const body = document.getElementById("dailyFabBody");
    const login = activeTab === "login";
    const status = lastStatus[login ? "daily" : activeTab];
    const timer = document.getElementById("dailyFabTimer");
    timer.parentElement.hidden = !status;
    if (!status) {
      GameUpdates.patch(body, '<div class="daily-fab-empty">โหลดข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง</div>');
      return;
    }
    const countdown = fmtCountdown(status.resetAt);
    if (timer.textContent !== countdown) timer.textContent = countdown;
    const progress = document.getElementById("dailyFabProgress");
    const summary = login ? "" : `สำเร็จ ${status.missions.filter(m => m.done).length}/${status.missions.length} ภารกิจ`;
    if (progress.textContent !== summary) progress.textContent = summary;
    GameUpdates.patch(body, login ? renderLoginTab(status) : renderQuestSection(status, activeTab));
  }

  function renderLoginTab(status) {
    const login = status.login;
    const cycle = login.cycleLength || 7;
    // ตำแหน่งวันในรอบ 7 วันปัจจุบัน (1..cycle) ของ "วันนี้": ถ้ายังไม่เคลม คือวันที่
    // กำลังจะได้รับ (nextStreak), ถ้าเคลมแล้วคือวันที่เพิ่งรับไป (streak).
    const todayPos = ((((login.claimedToday ? login.streak : login.nextStreak) - 1) % cycle) + cycle) % cycle + 1;
    // จำนวนวันที่ "รับไปแล้ว" ในรอบนี้: ถ้าเคลมวันนี้แล้ว = todayPos วัน, ถ้ายัง = todayPos-1 วัน
    const doneCount = login.claimedToday ? todayPos : todayPos - 1;

    const days = [];
    for (let d = 1; d <= cycle; d++) {
      days.push({ d, isDone: d <= doneCount, isToday: d === todayPos && !login.claimedToday });
    }
    const streakRow = days.map((info) => {
      const dayReward = LOGIN_REWARD_CYCLE_DISPLAY[(info.d - 1) % LOGIN_REWARD_CYCLE_DISPLAY.length];
      return `
      <div class="daily-fab-streak-day${info.isDone ? " done" : ""}${info.isToday ? " today" : ""}">
        <div class="daily-fab-streak-day-num">วัน ${info.d}</div>
        <div class="daily-fab-streak-day-reward">${info.isDone ? "<span class=gicon-gift-open></span>" : "<span class=gicon-gift></span>"}</div>
        ${info.isDone ? `<div class="daily-fab-streak-day-got">${compactRewardHTML(dayReward)}</div>` : ""}
      </div>`;
    }).join("");

    return `
      <div class="daily-fab-streak-row">${streakRow}</div>
      <div class="daily-fab-login-box">
        <span aria-hidden="true" class="gicon-gift daily-fab-login-chest"></span>
        <div class="daily-fab-login-streak-label">สตรีคล็อกอินต่อเนื่อง: <strong>${login.streak}</strong> วัน</div>
        <div class="daily-fab-login-reward">${rewardHTML(login.nextReward)}</div>
        ${login.claimedToday
          ? `<span class="daily-fab-claimed-label"><span class=gicon-check></span> รับรางวัลวันนี้แล้ว</span>`
          : `<button type="button" class="daily-fab-claim-btn" id="dailyFabLoginClaimBtn">รับรางวัลวันนี้</button>`}
        <div class="daily-fab-login-total"><span class=gicon-medal></span> ล็อกอินสะสมทั้งหมด ${login.totalClaims || 0} ครั้ง</div>
      </div>
    `;
  }

  // ใช้เรนเดอร์ทั้งบอร์ดรายวัน/รายสัปดาห์/รายเดือน — โครงสร้าง status เหมือนกันทุกเส้น
  // (missions[]/bonus จาก routes/daily.js) ต่างกันแค่สีประจำหมวดกับตัวเลขเป้าหมาย
  function renderQuestSection(status, scope) {
    const meta = SCOPE_META[scope];
    const accentVars = `--accent:${meta.accent}; --soft:${meta.soft};`;

    const missionsHtml = status.missions.map((m) => {
      const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
      let action;
      if (m.claimed) action = `<span class="daily-fab-claimed-label"><span class=gicon-check></span> รับแล้ว</span>`;
      else if (m.done) action = `<button type="button" class="daily-fab-mission-claim" data-scope="${scope}" data-key="${m.key}">รับรางวัล</button>`;
      else action = `<span class="daily-fab-mission-progress-text">ยังไม่ครบ</span>`;

      return `
        <div data-entry="${scope}-${escapeHtml(m.key)}" class="daily-fab-mission${m.done ? " done" : ""}${m.claimed ? " claimed" : ""}" style="${accentVars}">
          <div class="daily-fab-mission-icon"><span class="${missionTypeIcon(m.type)}"></span></div>
          <div class="daily-fab-mission-main">
            <div class="daily-fab-mission-top">
              <span class="daily-fab-mission-label">${escapeHtml(m.label)}</span>
              <span class="daily-fab-mission-progress-text">${m.progress}/${m.target}</span>
            </div>
            <div class="daily-fab-progress-bar"><div class="daily-fab-progress-fill" style="width:${pct}%"></div></div>
            <div class="daily-fab-mission-bottom">
              <span class="daily-fab-mission-reward">${rewardHTML(m.reward)}</span>
              ${action}
            </div>
          </div>
        </div>`;
    }).join("");

    const bonus = status.bonus;
    const bonusAction = bonus.claimed
      ? `<span class="daily-fab-claimed-label"><span class=gicon-check></span> รับแล้ว</span>`
      : bonus.available
        ? `<button type="button" class="daily-fab-mission-claim" data-scope="${scope}" id="dailyFabBonusClaimBtn">รับโบนัส</button>`
        : `<span class="daily-fab-mission-progress-text">ทำภารกิจให้ครบก่อน</span>`;

    return `
      ${missionsHtml}
      <div class="daily-fab-bonus" style="${accentVars}">
        <span><span class=gicon-star></span> โบนัสทำครบทุกภารกิจ: ${rewardHTML(bonus.reward)}</span>
        ${bonusAction}
      </div>
    `;
  }

  let claiming = false;
  let request = 0;
  async function claim(event) {
    const btn = event.target.closest("#dailyFabLoginClaimBtn,.daily-fab-mission-claim");
    if (!btn || btn.disabled || claiming) return;
    const { scope, key } = btn.dataset;
    const status = lastStatus[scope || "daily"];
    const entry = !scope ? status.login : key ? status.missions.find(m => m.key === key) : status.bonus;
    const row = btn.closest(".daily-fab-mission,.daily-fab-login-box,.daily-fab-bonus");
    const original = btn.textContent;
    claiming = true;
    request++; // Ignore an older status poll even if it resolves after this claim.
    btn.disabled = true;
    btn.textContent = "กำลังรับ…";
    try {
      const result = !scope ? await GameAPI.dailyClaimLogin()
        : key ? await GameAPI[CLAIM_MISSION_FN[scope]](key)
        : await GameAPI[CLAIM_BONUS_FN[scope]]();
      if (!result?.ok) {
        uiAlert(result?.error || "รับรางวัลไม่สำเร็จ ลองใหม่อีกครั้ง");
        return;
      }
      if (!scope) {
        entry.claimedToday = true;
        entry.streak = result.streak;
        entry.totalClaims = Number(entry.totalClaims || 0) + 1;
        entry.nextReward = result.reward;
      } else {
        entry.claimed = true;
        status.bonus.available = status.missions.every(m => m.claimed);
      }
      refreshBadgeFromStatus();
      if (activeTab === (scope || "login")) renderBody();
      GameUpdates.reward(result, result.reward || entry.reward, row.isConnected ? row.querySelector(".daily-fab-claimed-label") : null);
    } finally {
      claiming = false;
      if (btn.isConnected) {
        btn.disabled = false;
        btn.textContent = original;
      }
    }
  }

  async function refreshStatus() {
    if (claiming) return;
    const id = ++request;
    const ball = document.getElementById("dailyFabBall");
    if (!window.GameAPI || !GameAPI.isLoggedIn || !GameAPI.isLoggedIn()) {
      lastStatus = { daily: null, weekly: null, monthly: null };
      if (ball) ball.classList.remove("daily-fab-ready");
      return;
    }
    if (ball) ball.classList.add("daily-fab-ready");
    // ทั้งสามคำขอเป็นอิสระจากกัน (get() ของ api.js กลืน error เป็น null เอง)
    // ยิงพร้อมกันได้เลย ไม่ต้องรอทีละอัน
    const [daily, weekly, monthly] = await Promise.all([
      GameAPI.dailyStatus(),
      GameAPI.weeklyStatus(),
      GameAPI.monthlyStatus(),
    ]);
    if (id !== request) return;
    lastStatus = { daily, weekly, monthly };
    refreshBadgeFromStatus();
    if (document.getElementById("dailyFabOverlay")?.classList.contains("open")) renderBody();
  }

  function refreshBadgeFromStatus() {
    const dot = document.getElementById("dailyFabDot");
    const claimableByScope = {
      login: loginClaimable(lastStatus.daily),
      daily: questClaimable(lastStatus.daily),
      weekly: questClaimable(lastStatus.weekly),
      monthly: questClaimable(lastStatus.monthly),
    };
    TAB_ORDER.forEach((scope) => {
      const tabDot = document.getElementById(`dailyFabTabDot_${scope}`);
      if (tabDot) tabDot.classList.toggle("show", claimableByScope[scope]);
    });
    if (dot) dot.classList.toggle("show", Object.values(claimableByScope).some(Boolean));
  }

  function openModal() {
    document.getElementById("dailyFabOverlay").classList.add("open");
    refreshStatus();
  }
  function closeModal() {
    document.getElementById("dailyFabOverlay").classList.remove("open");
  }

  function setupTap(ball) {
    let pressing = false;
    let startTime = 0;

    let ghostClickTimer = null;
    function suppressGhostClick(e) {
      e.stopPropagation();
      e.preventDefault();
      cleanupGhostGuard();
    }
    function cleanupGhostGuard() {
      document.removeEventListener("click", suppressGhostClick, true);
      if (ghostClickTimer != null) { clearTimeout(ghostClickTimer); ghostClickTimer = null; }
    }
    function armGhostClickGuard() {
      cleanupGhostGuard();
      document.addEventListener("click", suppressGhostClick, true);
      ghostClickTimer = setTimeout(cleanupGhostGuard, 500);
    }

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      pressing = true;
      startTime = performance.now();
      try { ball.setPointerCapture(e.pointerId); } catch (err) {}
      armGhostClickGuard();
      e.preventDefault();
      e.stopPropagation();
    }

    function onPointerUp(e) {
      if (!pressing) return;
      pressing = false;
      try { ball.releasePointerCapture(e.pointerId); } catch (err) {}
      const elapsed = performance.now() - startTime;
      if (elapsed < TAP_TIME_THRESHOLD) openModal();
      e.preventDefault();
      e.stopPropagation();
    }

    function onPointerCancel() { pressing = false; }

    ball.addEventListener("pointerdown", onPointerDown);
    ball.addEventListener("pointerup", onPointerUp);
    ball.addEventListener("pointercancel", onPointerCancel);
  }

  window.openDaily = openModal;
  function init() {
    if (document.getElementById("dailyFabBall")) return; // กันโหลดซ้ำ
    if (!window.GameAPI) return; // ต้องมี api.js ก่อน

    injectStyles();
    const ball = buildBall();
    const overlay = buildModal();
    document.documentElement.appendChild(ball);
    document.documentElement.appendChild(overlay);
    setupTap(ball);

    refreshStatus();
    setInterval(refreshStatus, POLL_INTERVAL_MS);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refreshStatus();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
