(function () {
  "use strict";

  const POLL_INTERVAL_MS = 45000; // เช็คจดหมายใหม่เป็นระยะระหว่างเปิดหน้าค้างไว้

  const BAG_LABELS = {
    memoryRare: "ความทรงจำ Rare", memoryEpic: "ความทรงจำ Epic",
    memoryLegendary: "ความทรงจำ Legendary", memoryMythical: "ความทรงจำ Mythical",
    memoryCosmic: "ความทรงจำ Cosmic", shardGray: "ชาร์ดเทา", shardBlue: "ชาร์ดน้ำเงิน",
    shardPurple: "ชาร์ดม่วง", shardGold: "ชาร์ดทอง", shardRed: "ชาร์ดแดง", shardSky: "ชาร์ดฟ้า",
  };

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function fmtMailDate(iso) {
    try {
      return new Date(iso).toLocaleString("th-TH", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    } catch { return ""; }
  }


  function buildModal() {
    const overlay = document.createElement("div");
    overlay.id = "mailFabOverlay";
    overlay.className = "mail-fab-overlay";

    const modal = document.createElement("div");
    modal.className = "mail-fab-modal";
    modal.addEventListener("click", (e) => e.stopPropagation());

    modal.append(document.getElementById("mail-view").content.cloneNode(true));

    overlay.appendChild(modal);
    overlay.addEventListener("click", () => closeModal());

    function openModal() { overlay.classList.add("open"); }
    function closeModal() {
      overlay.classList.remove("open");
      refreshBadge();
    }

    modal.querySelector("#mailFabCloseBtn").addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("open")) closeModal();
    });

    overlay._open = openModal;
    overlay._close = closeModal;
    return overlay;
  }

  async function refreshBadge() {
    if (!GameAPI.isLoggedIn()) return;
    const mail = await GameAPI.fetchMailbox();
    const unread = mail.filter((m) => !m.read).length;
    const dot = document.querySelector("#mast .mail");
    if (dot) dot.classList.toggle("has-rewards", unread > 0);
  }

  async function openList() {
    const overlay = document.getElementById("mailFabOverlay");
    overlay._open();
    document.getElementById("mailFabListView").hidden = false;
    document.getElementById("mailFabDetailView").hidden = true;
    const listEl = document.getElementById("mailFabListView");
    listEl.innerHTML = '<div class="mail-fab-empty">กำลังโหลด…</div>';

    const mail = await GameAPI.fetchMailbox();
    if (mail.length === 0) {
      listEl.innerHTML = '<div class="mail-fab-empty">ไม่มีจดหมายในขณะนี้</div>';
      return;
    }
    listEl.innerHTML = "";
    for (const m of mail) {
      const card = document.createElement("div");
      card.className = "mail-fab-card" + (m.read ? "" : " unread");

      const tags = [];
      if (m.hasReward) tags.push(`<span class="mail-fab-tag${m.claimed ? " claimed" : ""}">${m.claimed ? "<span class=gicon-check></span> รับแล้ว" : "<span class=gicon-gift></span> มีของแนบ"}</span>`);

      card.innerHTML = `
        <button type="button" class="mail-fab-card-main" data-id="${m.id}">
          <div class="mail-fab-card-top">
            <span class="mail-dot-sm ${m.read ? "read" : ""}"></span>
            <span class="mail-fab-subject">${escapeHtml(m.subject)}</span>
          </div>
          <div class="mail-fab-meta">${fmtMailDate(m.createdAt)}</div>
          ${tags.length ? `<div class="mail-fab-tags">${tags.join("")}</div>` : ""}
        </button>
        <button type="button" class="mail-fab-del" data-id="${m.id}" aria-label="ลบจดหมาย" title="ลบจดหมาย"><span class=gicon-trash></span></button>
      `;
      card.querySelector(".mail-fab-card-main").addEventListener("click", () => openDetail(m.id));
      card.querySelector(".mail-fab-del").addEventListener("click", () => confirmAndDelete(m, () => openList()));
      listEl.appendChild(card);
    }
  }

  async function confirmAndDelete(mail, onDone) {
    const hasUnclaimedReward = mail.hasReward && !mail.claimed;
    const msg = hasUnclaimedReward
      ? "จดหมายนี้ยังมีของรางวัลที่ยังไม่ได้รับ ลบทิ้งจะเสียของรางวัลนี้ไปถาวร ยืนยันลบหรือไม่?"
      : "ลบจดหมายฉบับนี้หรือไม่?";
    const ok = await uiConfirm(msg);
    if (!ok) return;

    const result = await GameAPI.deleteMail(mail.id);
    if (result?.ok) {
      onDone();
      refreshBadge();
    } else {
      const errMsg = result?.error || "ลบจดหมายไม่สำเร็จ ลองใหม่อีกครั้ง";
      uiAlert(errMsg);
    }
  }

  const claimedActions = `<span class="mail-fab-claimed-label"><span class=gicon-check></span> รับแล้ว</span><button type="button" class="mail-fab-del" id="mailFabClaimedDelBtn" aria-label="ลบจดหมาย" title="ลบจดหมาย"><span class=gicon-trash></span></button>`;

  async function openDetail(mailId) {
    document.getElementById("mailFabListView").hidden = true;
    const detailEl = document.getElementById("mailFabDetailView");
    detailEl.hidden = false;
    detailEl.innerHTML = '<div class="mail-fab-empty">กำลังโหลด…</div>';

    const mail = await GameAPI.fetchMailDetail(mailId);
    if (!mail) { detailEl.innerHTML = '<div class="mail-fab-empty">โหลดจดหมายไม่สำเร็จ</div>'; return; }

    let rewardHtml = "";
    if (mail.reward) {
      const parts = [];
      if (mail.reward.money > 0) parts.push(`<span class=gicon-coin></span> ${mail.reward.money}`);
      if (mail.reward.bagKey) parts.push(`${typeof itemIconHTML === "function" ? itemIconHTML(mail.reward.bagKey) : ""}${BAG_LABELS[mail.reward.bagKey] || mail.reward.bagKey} × ${mail.reward.bagQty}`);
      if (mail.reward.card) parts.push(`${window.unitThumbnail?.(mail.reward.card) || ""} ${escapeHtml(mail.reward.card.name)} (${escapeHtml(mail.reward.card.rarity)})`);
      if (mail.reward.equip) parts.push(`<span class=gicon-sword></span> ${escapeHtml(mail.reward.equip.name)} (${escapeHtml(mail.reward.equip.rarity)})`);

      rewardHtml = `
        <div class="mail-fab-reward-box">
          <span>${parts.join(" · ")}</span>
          <div class="mail-fab-reward-actions">
            ${mail.claimed
              ? claimedActions
              : `<button type="button" class="mail-fab-claim-btn" id="mailFabClaimBtn">รับไอเทม</button>`}
          </div>
        </div>`;
    }

    // Keep even a long announcement readable when the sheet is paged.
    const lines = (String(mail.body || "").match(/[\s\S]{1,75}/gu) || [])
      .map((part) => `<span>${escapeHtml(part)}</span>`).join("");
    detailEl.innerHTML = `
      <button type="button" class="mail-fab-back" id="mailFabBackBtn"><span class=gicon-arrow-left></span> กลับ</button>
      <div class="mail-fab-detail-subject">${escapeHtml(mail.subject)}</div>
      <div class="mail-fab-detail-meta">${fmtMailDate(mail.createdAt)}</div>
      <div class="mail-fab-detail-body">${lines}</div>
      ${rewardHtml}
      ${!mail.reward ? `<button type="button" class="mail-fab-detail-del" id="mailFabPlainDelBtn"><span class=gicon-trash></span> ลบจดหมายนี้</button>` : ""}
    `;

    document.getElementById("mailFabBackBtn").addEventListener("click", () => { openList(); });

    const claimBtn = document.getElementById("mailFabClaimBtn");
    if (claimBtn) {
      claimBtn.addEventListener("click", async () => {
        claimBtn.disabled = true;
        claimBtn.textContent = "กำลังรับ…";
        const result = await GameAPI.claimMail(mailId);
        if (result?.ok) {
          const actions = claimBtn.parentElement;
          if (claimBtn.isConnected) {
            actions.innerHTML = claimedActions;
            actions.querySelector("#mailFabClaimedDelBtn").onclick = deleteClaimed;
          }
          GameUpdates.reward(result, mail.reward, actions);
        } else {
          const errMsg = result?.error || "รับไอเทมไม่สำเร็จ ลองใหม่อีกครั้ง";
          uiAlert(errMsg);
          claimBtn.disabled = false;
          claimBtn.textContent = "รับไอเทม";
        }
      });
    }

    const deleteClaimed = () => confirmAndDelete({ id: mailId, hasReward: true, claimed: true }, openList);
    const claimedDelBtn = document.getElementById("mailFabClaimedDelBtn");
    if (claimedDelBtn) {
      claimedDelBtn.addEventListener("click", deleteClaimed);
    }
    const plainDelBtn = document.getElementById("mailFabPlainDelBtn");
    if (plainDelBtn) {
      plainDelBtn.addEventListener("click", () => confirmAndDelete({ id: mailId, hasReward: false, claimed: false }, () => openList()));
    }
  }

  window.openMail = openList;
  function init() {
    document.documentElement.appendChild(buildModal());
    refreshBadge();
    setInterval(() => { if (!document.hidden) refreshBadge(); }, POLL_INTERVAL_MS);

    // เผื่อหน้าที่ auth-ui.js เด้ง login แล้ว reload ทีหลัง / ล็อกอินสำเร็จหลังโหลดหน้า
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refreshBadge();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
