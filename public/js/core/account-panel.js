// Account, avatar and badge dialogs share the player header.
(function () {
  "use strict";

  const BADGE_CATEGORY_LABELS = {
    stage: "<span class=gicon-battle></span> ด่านเนื้อเรื่อง", inf: "<span class=gicon-infinity></span> โหมดไม่สิ้นสุด", guild: "<span class=gicon-castle></span> กิลด์",
    boss: "<span class=gicon-dragon></span> บอสกิลด์", donate: "<span class=gicon-coin></span> การบริจาคกิลด์", rank: "<span class=gicon-trophy></span> ลีดเดอร์บอร์ด",
    login: "<span class=gicon-quest-daily></span> ล็อกอิน", playtime: "<span class=gicon-clock></span> เวลาเล่น",
  };
  const BADGE_CATEGORY_ORDER = ["stage", "inf", "guild", "boss", "donate", "rank", "login", "playtime"];
  const FRAME_CATEGORY_LABELS = { ...BADGE_CATEGORY_LABELS, guild_shop: "<span class=gicon-cart></span> ร้านค้ากิลด์" };
  const FRAME_CATEGORY_ORDER = [...BADGE_CATEGORY_ORDER, "guild_shop"];

  function tierRarityClass(tier) {
    return tier >= 4 ? "rarity-Mythical" : tier === 3 ? "rarity-Legendary" : tier === 2 ? "rarity-Epic" : "rarity-Rare";
  }

  // ---------------------------------------------------------------- helpers เปิด/ปิดป๊อปอัป
  function openOverlay(el) {
    el.classList.add("open");
    el.querySelector(".acctp-body").scrollTop = 0;
  }
  function closeOverlay(el) { el.classList.remove("open"); }

  function openAccountPopup(state) {
    openOverlay(document.getElementById("acctpOverlay"));
    renderAccountPage(state);
  }
  function closeAccountPopup() {
    closeOverlay(document.getElementById("acctpOverlay"));
  }

  function openCosmeticsPopup() {
    if (!window.GameAPI || !GameAPI.isLoggedIn || !GameAPI.isLoggedIn()) return;
    openOverlay(document.getElementById("acctCosmeticsOverlay"));
    switchCosTab("avatar");
    if (_cosmeticsState) renderCosmeticsOptions();
    else loadAndRenderCosmetics();
  }
  function closeCosmeticsPopup() { closeOverlay(document.getElementById("acctCosmeticsOverlay")); }
  function switchCosTab(tab) {
    const panel = document.getElementById(tab === 'avatar' ? 'acctCosTabAvatar' : 'acctCosTabFrame');
    if (panel.hidden) GameUpdates.slideIn(panel, tab === 'avatar' ? -1 : 1);
    document.getElementById("acctCosTabAvatar").hidden = tab !== "avatar";
    document.getElementById("acctCosTabFrame").hidden = tab !== "frame";
    document.querySelector("#acctCosmeticsOverlay .acctp-body").scrollTop = 0;
    document.getElementById("acctTabAvatar").classList.toggle("active", tab === "avatar");
    document.getElementById("acctTabFrame").classList.toggle("active", tab === "frame");
  }

  function openBadgePopup() {
    if (!window.GameAPI || !GameAPI.isLoggedIn || !GameAPI.isLoggedIn()) return;
    openOverlay(document.getElementById("acctBadgeOverlay"));
    if (!_badgeState) loadAndRenderBadges();
  }
  function closeBadgePopup() { closeOverlay(document.getElementById("acctBadgeOverlay")); }

  // ---------------------------------------------------------------- ค่า state
  let _badgeState = null;
  let _cosmeticsState = null;

  function setStatusPill(text, tone) {
    const pill = document.getElementById("acctStatusPill");
    pill.classList.remove("status-warn", "status-bad");
    if (tone) pill.classList.add(tone);
    document.getElementById("acctStatusText2").innerHTML = text;
  }

  function renderAcctBagRows(bag) {
    const mount = document.getElementById("acctBag");
    if (!mount || typeof BAG_DISPLAY_ITEMS === "undefined") return;
    mount.innerHTML = BAG_DISPLAY_ITEMS.map((item) => {
      const acctId = "acct" + item.id.charAt(0).toUpperCase() + item.id.slice(1);
      const icon = typeof itemIconHTML === "function" ? itemIconHTML(item.id) : "";
      return `<div class="acct-row"><span class="label">${icon}${item.label}</span><span class="value" id="${acctId}">${Number(bag[item.id] || 0)}</span></div>`;
    }).join("");
  }

  function renderAcctTeam({ deck, teamSets }) {
    const grid = document.getElementById("acctTeamGrid");
    const teams = teamSets.filter(team => team.indexes.length);
    document.getElementById("acctTeamEmptyHint").hidden = teams.length > 0;
    GameUpdates.patch(grid, teams.map((d) => {
      const cards = d.indexes.map(id => deck.find(c => c.id === id)).filter(Boolean);

      const cardsHTML = cards.length > 0
        ? cards.map((card, i) => {
            const stars = typeof getStarsDisplay === "function" ? getStarsDisplay(card.stars || 1, card.maxed) : "<span class=gicon-star></span>".repeat(card.stars || 1);
            return `<div class="acct-team-chip rarity-${card.rarity || "Common"}">
              <span class="order">${i + 1}</span>
              ${unitThumbnail(card)}<div class="name">${card.name || "-"}</div>
              <div class="stars">${stars}</div>
            </div>`;
          }).join("")
        : `<p class="acct-team-deck-empty">ยังไม่มีการ์ดในเด็คนี้</p>`;

      return `<div class="acct-team-deck">
        <div class="acct-team-deck-name">${GameArt.text(d.name || "เด็ค").replace(/</g, "&lt;")}</div>
        <div class="acct-team-grid">${cardsHTML}</div>
      </div>`;
    }).join(""));
  }

  async function renderAccountPage(state) {
    const loggedIn = window.GameAPI && GameAPI.isLoggedIn && GameAPI.isLoggedIn();
    document.getElementById("acctUpgradeBtn").hidden = !(loggedIn && GameAPI.isGuest());
    document.getElementById("acctLoginBtn").hidden = loggedIn;
    document.getElementById("acctLogoutBtn").hidden = !loggedIn;
    document.getElementById("acctSwitchBtn").hidden = !(loggedIn && !GameAPI.isGuest());
    document.getElementById("acctRenameBtn").hidden = !(loggedIn && !GameAPI.isGuest());
    document.getElementById("acctLoggedOutMsg").hidden = loggedIn;
    document.getElementById("acctEconomyPanel").hidden = !loggedIn;
    document.getElementById("acctTeamPanel").hidden = !loggedIn;
    document.getElementById("acctMailboxHint").hidden = !loggedIn;
    document.getElementById("acctPublicIdWrap").hidden = !loggedIn;

    if (!loggedIn) {
      document.getElementById("acctUsername").textContent = "-";
      setStatusPill("ยังไม่ได้เข้าสู่ระบบ");
      document.getElementById("acctEquippedBadges").innerHTML = "";
      document.getElementById("acctNoBadgesHint").hidden = true;
      const ring = document.getElementById("acctAvatarRing");
      GameUpdates.patch(ring, avatarMarkup());
      _cosmeticsState = null;
      return;
    }

    const username = localStorage.getItem("username") || "-";
    document.getElementById("acctUsername").textContent = GameArt.text(username);
    setStatusPill("เข้าสู่ระบบแล้ว <span class=gicon-check-circle></span>");

    // The shell already owns the inventory and the selected teams.
    document.getElementById("acctMoney").textContent = state.money.toLocaleString("en-US");
    document.getElementById("acctDeckCount").textContent = state.deck.length;
    document.getElementById("acctEquipCount").textContent = state.equip_bag.length;
    renderAcctBagRows(state.bag);
    renderAcctTeam(state);
    loadAndRenderBadges();

    const me = await GameAPI.refreshMe();
    document.getElementById("acctPublicId").textContent = me?.publicId || localStorage.getItem("publicId") || "-";
    let statusHtml = "เข้าสู่ระบบแล้ว <span class=gicon-check-circle></span>";
    if (me?.status && me.status !== "active") {
      const bad = me.status === "suspended";
      statusHtml = bad ? "<span class=gicon-warning></span> บัญชีถูกระงับการใช้งาน" : "<span class=gicon-block></span> บัญชีถูกแบน";
      setStatusPill(statusHtml, bad ? "status-warn" : "status-bad");
    }
  }

  async function loadAndRenderBadges() {
    const data = await GameAPI.fetchBadges();
    if (!data || !Array.isArray(data.badges)) return;
    _badgeState = data;
    renderEquippedBadgeTags();
    renderBadgeCategories();
  }

  function renderEquippedBadgeTags() {
    const mount = document.getElementById("acctEquippedBadges");
    if (!_badgeState) return;
    const max = _badgeState.maxEquipped || 3;
    const equippedBadges = _badgeState.equipped
      .map((key) => _badgeState.badges.find((b) => b.key === key))
      .filter(Boolean);
    const slots = Array.from({ length: max }, (_, i) => {
      const b = equippedBadges[i];
      if (b) return `<span class="acct-badge-slot filled ${tierRarityClass(b.tier)}" title="${b.desc}">${GameArt.badge(b.icon)} ${b.name}</span>`;
      return `<span class="acct-badge-slot">+ ตรา</span>`;
    });
    GameUpdates.patch(mount, slots.join(""));
  }

  function renderBadgeCategories() {
    const mount = document.getElementById("acctBadgeCategories");
    if (!_badgeState) return;
    const max = _badgeState.maxEquipped || 3;
    document.getElementById("acctBadgeMax").textContent = max;
    document.getElementById("acctBadgeMax2").textContent = max;
    document.getElementById("acctBadgeCount").textContent = _badgeState.equipped.length;

    GameUpdates.patch(mount, BADGE_CATEGORY_ORDER.map((cat) => {
      const badgesInCat = _badgeState.badges.filter((b) => b.category === cat).sort((a, b) => a.tier - b.tier);
      if (badgesInCat.length === 0) return "";
      const cards = badgesInCat.map((b) => {
        const isEquipped = _badgeState.equipped.includes(b.key);
        const cls = ["acct-badge-card", tierRarityClass(b.tier), b.unlocked ? "" : "locked", isEquipped ? "equipped" : ""].filter(Boolean).join(" ");
        return `<div class="${cls}" data-key="${b.key}">
          ${isEquipped ? '<div class="equipped-check"><span class=gicon-check></span></div>' : ""}
          <div class="icon">${b.unlocked ? GameArt.badge(b.icon) : "<span class=gicon-lock></span>"}</div>
          <div class="name">${b.name}</div>
          <div class="desc">${b.desc}</div>
        </div>`;
      }).join("");
      return `<div class="acct-badge-category">
        <div class="acct-badge-category-label">${BADGE_CATEGORY_LABELS[cat] || cat}</div>
        <div class="acct-badge-grid">${cards}</div>
      </div>`;
    }).join(""));
    mount.onclick = (event) => {
      const card = event.target.closest(".acct-badge-card");
      if (card) toggleBadge(card.dataset.key);
    };
  }

  async function toggleBadge(key) {
    if (!_badgeState) return;
    const badge = _badgeState.badges.find((b) => b.key === key);
    if (!badge || !badge.unlocked) return;

    const already = _badgeState.equipped.includes(key);
    let next;
    if (already) {
      next = _badgeState.equipped.filter((k) => k !== key);
    } else {
      if (_badgeState.equipped.length >= (_badgeState.maxEquipped || 3)) {
        alert(`โชว์ได้สูงสุด ${_badgeState.maxEquipped || 3} เหรียญ — ถอดอันอื่นก่อนนะ`);
        return;
      }
      next = [..._badgeState.equipped, key];
    }

    const result = await GameAPI.setEquippedBadges(next);
    if (result?.error) { alert(result.error); return; }
    _badgeState.equipped = result.equipped;
    renderEquippedBadgeTags();
    document.getElementById("acctBadgeCount").textContent = result.equipped.length;
    markEquipped("#acctBadgeCategories .acct-badge-card", result.equipped);
  }

  async function loadAndRenderCosmetics() {
    const data = await GameAPI.fetchCosmetics();
    if (!data) return;
    _cosmeticsState = data;
    applyAvatarRing();
    if (document.getElementById("acctCosmeticsOverlay").classList.contains("open")) renderCosmeticsOptions();
  }

  function renderCosmeticsOptions() {
    renderAvatarGrid();
    renderFrameGrid();
  }

  // Show only this account's last confirmed art while the server checks unlocks.
  function cachedArt() {
    const saved = localStorage.getItem('playerArt');
    if (!saved) return '';
    const [id, avatarKey, frameKey] = saved.split('|');
    if (id !== localStorage.getItem('playerId')) return '';
    const hero = avatarKey?.startsWith('h') && GameArt.preview(avatarKey, 'unit-thumb');
    return (hero || GameArt.symbol(avatarKey, 'unit-thumb')) + GameArt.frame(frameKey);
  }

  function applyAvatarRing() {
    if (!_cosmeticsState) return;
    const ring = document.getElementById("acctAvatarRing");
    const avatar = _cosmeticsState.avatar.catalog.find((a) => a.key === _cosmeticsState.avatar.current);
    const frame = _cosmeticsState.frames.catalog.find((f) => f.key === _cosmeticsState.frames.equipped);
    const html = avatarMarkup(avatar) + GameArt.frame(frame?.key);
    GameUpdates.patch(ring, html);
    GameUpdates.patch(document.getElementById('playerArt'), html);
    try {
      localStorage.setItem('playerArt', [localStorage.getItem('playerId'), avatar?.key, frame?.key].join('|'));
    } catch { /* Artwork remains usable if storage is full. */ }
    document.getElementById("acctFrameEquippedName").textContent = frame ? frame.name : "ไม่มี";
  }

  function renderAvatarGrid() {
    const mount = document.getElementById("acctAvatarGrid");
    if (!_cosmeticsState) return;
    GameUpdates.patch(mount, _cosmeticsState.avatar.catalog.map((a) => {
      const selected = a.key === _cosmeticsState.avatar.current;
      return `<div class="acct-avatar-option${selected ? " selected" : ""}" data-key="${a.key}" title="${a.name}">${avatarMarkup(a)}</div>`;
    }).join(""));
    mount.onclick = (event) => {
      const card = event.target.closest(".acct-avatar-option");
      if (card) toggleAvatar(card.dataset.key);
    };
  }

  function markEquipped(selector, equipped) {
    for (const card of document.querySelectorAll(selector)) {
      const active = equipped.includes(card.dataset.key);
      if (card.classList.contains("equipped") === active) continue;
      card.classList.toggle("equipped", active);
      if (active) {
        card.insertAdjacentHTML("afterbegin", '<div class="equipped-check"><span class=gicon-check></span></div>');
        GameUpdates.pulse(card);
      } else card.querySelector(".equipped-check")?.remove();
    }
  }

  async function toggleAvatar(key) {
    if (!_cosmeticsState || key === _cosmeticsState.avatar.current) return;
    const result = await GameAPI.setAvatar(key);
    if (!result || result.error) { uiAlert(result?.error || "เชื่อมต่อไม่ได้"); return; }
    _cosmeticsState.avatar.current = key;
    applyAvatarRing();
    for (const card of document.querySelectorAll("#acctAvatarGrid .acct-avatar-option")) {
      card.classList.toggle("selected", card.dataset.key === key);
      if (card.dataset.key === key) GameUpdates.pulse(card);
    }
  }

  function renderFrameGrid() {
    const mount = document.getElementById("acctFrameGrid");
    if (!_cosmeticsState) return;
    const cards = FRAME_CATEGORY_ORDER.flatMap((cat) => {
      const framesInCat = _cosmeticsState.frames.catalog.filter((f) => f.category === cat);
      return framesInCat.map((f) => ({ ...f, categoryLabel: FRAME_CATEGORY_LABELS[cat] || cat }));
    });

    GameUpdates.patch(mount, cards.map((f) => {
      const isEquipped = _cosmeticsState.frames.equipped === f.key;
      const rarityCls = tierRarityClass(f.tier);
      const cls = ["acct-badge-card", "acct-frame-card", rarityCls, f.unlocked ? "" : "locked", isEquipped ? "equipped" : ""].filter(Boolean).join(" ");
      return `<div class="${cls}" data-key="${f.key}">
        ${isEquipped ? '<div class="equipped-check"><span class=gicon-check></span></div>' : ""}
        ${f.unlocked ? "" : '<span class="gicon-lock" role="img" aria-label="ยังไม่ปลดล็อก"></span>'}
        <div class="frame-preview-ring frame-fx">${GameArt.frame(f.key)}</div>
        <div class="name">${f.name}</div>
        <div class="desc">${f.unlocked ? f.desc : (f.source === "guild_shop" ? "ซื้อได้ที่ร้านค้ากิลด์" : f.desc)}</div>
        <div class="source-tag">${f.categoryLabel}</div>
      </div>`;
    }).join(""));
    mount.onclick = (event) => {
      const card = event.target.closest(".acct-frame-card");
      if (card) toggleFrame(card.dataset.key);
    };
  }

  async function toggleFrame(key) {
    if (!_cosmeticsState) return;
    const frame = _cosmeticsState.frames.catalog.find((f) => f.key === key);
    if (!frame || !frame.unlocked) return;

    const already = _cosmeticsState.frames.equipped === key;
    const next = already ? null : key;
    const result = await GameAPI.setEquippedFrame(next);
    if (result?.error) { alert(result.error); return; }
    _cosmeticsState.frames.equipped = result.equipped;
    applyAvatarRing();
    markEquipped("#acctFrameGrid .acct-frame-card", [result.equipped]);
  }

  // ---------------------------------------------------------------- ผูกอีเวนต์ทั้งหมด
  function wireEvents() {
    document.getElementById("acctpCloseBtn").addEventListener("click", closeAccountPopup);
    document.getElementById("acctpOverlay").addEventListener("click", (e) => {
      if (e.target === e.currentTarget) closeAccountPopup();
    });

    document.getElementById("acctPublicId").addEventListener("click", async () => {
      const id = document.getElementById("acctPublicId").textContent.trim();
      if (!id || id === "-") return;
      try {
        await navigator.clipboard.writeText(id);
      } catch (err) {
        await uiPrompt("คัดลอก ID นี้ (Ctrl+C แล้วปิด):", id);
        return;
      }
      const hint = document.getElementById("acctCopiedHint");
      hint.classList.add("show");
      clearTimeout(hint._t);
      hint._t = setTimeout(() => hint.classList.remove("show"), 1500);
    });

    document.getElementById("acctUpgradeBtn").addEventListener("click", async () => {
      const name = (await uiPrompt("ตั้งชื่อผู้เล่นเพื่อเก็บความคืบหน้า (2–32 ตัวอักษร)", ""))?.trim();
      if (!name) return;
      if (name.length < 2 || name.length > 32) return uiAlert("กรุณาใส่ชื่อ 2–32 ตัวอักษร");
      const pin = await uiPrompt("ตั้ง PIN สำหรับเข้าสู่ระบบครั้งถัดไป (ตัวเลข 4–8 หลัก)", "", true);
      if (!pin) return;
      if (!/^[0-9]{4,8}$/.test(pin)) return uiAlert("กรุณาใส่ตัวเลข 4–8 หลัก");
      const result = await GameAPI.upgradeGuestAccount(name, pin);
      if (!result || result.error) return uiAlert(result?.error || "เชื่อมต่อไม่ได้ กรุณาลองใหม่");
      location.reload();
    });

    document.getElementById("acctLoginBtn").addEventListener("click", () => {
      if (window.AuthUI) AuthUI.showModal();
    });

    document.getElementById("acctLogoutBtn").addEventListener("click", async () => {
      if (!(await uiConfirm(GameAPI.isGuest() ? "ออกจากบัญชีชั่วคราวแล้วจะเข้าอีกไม่ได้ หากต้องการเก็บข้อมูล โปรดผูกบัญชีก่อน ยืนยันออกจากระบบ?" : "ออกจากระบบ?"))) return;
      GameAPI.logout();
      location.reload();
    });

    document.getElementById("acctSwitchBtn").addEventListener("click", async () => {
      if (!(await uiConfirm("สลับไปบัญชีอื่น? (จะออกจากระบบบัญชีปัจจุบันก่อน)"))) return;
      GameAPI.logout();
      location.reload();
    });

    document.getElementById("acctRenameBtn").addEventListener("click", async () => {
      const current = localStorage.getItem("username") || "";
      const next = await uiPrompt("ตั้งชื่อผู้เล่นใหม่ (2-32 ตัวอักษร):", current);
      if (next === null) return;
      const trimmed = next.trim();
      if (trimmed.length < 2 || trimmed.length > 32) { alert("ชื่อต้องยาว 2-32 ตัวอักษร"); return; }
      if (trimmed === current) return;

      const result = await GameAPI.updateUsername(trimmed);
      if (result?.username) {
        document.getElementById("acctUsername").textContent = GameArt.text(result.username);
        const identity = document.querySelector("#mast .identity > span");
        if (identity) identity.textContent = GameArt.text(result.username);
        alert("เปลี่ยนชื่อสำเร็จ!");
      } else {
        alert(result?.error === "username already taken" ? "ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่น" : (result?.error || "เปลี่ยนชื่อไม่สำเร็จ ลองใหม่อีกครั้ง"));
      }
    });

    document.getElementById("acctAvatarRing").addEventListener("click", openCosmeticsPopup);
    document.getElementById("acctCosmeticsCloseBtn").addEventListener("click", closeCosmeticsPopup);
    document.getElementById("acctCosmeticsOverlay").addEventListener("click", (e) => {
      if (e.target === e.currentTarget) closeCosmeticsPopup();
    });
    document.getElementById("acctTabAvatar").addEventListener("click", () => switchCosTab("avatar"));
    document.getElementById("acctTabFrame").addEventListener("click", () => switchCosTab("frame"));

    document.getElementById("acctEquippedBadges").addEventListener("click", openBadgePopup);
    document.getElementById("acctNoBadgesHint").addEventListener("click", openBadgePopup);
    document.getElementById("acctBadgeCloseBtn").addEventListener("click", closeBadgePopup);
    document.getElementById("acctBadgeOverlay").addEventListener("click", (e) => {
      if (e.target === e.currentTarget) closeBadgePopup();
    });
  }

  // ---------------------------------------------------------------- init
  function init() {
    wireEvents();
    const loggedIn = GameAPI.isLoggedIn();
    if (loggedIn) {
      const art = cachedArt();
      if (art) GameUpdates.patch(document.getElementById('acctAvatarRing'), art);
      loadAndRenderCosmetics();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
  window.AccountPanel = { open: openAccountPopup, close: closeAccountPopup, cachedArt };
})();
