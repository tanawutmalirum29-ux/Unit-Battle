// Public profiles opened from the friends and guild views.
(function () {
  "use strict";
  if (window.ProfilePeek) return;

  const REASON_LABELS_FALLBACK = { other: "อื่นๆ" };
  let _reasons = null; // cached catalog from GET /api/players/report-reasons
  let requestId = 0;
  let _currentProfile = null;
  let _selectedReason = null;


  function tierRarityClass(tier) {
    return tier >= 4 ? "rarity-Mythical" : tier === 3 ? "rarity-Legendary" : tier === 2 ? "rarity-Epic" : "rarity-Rare";
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function fmtDate(iso) {
    if (!iso) return "-";
    try { return new Date(iso).toLocaleDateString("th-TH"); } catch (e) { return "-"; }
  }

  function fmtOnlineTime(totalSeconds) {
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    if (days > 0) return `${days} วัน ${hours} ชม.`;
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) return `${hours} ชม. ${minutes} นาที`;
    return `${minutes} นาที`;
  }

  function statusText(profile) {
    if (profile.accountStatus === "banned") return "ถูกแบน";
    if (profile.accountStatus === "suspended") return "ถูกระงับชั่วคราว";
    if (!profile.lastSeenAt) return "ออฟไลน์";
    const idleMs = Date.now() - new Date(profile.lastSeenAt).getTime();
    return idleMs < 5 * 60 * 1000 ? "ออนไลน์อยู่" : "ออฟไลน์";
  }

  // ------------------------------------------------------------------ markup
  function buildOverlay() {
    const overlay = document.createElement("div");
    overlay.id = "ppOverlay";
    overlay.className = "pp-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.append(document.getElementById("ppOverlay-view").content.cloneNode(true));
    document.body.appendChild(overlay);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    document.getElementById("ppCloseBtn").addEventListener("click", close);

    const reasonOverlay = document.createElement("div");
    reasonOverlay.id = "ppReasonOverlay";
    reasonOverlay.className = "pp-overlay";
    reasonOverlay.setAttribute("role", "dialog");
    reasonOverlay.setAttribute("aria-modal", "true");
    reasonOverlay.append(document.getElementById("ppReasonOverlay-view").content.cloneNode(true));
    document.body.appendChild(reasonOverlay);
    reasonOverlay.addEventListener("click", (e) => { if (e.target === reasonOverlay) closeReasonSheet(); });
    document.getElementById("ppReasonCloseBtn").addEventListener("click", closeReasonSheet);
    document.getElementById("ppSubmitReportBtn").addEventListener("click", submitReport);
  }

  function ensureBuilt() {
    if (!document.getElementById("ppOverlay")) buildOverlay();
  }

  function renderProfileCard(profile) {
    const avatarIcon = profile.avatar ? avatarMarkup(profile.avatar) : "<span class=gicon-shield></span>";
    const ringCls = profile.frame ? tierRarityClass(profile.frame.tier) : "";
    const badgesHtml = profile.badges.length
      ? profile.badges.map((b) => `<span class="pp-badge-tag ${tierRarityClass(b.tier)}" title="${escapeHtml(b.desc)}">${b.icon} ${escapeHtml(b.name)}</span>`).join("")
      : `<span class="pp-badge-tag">ยังไม่มีเหรียญที่โชว์</span>`;

    return `
      <div class="pp-profile-card">
        <div class="pp-avatar-ring ${ringCls}">${avatarIcon}</div>
        <div style="min-width:0">
          <div class="pp-name">${escapeHtml(profile.username)} ${Presence.presenceMountHtml({ accountStatus: profile.accountStatus, suspendedUntil: profile.suspendedUntil, lastSeenAt: profile.lastSeenAt })}</div>
          <div class="pp-id">ID: ${escapeHtml(profile.publicId || "-")}</div>
          ${profile.frame ? `<div class="pp-frame-name"><span class=gicon-frame></span> ${escapeHtml(profile.frame.name)}</div>` : ""}
          <div class="pp-badges">${badgesHtml}</div>
        </div>
      </div>
    `;
  }

  function renderStatsSection(profile) {
    const s = profile.stats;
    return `
      <div class="pp-section">
        <h4><span class=gicon-chart-up></span> สถิติ</h4>
        <div class="pp-row"><span>ด่านเนื้อเรื่องสูงสุด</span><span class="value">${s.normalStage}</span></div>
        <div class="pp-row"><span>ด่านโหมดไม่สิ้นสุดสูงสุด</span><span class="value">${s.infStage}</span></div>
        <div class="pp-row"><span>เรตติ้ง PvP สูงสุด</span><span class="value">${s.pvpBestRating}${s.pvpChampion ? " <span class=gicon-crown></span>" : ""}</span></div>
        <div class="pp-row"><span>ติดท็อป 10 ลีดเดอร์บอร์ด</span><span class="value">${s.leaderboardTop10 ? "<span class=gicon-check></span> เคยติด" : "-"}</span></div>
        <div class="pp-row"><span>เวลาออนไลน์สะสม</span><span class="value">${fmtOnlineTime(s.totalOnlineSeconds)}</span></div>
        <div class="pp-row"><span>เข้าร่วมเมื่อ</span><span class="value">${fmtDate(profile.joinedAt)}</span></div>
      </div>
    `;
  }

  function renderGuildSection(profile) {
    if (!profile.guild) return "";
    const roleLabel = profile.guild.role === "leader" ? "หัวหน้ากิลด์" : profile.guild.role === "officer" ? "รองหัวหน้ากิลด์" : "สมาชิก";
    return `
      <div class="pp-section">
        <h4><span class=gicon-castle></span> กิลด์</h4>
        <div class="pp-row"><span>ชื่อกิลด์</span><span class="value">[${escapeHtml(profile.guild.tag)}] ${escapeHtml(profile.guild.name)}</span></div>
        <div class="pp-row"><span>เลเวลกิลด์</span><span class="value">${profile.guild.level}</span></div>
        <div class="pp-row"><span>ตำแหน่ง</span><span class="value">${roleLabel}${profile.guild.rankName ? ` · ${escapeHtml(profile.guild.rankName)}` : ""}</span></div>
      </div>
    `;
  }

  function render() {
    const body = document.getElementById("ppBody");
    const p = _currentProfile;
    if (!p) { body.innerHTML = '<p class="pp-empty">โหลดโปรไฟล์ไม่สำเร็จ</p>'; return; }
    body.innerHTML = `
      ${renderProfileCard(p)}
      ${renderStatsSection(p)}
      ${renderGuildSection(p)}
      ${p.isSelf ? "" : `
        <div class="pp-actions">
          <button type="button" class="pp-report-btn" id="ppOpenReportBtn"><span class=gicon-warning></span> รายงานผู้เล่นคนนี้</button>
        </div>
      `}
    `;
    if (Presence && Presence.refreshMounts) Presence.refreshMounts(body);
    const reportBtn = document.getElementById("ppOpenReportBtn");
    if (reportBtn) reportBtn.addEventListener("click", openReasonSheet);
  }

  // ------------------------------------------------------------------ open/close
  async function open(playerId) {
    if (!playerId) return;
    if (!window.GameAPI || !GameAPI.isLoggedIn || !GameAPI.isLoggedIn()) {
      alert("ต้องเข้าสู่ระบบก่อนถึงจะดูโปรไฟล์ได้");
      return;
    }
    ensureBuilt();
    _currentProfile = null;
    document.getElementById("ppBody").innerHTML = '<p class="pp-empty">กำลังโหลด…</p>';
    document.getElementById("ppOverlay").classList.add("open");
    document.body.style.overflow = "hidden";

    const id = ++requestId;
    const profile = await GameAPI.fetchPlayerProfile(playerId);
    if (id !== requestId) return;
    if (!profile || profile.error) {
      document.getElementById("ppBody").innerHTML = `<p class="pp-empty">${escapeHtml(profile?.error || "โหลดโปรไฟล์ไม่สำเร็จ")}</p>`;
      return;
    }
    _currentProfile = profile;
    render();
  }

  function close() {
    requestId++;
    _currentProfile = null;
    closeReasonSheet();
    const overlay = document.getElementById("ppOverlay");
    if (overlay) overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  // ------------------------------------------------------------------ report sheet
  async function openReasonSheet() {
    if (!_currentProfile) return;
    const selected = _currentProfile;
    if (!_reasons) _reasons = await GameAPI.fetchReportReasons();
    if (_currentProfile !== selected) return;
    _selectedReason = null;

    document.getElementById("ppReasonTargetHint").textContent = `กำลังรายงาน: ${_currentProfile.username}`;
    document.getElementById("ppReportDetails").value = "";
    document.getElementById("ppReasonList").innerHTML = (_reasons.length ? _reasons : Object.entries(REASON_LABELS_FALLBACK).map(([key, label]) => ({ key, label })))
      .map((r) => `
        <label class="pp-reason-opt" data-key="${escapeHtml(r.key)}">
          <input type="radio" name="ppReason" value="${escapeHtml(r.key)}" />
          <span>${escapeHtml(r.label)}</span>
        </label>
      `).join("");

    document.querySelectorAll("#ppReasonList .pp-reason-opt").forEach((opt) => {
      opt.addEventListener("click", () => {
        _selectedReason = opt.dataset.key;
        document.querySelectorAll("#ppReasonList .pp-reason-opt").forEach((o) => o.classList.toggle("selected", o === opt));
        opt.querySelector("input").checked = true;
      });
    });

    document.getElementById("ppReasonOverlay").classList.add("open");
  }

  function closeReasonSheet() {
    const overlay = document.getElementById("ppReasonOverlay");
    if (overlay) overlay.classList.remove("open");
  }

  async function submitReport() {
    if (!_currentProfile) return;
    if (!_selectedReason) { alert("เลือกสาเหตุที่ต้องการรายงานก่อน"); return; }
    const btn = document.getElementById("ppSubmitReportBtn");
    const details = document.getElementById("ppReportDetails").value.trim();
    btn.disabled = true;
    const result = await GameAPI.reportPlayer(_currentProfile.playerId, _selectedReason, details);
    btn.disabled = false;
    if (result?.ok) {
      closeReasonSheet();
      alert("ส่งรายงานเรียบร้อย ขอบคุณที่ช่วยแจ้งให้ทีมงานทราบ");
    } else {
      alert(result?.error || "ส่งรายงานไม่สำเร็จ ลองใหม่อีกครั้ง");
    }
  }

  window.ProfilePeek = { open, close };
})();
