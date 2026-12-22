// File: server/public/js/core/profile-peek.js
// js/core/profile-peek.js — "ส่องโปรไฟล์" (peek at another player's profile)
// + report action. Opened from the friends list / guild member list via
// ProfilePeek.open(playerId). Shows the same kind of info the account panel
// shows for yourself (avatar+frame, equipped badges, stage/pvp/guild stats)
// but read-only, and WITHOUT anything private/economy-related (money, bag,
// deck, equip bag) — see GET /api/players/:id/profile on the server.
//
// Depends on: api.js, ui-popup.js (optional, for nicer confirm/alert — falls
// back to window.alert/confirm if not loaded). Include this script AFTER
// account-panel.js on any page that wants it (friends.html, guild.html) —
// doesn't actually require it at runtime, just keeps load order predictable.

(function () {
  "use strict";
  if (window.ProfilePeek) return;

  const REASON_LABELS_FALLBACK = { other: "อื่นๆ" };
  let _reasons = null; // cached catalog from GET /api/players/report-reasons
  let _currentProfile = null;
  let _selectedReason = null;

  function injectStyles() {
    if (document.getElementById("profilePeekStyles")) return;
    const style = document.createElement("style");
    style.id = "profilePeekStyles";
    style.textContent = `
.pp-overlay{ position:fixed; inset:0; z-index:9600; display:flex; align-items:flex-end; justify-content:center;
  background:rgba(3,6,12,.72); padding:0 0 max(56px, env(safe-area-inset-bottom)); opacity:0; pointer-events:none;
  transition:opacity .15s ease; box-sizing:border-box; }
.pp-overlay.open{ opacity:1; pointer-events:auto; }
.pp-sheet{ width:100%; max-width:480px; max-height:82vh; background:var(--panel-bg,#0e1526); border:1px solid var(--border);
  border-radius:18px 18px 0 0; padding:0 0 20px; box-shadow:0 -8px 40px rgba(0,0,0,.6); display:flex; flex-direction:column;
  transform:translateY(12px); transition:transform .18s ease; color:var(--text,#eef1fa); overflow-y:auto; box-sizing:border-box; }
.pp-overlay.open .pp-sheet{ transform:translateY(0); }
.pp-handle{ width:36px; height:4px; border-radius:2px; background:var(--border); margin:10px auto 0; flex-shrink:0; }
.pp-header{ display:flex; align-items:center; justify-content:space-between; padding:10px 16px 0; flex-shrink:0; }
.pp-header h3{ margin:0; font-size:16px; display:flex; align-items:center; gap:6px; }
.pp-close{ width:30px; height:30px; padding:0; border-radius:50%; font-size:14px; background:rgba(255,255,255,.06);
  border:1px solid var(--border); color:var(--text); flex-shrink:0; }
.pp-body{ padding:14px 16px 0; }
.pp-profile-card{ display:flex; align-items:center; gap:12px; padding-bottom:12px; border-bottom:1px solid var(--border); margin-bottom:12px; }
.pp-avatar-ring{ flex:0 0 auto; width:64px; height:64px; border-radius:50%; display:flex; align-items:center; justify-content:center;
  font-size:30px; background:radial-gradient(circle at 35% 30%, #1c2740, #0b1120); border:2px solid var(--accent);
  box-shadow:0 0 12px rgba(91,110,245,.4); }
.pp-avatar-ring.rarity-Rare{ border-color:var(--c-rare); box-shadow:0 0 14px rgba(61,139,255,.55); }
.pp-avatar-ring.rarity-Epic{ border-color:var(--c-epic); box-shadow:0 0 14px rgba(178,107,255,.55); }
.pp-avatar-ring.rarity-Legendary{ border-color:var(--c-legend); box-shadow:0 0 16px rgba(255,180,61,.6); }
.pp-avatar-ring.rarity-Mythical{ border-color:var(--c-mythical); box-shadow:0 0 16px rgba(255,79,180,.6); }
.pp-name{ font-size:17px; font-weight:800; display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
.pp-id{ font-family:monospace; color:var(--muted); font-size:12px; margin-top:2px; }
.pp-frame-name{ font-size:12px; color:var(--muted); margin-top:2px; }
.pp-badges{ display:flex; flex-wrap:wrap; gap:5px; margin-top:6px; }
.pp-badge-tag{ font-size:11px; padding:3px 7px; border-radius:999px; background:rgba(255,255,255,.06); border:1px solid var(--border); }
.pp-badge-tag.rarity-Rare{ border-color:var(--c-rare); }
.pp-badge-tag.rarity-Epic{ border-color:var(--c-epic); }
.pp-badge-tag.rarity-Legendary{ border-color:var(--c-legend); }
.pp-badge-tag.rarity-Mythical{ border-color:var(--c-mythical); }
.pp-section{ margin-bottom:14px; }
.pp-section h4{ margin:0 0 6px; font-size:13px; color:var(--muted); display:flex; align-items:center; gap:6px; }
.pp-row{ display:flex; justify-content:space-between; padding:7px 2px; border-bottom:1px solid var(--border); font-size:13.5px; gap:10px; }
.pp-row:last-child{ border-bottom:none; }
.pp-row .value{ font-weight:700; text-align:right; }
.pp-actions{ display:flex; gap:8px; padding:6px 0 2px; }
.pp-report-btn{ flex:1; background:linear-gradient(135deg,#7a1c1c,#4d0f0f); border:1px solid rgba(255,77,100,.4); color:#ffd5d5; }
.pp-report-btn:hover{ background:linear-gradient(135deg,#9c2424,#601313); }
.pp-report-btn:disabled{ opacity:.5; cursor:not-allowed; }
.pp-empty{ color:var(--muted); font-size:13px; padding:8px 4px; text-align:center; }
/* ---- report reason sheet ---- */
.pp-reason-list{ display:flex; flex-direction:column; gap:6px; margin:4px 0 8px; }
.pp-reason-opt{ display:flex; align-items:center; gap:8px; padding:9px 10px; border-radius:10px; background:rgba(255,255,255,.04);
  border:1px solid var(--border); cursor:pointer; font-size:13.5px; }
.pp-reason-opt input{ margin:0; }
.pp-reason-opt.selected{ border-color:var(--accent); background:rgba(91,110,245,.1); }
#ppReportDetails{ width:100%; min-height:64px; margin-top:2px; resize:vertical; font-family:inherit; box-sizing:border-box; }
.pp-report-hint{ color:var(--muted); font-size:12px; margin:2px 0 8px; }
    `;
    document.head.appendChild(style);
  }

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
    overlay.innerHTML = `
      <div class="pp-sheet">
        <div class="pp-handle"></div>
        <div class="pp-header">
          <h3><span class=gicon-user></span> โปรไฟล์ผู้เล่น</h3>
          <button class="pp-close" id="ppCloseBtn" title="ปิด"><span class=gicon-close></span></button>
        </div>
        <div class="pp-body" id="ppBody">
          <p class="pp-empty">กำลังโหลด…</p>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    document.getElementById("ppCloseBtn").addEventListener("click", close);

    const reasonOverlay = document.createElement("div");
    reasonOverlay.id = "ppReasonOverlay";
    reasonOverlay.className = "pp-overlay";
    reasonOverlay.setAttribute("role", "dialog");
    reasonOverlay.setAttribute("aria-modal", "true");
    reasonOverlay.innerHTML = `
      <div class="pp-sheet">
        <div class="pp-handle"></div>
        <div class="pp-header">
          <h3><span class=gicon-warning></span> รายงานผู้เล่น</h3>
          <button class="pp-close" id="ppReasonCloseBtn" title="ปิด"><span class=gicon-close></span></button>
        </div>
        <div class="pp-body">
          <p class="pp-report-hint" id="ppReasonTargetHint"></p>
          <div class="pp-reason-list" id="ppReasonList"></div>
          <textarea id="ppReportDetails" maxlength="500" placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)"></textarea>
          <div class="pp-actions">
            <button type="button" class="pp-report-btn" id="ppSubmitReportBtn"><span class=gicon-warning></span> ส่งรายงาน</button>
          </div>
          <p class="pp-report-hint">ผู้ถูกรายงานจะไม่เห็นว่าใครเป็นคนรายงาน — ทีมงานจะตรวจสอบและดำเนินการหากพบว่าผิดจริง</p>
        </div>
      </div>
    `;
    document.body.appendChild(reasonOverlay);
    reasonOverlay.addEventListener("click", (e) => { if (e.target === reasonOverlay) closeReasonSheet(); });
    document.getElementById("ppReasonCloseBtn").addEventListener("click", closeReasonSheet);
    document.getElementById("ppSubmitReportBtn").addEventListener("click", submitReport);
  }

  function ensureBuilt() {
    injectStyles();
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

    const profile = await GameAPI.fetchPlayerProfile(playerId);
    if (!profile || profile.error) {
      document.getElementById("ppBody").innerHTML = `<p class="pp-empty">${escapeHtml(profile?.error || "โหลดโปรไฟล์ไม่สำเร็จ")}</p>`;
      return;
    }
    _currentProfile = profile;
    render();
  }

  function close() {
    const overlay = document.getElementById("ppOverlay");
    if (overlay) overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  // ------------------------------------------------------------------ report sheet
  async function openReasonSheet() {
    if (!_currentProfile) return;
    if (!_reasons) _reasons = await GameAPI.fetchReportReasons();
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
