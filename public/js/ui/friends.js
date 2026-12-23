import { skillIcon } from './skills.js';
import { esc as escapeHtml, state } from './shared.js';

export function friends({ root, byId, every }) {
  function statusPill(status) {
    if (status === 'friends')
      return '<span class="friend-status-pill"><span class=gicon-check></span> เพื่อนกันแล้ว</span>';
    if (status === 'request_sent')
      return '<span class="friend-status-pill"><span class=gicon-hourglass></span> รอตอบรับ</span>';
    return '';
  }

  // ---- Helper / assist character system ----
  const RARITY_ORDER = { Common: 1, Rare: 2, Epic: 3, Legendary: 4, Mythical: 5, Cosmic: 6 };

  function fmtRemaining(iso) {
    const ms = new Date(iso).getTime() - Date.now();
    if (ms <= 0) return null;
    const totalMin = Math.ceil(ms / 60000);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    if (h <= 0) return `${m} นาที`;
    return `${h} ชม. ${m} นาที`;
  }

  function helperPreviewHtml(card) {
    if (!card) return '';
    const cardStars = card.stars || 1;
    const stars =
      cardStars <= 5
        ? '<span class=gicon-star></span>'.repeat(cardStars)
        : (() => {
            const tier = Math.min(cardStars, 8);
            const starCount = tier - 5;
            return (
              `<span class="rank-badge rank-badge-${tier}"><span class=rb-wing-l></span>` +
              '<span class=rb-star></span>'.repeat(starCount) +
              `<span class=rb-wing-r></span></span>`
            );
          })();
    const stats = getRenderStats(card);
    return `
      ${unitThumbnail(card)}<div class="helper-name">${escapeHtml(card.name)} <span class="helper-rarity">(${escapeHtml(card.rarity || '')})</span></div>
      <div class="helper-stats">${stars} Lv.${escapeHtml(String(card.level ?? 1))} · HP ${stats.hp} · ATK ${stats.atk} · DEF ${stats.def} · ${skillIcon(card.skill)}</div>
    `;
  }

  async function renderMyHelper() {
    const mount = byId('myHelperMount');
    if (!mount.children.length) mount.innerHTML = '<div class="helper-none">กำลังโหลด…</div>';
    const data = await GameAPI.fetchMyHelper();
    if (!data || !data.card) {
      GameUpdates.patch(mount, `
        <div class="helper-none">ยังไม่ได้ตั้งตัวช่วยเหลือ</div>
        <button type="button" class="set-helper-btn" id="openHelperPickerBtn"><span class=gicon-plus></span> ตั้งตัวช่วยเหลือ</button>
      `);
    } else {
      GameUpdates.patch(mount, `
        <div class="helper-card">
          <div class="friend-helper-info">${helperPreviewHtml(data.card)}</div>
          <div class="friend-actions">
            <button type="button" class="change-helper-btn" id="openHelperPickerBtn"><span class=gicon-refresh></span> เปลี่ยน</button>
            <button type="button" class="remove-friend-btn" id="clearHelperBtn"><span class=gicon-close></span> ยกเลิก</button>
          </div>
        </div>
      `);
      byId('clearHelperBtn').onclick = async () => {
        if (!(await uiConfirm('ยกเลิกการตั้งตัวช่วยเหลือ? เพื่อนจะขอยืมตัวนี้ไม่ได้อีก'))) return;
        const result = await GameAPI.clearMyHelper();
        if (result?.ok) renderMyHelper();
        else alert(result?.error || 'ทำรายการไม่สำเร็จ');
      };
    }
    const openBtn = byId('openHelperPickerBtn');
    if (openBtn) openBtn.onclick = openHelperPicker;
  }

  async function openHelperPicker() {
    const overlay = byId('helperPickerOverlay');
    const list = byId('helperPickerList');
    list.innerHTML = '<div class="helper-none">กำลังโหลดเด็ค…</div>';
    overlay.classList.add('open');

    const deck = Array.isArray(state?.deck) ? [...state.deck] : [];
    // การ์ดที่ยืมมาจากเพื่อนคนอื่นตั้งเป็นตัวช่วยเหลือต่อไม่ได้ (บังคับฝั่งเซิฟด้วย)
    const lendable = deck.filter((c) => !c.borrowed);
    lendable.sort((a, b) => {
      if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
      return (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0);
    });

    if (!lendable.length) {
      list.innerHTML = '<div class="helper-none">ไม่มีการ์ดที่ตั้งเป็นตัวช่วยเหลือได้ในเด็ค</div>';
      return;
    }
    list.innerHTML = lendable
      .map(
        (c) => `
      <div class="helper-pick-item" data-card-id="${escapeHtml(c.id)}">
        <div>${helperPreviewHtml(c)}</div>
      </div>
    `,
      )
      .join('');
    list.querySelectorAll('.helper-pick-item').forEach((el) => {
      el.addEventListener('click', async () => {
        const cardId = el.dataset.cardId;
        const result = await GameAPI.setMyHelper(cardId);
        if (result?.ok) {
          overlay.classList.remove('open');
          renderMyHelper();
        } else {
          alert(result?.error || 'ตั้งตัวช่วยเหลือไม่สำเร็จ');
        }
      });
    });
  }

  byId('helperPickerCloseBtn').addEventListener('click', () => {
    byId('helperPickerOverlay').classList.remove('open');
  });

  // Shared list renderer for both the "friends" and "guildmates" helper
  // panels — same row markup and same borrow/cooldown/active-loan states,
  // just a different data source and empty-state message per panel.
  async function renderHelperList(mountId, fetchFn, emptyMsg) {
    const mount = byId(mountId);
    if (!mount.children.length) mount.innerHTML = '<div class="helper-none">กำลังโหลด…</div>';
    const list = await fetchFn();
    if (!list.length) {
      mount.innerHTML = `<div class="helper-none">${emptyMsg}</div>`;
      return;
    }
    GameUpdates.patch(mount, list
      .map((f) => {
        let actionHtml;
        if (!f.helper) {
          actionHtml = `<span class="friend-status-pill">ยังไม่ได้ตั้งตัวช่วยเหลือ</span>`;
        } else if (f.activeLoan) {
          actionHtml = `<span class="cooldown-pill" data-countdown="${escapeHtml(f.activeLoan.expiresAt)}" data-countdown-label="ใช้งานอยู่"><span class=gicon-hourglass></span> ใช้งานอยู่ ${fmtRemaining(f.activeLoan.expiresAt) || ''}</span>`;
        } else if (f.cooldownEndsAt) {
          actionHtml = `<span class="cooldown-pill" data-countdown="${escapeHtml(f.cooldownEndsAt)}" data-countdown-label="ขอได้อีกครั้งใน"><span class=gicon-clock></span> ขอได้อีกครั้งใน ${fmtRemaining(f.cooldownEndsAt) || ''}</span>`;
        } else {
          actionHtml = `<button type="button" class="borrow-btn" data-lender-id="${escapeHtml(f.friendId)}"><span class=gicon-help></span> ขอความช่วยเหลือ</button>`;
        }
        return `
        <div class="friend-helper-row" data-entry="${escapeHtml(f.friendId)}" data-friend-id="${escapeHtml(f.friendId)}">
          <div class="friend-helper-info">
            <div class="friend-name-row">
              <span class="friend-name">${escapeHtml(f.username)}</span>
              ${Presence.presenceMountHtml({ accountStatus: f.accountStatus, suspendedUntil: f.suspendedUntil, lastSeenAt: f.lastSeenAt })}
            </div>
            ${f.helper ? `<div class="friend-helper-preview">${helperPreviewHtml(f.helper)}</div>` : ''}
          </div>
          <div class="friend-actions">${actionHtml}</div>
        </div>
      `;
      })
      .join(''));
    Presence.refreshMounts(mount);
  }

  async function renderFriendsHelpers() {
    await renderHelperList(
      'friendsHelpersMount',
      GameAPI.fetchFriendsHelpers,
      'ยังไม่มีเพื่อน ลองเพิ่มเพื่อนก่อนด้านล่าง',
    );
  }

  async function renderGuildmatesHelpers() {
    await renderHelperList(
      'guildmatesHelpersMount',
      GameAPI.fetchGuildmatesHelpers,
      'ยังไม่มีคนในกิลด์ที่ขอได้ (หรือยังไม่ได้เข้ากิลด์)',
    );
  }

  function refreshCountdowns() {
    let anyExpiredFriends = false;
    let anyExpiredGuildmates = false;
    root.querySelectorAll('#friendsHelpersMount .cooldown-pill[data-countdown]').forEach((el) => {
      const remaining = fmtRemaining(el.dataset.countdown);
      if (!remaining) {
        anyExpiredFriends = true;
      } else {
        el.innerHTML = `${el.dataset.countdownLabel === 'ใช้งานอยู่' ? '<span class=gicon-hourglass></span>' : '<span class=gicon-clock></span>'} ${el.dataset.countdownLabel} ${remaining}`;
      }
    });
    root.querySelectorAll('#guildmatesHelpersMount .cooldown-pill[data-countdown]').forEach((el) => {
      const remaining = fmtRemaining(el.dataset.countdown);
      if (!remaining) {
        anyExpiredGuildmates = true;
      } else {
        el.innerHTML = `${el.dataset.countdownLabel === 'ใช้งานอยู่' ? '<span class=gicon-hourglass></span>' : '<span class=gicon-clock></span>'} ${el.dataset.countdownLabel} ${remaining}`;
      }
    });
    // refresh from server once a countdown hits zero, per panel
    if (anyExpiredFriends) renderFriendsHelpers();
    if (anyExpiredGuildmates) renderGuildmatesHelpers();
  }

  async function handleBorrowClick(e, refreshFn) {
    const btn = e.target.closest('.borrow-btn');
    if (!btn) return;
    const lenderId = btn.dataset.lenderId;
    if (!lenderId) return;
    btn.disabled = true;
    const result = await GameAPI.borrowHelper(lenderId);
    if (result?.ok) {
      window.dispatchEvent(new CustomEvent('inventory-changed', { detail: result }));
      alert(`ได้รับ ${result.card.name} มาช่วยรบแล้ว! อยู่ในเด็คได้ 12 ชม.`);
      refreshFn();
    } else {
      alert(result?.error || 'ขอความช่วยเหลือไม่สำเร็จ');
      btn.disabled = false;
    }
  }

  byId('friendsHelpersMount').addEventListener('click', (e) => handleBorrowClick(e, renderFriendsHelpers));
  byId('guildmatesHelpersMount').addEventListener('click', (e) =>
    handleBorrowClick(e, renderGuildmatesHelpers),
  );

  function renderResults(results) {
    const mount = byId('friendSearchResults');
    if (!results.length) {
      mount.innerHTML = '<div class="friend-empty">ไม่พบผู้เล่นที่ตรงกับคำค้นหา</div>';
      return;
    }
    mount.innerHTML = results
      .map((r) => {
        let actions =
          '<button type="button" class="send-request-btn"><span class=gicon-plus></span> ส่งคำขอ</button>';
        if (r.status === 'friends' || r.status === 'request_sent') {
          actions = statusPill(r.status);
        } else if (r.status === 'request_received') {
          actions = `<span class="friend-status-pill">ส่งคำขอมาแล้ว —</span>
          <button type="button" class="accept-btn quick-accept-btn" data-request-id="${escapeHtml(r.requestId)}"><span class=gicon-check-circle></span> ตอบรับ</button>`;
        }
        return `
      <div class="friend-row" data-public-id="${escapeHtml(r.publicId)}">
        <div>
          <div class="friend-name">${escapeHtml(r.username)}</div>
          <div class="friend-id">${escapeHtml(r.publicId)}</div>
        </div>
        <div class="friend-actions">${actions}</div>
      </div>`;
      })
      .join('');
  }

  async function renderIncomingRequests() {
    const mount = byId('friendsIncomingList');
    mount.innerHTML = '<div class="friend-empty">กำลังโหลด…</div>';
    const requests = await GameAPI.fetchIncomingFriendRequests();
    const badge = byId('friendRequestBadge');
    if (requests.length) {
      badge.textContent = requests.length;
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
    if (!requests.length) {
      mount.innerHTML = '<div class="friend-empty">ไม่มีคำขอเป็นเพื่อนที่รอตอบรับ</div>';
      return;
    }
    mount.innerHTML = requests
      .map(
        (r) => `
      <div class="friend-row" data-request-id="${escapeHtml(r.requestId)}">
        <div>
          <div class="friend-name">${escapeHtml(r.username)}</div>
          <div class="friend-id">${escapeHtml(r.publicId)}</div>
        </div>
        <div class="friend-actions">
          <button type="button" class="accept-btn"><span class=gicon-check-circle></span> ตอบรับ</button>
          <button type="button" class="reject-btn"><span class=gicon-close></span> ปฏิเสธ</button>
        </div>
      </div>
    `,
      )
      .join('');
  }

  async function renderSentRequests() {
    const mount = byId('friendsSentList');
    mount.innerHTML = '<div class="friend-empty">กำลังโหลด…</div>';
    const requests = await GameAPI.fetchSentFriendRequests();
    if (!requests.length) {
      mount.innerHTML = '<div class="friend-empty">ไม่มีคำขอที่ส่งไปรอตอบรับ</div>';
      return;
    }
    mount.innerHTML = requests
      .map(
        (r) => `
      <div class="friend-row" data-request-id="${escapeHtml(r.requestId)}">
        <div>
          <div class="friend-name">${escapeHtml(r.username)}</div>
          <div class="friend-id">${escapeHtml(r.publicId)}</div>
        </div>
        <div class="friend-actions">
          <span class="friend-status-pill"><span class=gicon-hourglass></span> รอตอบรับ</span>
          <button type="button" class="cancel-request-btn">ยกเลิก</button>
        </div>
      </div>
    `,
      )
      .join('');
  }

  async function renderFriendsList() {
    const mount = byId('friendsList');
    mount.innerHTML = '<div class="friend-empty">กำลังโหลด…</div>';
    const friends = await GameAPI.fetchFriends();
    byId('friendCount').textContent = friends.length;
    if (!friends.length) {
      mount.innerHTML = '<div class="friend-empty">ยังไม่มีเพื่อนเลย ลองค้นหาด้วย ID หรือชื่อด้านบน</div>';
      return;
    }
    mount.innerHTML = friends
      .map(
        (f) => `
      <div class="friend-row" data-player-id="${escapeHtml(f.playerId)}">
        <div>
          <div class="friend-name-row">
            <span class="friend-name">${escapeHtml(f.username)}</span>
            ${Presence.presenceMountHtml({ accountStatus: f.accountStatus, suspendedUntil: f.suspendedUntil, lastSeenAt: f.lastSeenAt })}
          </div>
          <div class="friend-id">${escapeHtml(f.publicId)}</div>
        </div>
        <div class="friend-actions">
          <button type="button" class="view-profile-btn"><span class=gicon-user></span> โปรไฟล์</button>
          <button type="button" class="remove-friend-btn"><span class=gicon-trash></span> ลบเพื่อน</button>
        </div>
      </div>
    `,
      )
      .join('');
    Presence.refreshMounts(mount);
  }

  async function refreshAll() {
    await Promise.all([
      renderIncomingRequests(),
      renderSentRequests(),
      renderFriendsList(),
      renderMyHelper(),
      renderFriendsHelpers(),
      renderGuildmatesHelpers(),
    ]);
  }

  async function doSearch() {
    const q = byId('friendSearchInput').value.trim();
    if (q.length < 2) {
      byId('friendSearchResults').innerHTML = '<div class="friend-empty">พิมพ์อย่างน้อย 2 ตัวอักษร</div>';
      return;
    }
    byId('friendSearchResults').innerHTML = '<div class="friend-empty">กำลังค้นหา…</div>';
    const results = await GameAPI.searchPlayers(q);
    renderResults(results);
  }

  byId('friendSearchBtn').addEventListener('click', doSearch);
  byId('friendSearchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doSearch();
  });

  // ---- ค้นหา: ส่งคำขอ / ตอบรับด่วนถ้าเขาส่งมาให้เราอยู่แล้ว ----
  byId('friendSearchResults').addEventListener('click', async (e) => {
    const sendBtn = e.target.closest('.send-request-btn');
    const quickAcceptBtn = e.target.closest('.quick-accept-btn');
    const btn = sendBtn || quickAcceptBtn;
    if (!btn) return;
    const row = btn.closest('.friend-row');
    btn.disabled = true;

    if (sendBtn) {
      const publicId = row?.dataset.publicId;
      if (!publicId) return;
      const result = await GameAPI.sendFriendRequest(publicId);
      if (result?.ok) {
        row.querySelector('.friend-actions').innerHTML = statusPill('request_sent');
        renderSentRequests();
      } else {
        alert(result?.error || 'ส่งคำขอไม่สำเร็จ ลองใหม่อีกครั้ง');
        btn.disabled = false;
      }
    } else if (quickAcceptBtn) {
      const requestId = quickAcceptBtn.dataset.requestId;
      const result = await GameAPI.acceptFriendRequest(requestId);
      if (result?.ok) {
        row.querySelector('.friend-actions').innerHTML = statusPill('friends');
        refreshAll();
      } else {
        alert(result?.error || 'ตอบรับไม่สำเร็จ ลองใหม่อีกครั้ง');
        btn.disabled = false;
      }
    }
  });

  // ---- คำขอที่เข้ามา: ตอบรับ / ปฏิเสธ ----
  byId('friendsIncomingList').addEventListener('click', async (e) => {
    const acceptBtn = e.target.closest('.accept-btn');
    const rejectBtn = e.target.closest('.reject-btn');
    const btn = acceptBtn || rejectBtn;
    if (!btn) return;
    const row = btn.closest('.friend-row');
    const requestId = row?.dataset.requestId;
    if (!requestId) return;

    if (rejectBtn && !(await uiConfirm('ปฏิเสธคำขอเป็นเพื่อนนี้?'))) return;

    row.querySelectorAll('button').forEach((b) => (b.disabled = true));
    const result = acceptBtn
      ? await GameAPI.acceptFriendRequest(requestId)
      : await GameAPI.rejectFriendRequest(requestId);

    if (result?.ok) {
      refreshAll();
    } else {
      alert(result?.error || 'ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง');
      row.querySelectorAll('button').forEach((b) => (b.disabled = false));
    }
  });

  // ---- คำขอที่ส่งไป: ยกเลิก ----
  byId('friendsSentList').addEventListener('click', async (e) => {
    const btn = e.target.closest('.cancel-request-btn');
    if (!btn) return;
    const row = btn.closest('.friend-row');
    const requestId = row?.dataset.requestId;
    if (!requestId) return;
    if (!(await uiConfirm('ยกเลิกคำขอเป็นเพื่อนที่ส่งไปนี้?'))) return;
    btn.disabled = true;
    const result = await GameAPI.cancelFriendRequest(requestId);
    if (result?.ok) {
      renderSentRequests();
    } else {
      alert(result?.error || 'ยกเลิกไม่สำเร็จ ลองใหม่อีกครั้ง');
      btn.disabled = false;
    }
  });

  // ---- รายชื่อเพื่อน: ดูโปรไฟล์ / ลบเพื่อน ----
  byId('friendsList').addEventListener('click', async (e) => {
    const viewBtn = e.target.closest('.view-profile-btn');
    if (viewBtn) {
      const row = viewBtn.closest('.friend-row');
      const playerId = row?.dataset.playerId;
      if (playerId && window.ProfilePeek) ProfilePeek.open(playerId);
      return;
    }
    const btn = e.target.closest('.remove-friend-btn');
    if (!btn) return;
    const row = btn.closest('.friend-row');
    const playerId = row?.dataset.playerId;
    if (!playerId) return;
    if (!(await uiConfirm('ลบเพื่อนคนนี้?'))) return;
    btn.disabled = true;
    const result = await GameAPI.removeFriend(playerId);
    if (result?.ok) {
      renderFriendsList();
    } else {
      alert(result?.error || 'ลบเพื่อนไม่สำเร็จ ลองใหม่อีกครั้ง');
      btn.disabled = false;
    }
  });

  // ---- Tabs: only one group visible at a time so the page doesn't dump
  // everything (my helper / friends' helpers / requests / search / list) on
  // screen simultaneously. Switching tabs re-fetches that tab's data so it's
  // always current (statuses, cooldowns, etc.) without a full page reload.
  function switchFriendsTab(tab) {
    root
      .querySelectorAll('.friends-tab-btn')
      .forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    root
      .querySelectorAll('.friends-tab-panel')
      .forEach((p) => p.classList.toggle('active', p.dataset.panel === tab));
    if (tab === 'list') renderFriendsList();
    else if (tab === 'requests') {
      renderIncomingRequests();
      renderSentRequests();
    } else if (tab === 'helpers') {
      renderMyHelper();
      renderFriendsHelpers();
      renderGuildmatesHelpers();
    }
    // "search" tab: nothing to fetch until the person actually searches
  }

  root.querySelectorAll('.friends-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchFriendsTab(btn.dataset.tab));
  });

  function init() {
    const loggedIn = window.GameAPI && GameAPI.isLoggedIn && GameAPI.isLoggedIn();
    const usable = loggedIn && !GameAPI.isGuest();
    byId('friendsLoggedOutMsg').textContent =
      loggedIn && GameAPI.isGuest()
        ? 'บัญชีชั่วคราวใช้งานระบบเพื่อนไม่ได้ — ตั้งชื่อผู้เล่นและ PIN ที่หน้าบัญชีก่อน'
        : 'ต้องเข้าสู่ระบบก่อนถึงจะใช้ระบบเพื่อนได้';
    byId('friendsLoggedOutPanel').hidden = usable;
    byId('friendsTabsWrap').hidden = !usable;
    if (!usable) return;
    // Fetch incoming requests up front (regardless of active tab) just so the
    // request badge count is right from the moment the page loads.
    renderIncomingRequests();
    switchFriendsTab('list');
    every(refreshCountdowns, 30000);
  }

  init();
}
