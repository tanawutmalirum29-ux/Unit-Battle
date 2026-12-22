(function () {
  "use strict";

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

    modal.append(document.getElementById("daily-view").content.cloneNode(true));
    modal.querySelector("#dailyFabHeaderTitle").textContent = SCOPE_META.login.title;
    modal.querySelector(".daily-fab-tabs").innerHTML = tabsHtml;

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
    if (!GameAPI.isLoggedIn()) return;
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
    const dot = document.querySelector("#mast .quests");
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
    if (dot) dot.classList.toggle("has-rewards", Object.values(claimableByScope).some(Boolean));
  }

  function openModal() {
    document.getElementById("dailyFabOverlay").classList.add("open");
    refreshStatus();
  }
  function closeModal() {
    document.getElementById("dailyFabOverlay").classList.remove("open");
  }

  window.openDaily = openModal;
  function init() {
    document.documentElement.appendChild(buildModal());
    refreshStatus();
    setInterval(() => { if (!document.hidden) refreshStatus(); }, POLL_INTERVAL_MS);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refreshStatus();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
