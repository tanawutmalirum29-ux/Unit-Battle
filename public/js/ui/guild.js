import { esc as escapeHtml } from './shared.js';

export function guild({ root, byId, every, go }) {
  const GUILD_EMBLEMS = GameArt.emblems;
  const GUILD_CREATE_COST = 20000;
  const GUILD_CAPACITY_EXPANSION_COST = 300000;
  let myGuildState = null; // last result of GameAPI.guildMine()
  let stopChat;
  let lastChatId = 0;
  let selectedEmblem = GUILD_EMBLEMS[0];
  let selectedJoinMode = 'apply';
  let editSelectedJoinMode = 'apply';
  let _donationResetAt = null; // Date เวลาที่โควตาบริจาควันนี้จะรีเซ็ต — ใช้ทำตัวนับถอยหลัง

  function formatCountdown(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return '0:00:00';
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function updateDonationCountdown() {
    const el = byId('donationResetCountdown');
    if (!el || !_donationResetAt) return;
    el.textContent = formatCountdown(_donationResetAt.getTime() - Date.now());
  }
  every(updateDonationCountdown, 1000); // เดินนาฬิกาเองทุกวินาที ไม่ต้องรอ re-render

  function fmtNum(n) {
    return Number(n || 0).toLocaleString();
  }
  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleString('th-TH', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return String(iso);
    }
  }
  function roleLabel(role) {
    if (role === 'leader') return '<span class="role-pill role-leader">หัวหน้า</span>';
    if (role === 'officer') return '<span class="role-pill role-officer">รองหัวหน้า</span>';
    return '<span class="role-pill role-member">สมาชิก</span>';
  }
  function rankLabel(rankName) {
    return rankName ? `<span class="rank-pill">${escapeHtml(rankName)}</span>` : '';
  }
  function joinModeLabel(mode) {
    if (mode === 'open') return 'เข้าร่วมได้ทันที';
    if (mode === 'invite') return 'ต้องรับเชิญเท่านั้น';
    return 'ต้องส่งคำขอ';
  }

  function switchTab(tab) {
    const buttons = [...root.querySelectorAll('.guild-tab-btn')];
    if (!buttons.some((b) => b.dataset.tab === tab && !b.hidden)) tab = 'overview';
    buttons.forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    root
      .querySelectorAll('.guild-tab-panel')
      .forEach((p) => p.classList.toggle('active', p.dataset.panel === tab));
    stopChat?.();
    if (tab === 'members') renderMembers();
    else if (tab === 'requests') renderIncomingRequests();
    else if (tab === 'ranks') renderRanks();
    else if (tab === 'chat') {
      renderChat();
      stopChat = every(renderChat, 4000);
    } else if (tab === 'shop') renderShop();
    else if (tab === 'boss') renderBoss();
    else if (tab === 'ranking') renderRanking();
  }

  // ================= ไม่มีกิลด์: ค้นหา/สร้าง/คำเชิญ/คำขอที่ส่งไป =================
  function buildEmblemPicker(mountId, onPick, initial) {
    const mount = byId(mountId);
    mount.innerHTML = '';
    GUILD_EMBLEMS.forEach((e) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emblem-opt' + (e === initial ? ' sel' : '');
      btn.innerHTML = GameArt.symbol(e);
      btn.title = GameArt.avatars[e];
      btn.addEventListener('click', () => {
        mount.querySelectorAll('.emblem-opt').forEach((b) => b.classList.remove('sel'));
        btn.classList.add('sel');
        onPick(e);
      });
      mount.appendChild(btn);
    });
  }
  function buildJoinModeRadios(mountId, name, onPick, initial) {
    const mount = byId(mountId);
    const opts = [
      ['open', 'เข้าร่วมได้เลยทันที'],
      ['apply', 'ต้องส่งคำขอ ให้หัวหน้า/รองหัวหน้ากดรับ'],
      ['invite', 'หัวหน้าต้องเชิญเท่านั้น'],
    ];
    mount.innerHTML = opts
      .map(
        ([val, label]) => `
      <label class="join-mode-opt"><input type="radio" name="${name}" value="${val}" ${val === initial ? 'checked' : ''}/> ${label}</label>
    `,
      )
      .join('');
    mount
      .querySelectorAll(`input[name="${name}"]`)
      .forEach((r) => r.addEventListener('change', () => onPick(r.value)));
  }

  async function renderGuildListAndInvitesApps() {
    byId('createCostLabel').textContent = fmtNum(GUILD_CREATE_COST);
    buildEmblemPicker('emblemPicker', (e) => (selectedEmblem = e), selectedEmblem);
    buildJoinModeRadios(
      'createJoinModeOpts',
      'createJoinMode',
      (v) => (selectedJoinMode = v),
      selectedJoinMode,
    );

    const [invites, apps] = await Promise.all([
      GameAPI.guildMyInvites(),
      GameAPI.guildMyRequests(),
      searchGuilds(''),
    ]);

    const invPanel = byId('myInvitesPanel');
    const invList = byId('myInvitesList');
    if (invites.length === 0) {
      invPanel.hidden = true;
    } else {
      invPanel.hidden = false;
      invList.innerHTML = invites
        .map(
          (i) => `
        <div class="row">
          <div>
            <div class="row-name">${GameArt.symbol(i.emblem)} ${escapeHtml(i.guildName)} <span class="guild-card-tag">[${escapeHtml(i.guildTag)}]</span></div>
            <div class="row-sub">เชิญโดย ${escapeHtml(i.inviterUsername)} · ${fmtDate(i.createdAt)}</div>
          </div>
          <div class="row-actions">
            <button class="accept-btn" data-guild="acceptInvite" data-key="${escapeHtml(i.inviteId)}">รับคำเชิญ</button>
            <button class="danger-btn" data-guild="rejectInvite" data-key="${escapeHtml(i.inviteId)}">ปฏิเสธ</button>
          </div>
        </div>
      `,
        )
        .join('');
    }

    const appPanel = byId('myAppsPanel');
    const appList = byId('myAppsList');
    if (apps.length === 0) {
      appPanel.hidden = true;
    } else {
      appPanel.hidden = false;
      appList.innerHTML = apps
        .map(
          (a) => `
        <div class="row">
          <div>
            <div class="row-name">${escapeHtml(a.guildName)} <span class="guild-card-tag">[${escapeHtml(a.guildTag)}]</span></div>
            <div class="row-sub">ส่งเมื่อ ${fmtDate(a.createdAt)} · รอการตอบรับ</div>
          </div>
          <div class="row-actions"><button class="danger-btn" data-guild="cancelMyRequest" data-key="${escapeHtml(a.requestId)}">ยกเลิก</button></div>
        </div>
      `,
        )
        .join('');
    }
  }

  async function searchGuilds(q) {
    const mount = byId('guildListMount');
    mount.innerHTML = '<p class="empty-hint">กำลังโหลด…</p>';
    const list = q ? await GameAPI.guildList(q) : await GameAPI.guildList();
    byId('guildListHint').textContent = q ? `ผลการค้นหา "${q}"` : 'แสดงกิลด์อันดับต้นๆ ตามยอดบริจาครวม';
    if (list.length === 0) {
      mount.innerHTML = '<p class="empty-hint">ไม่พบกิลด์</p>';
      return;
    }
    mount.innerHTML = list
      .map((g) => {
        let actionBtn = '';
        if (g.full) actionBtn = `<button disabled>เต็มแล้ว</button>`;
        else if (g.joinMode === 'open')
          actionBtn = `<button class="accept-btn" data-guild="joinGuildDirect" data-key="${escapeHtml(g.id)}">เข้าร่วม</button>`;
        else if (g.joinMode === 'apply')
          actionBtn = `<button data-guild="applyToGuild" data-key="${escapeHtml(g.id)}">ส่งคำขอ</button>`;
        else actionBtn = `<span class="empty-hint">ต้องรอรับเชิญ</span>`;
        return `
        <div class="guild-card">
          <div class="guild-emblem">${GameArt.symbol(g.emblem)}</div>
          <div class="guild-card-info">
            <div class="guild-card-name">${escapeHtml(g.name)} <span class="guild-card-tag">[${escapeHtml(g.tag)}]</span></div>
            <div class="guild-card-meta">หัวหน้า: ${escapeHtml(g.leaderUsername)} · Lv.${g.level} · สมาชิก ${g.memberCount}/${g.maxMembers} · แต้มรวม ${fmtNum(g.totalContribution)} · ${joinModeLabel(g.joinMode)}</div>
            ${g.description ? `<div class="guild-card-desc">${escapeHtml(g.description)}</div>` : ''}
            <div class="guild-card-actions">${actionBtn}</div>
          </div>
        </div>
      `;
      })
      .join('');
  }

  async function joinGuildDirect(id) {
    const r = await GameAPI.guildJoin(id);
    if (r?.error) return alert(r.error);
    await loadGuildState();
  }
  async function applyToGuild(id) {
    const r = await GameAPI.guildApply(id, '');
    if (r?.error) return alert(r.error);
    alert('ส่งคำขอเรียบร้อย รอการตอบรับจากหัวหน้ากิลด์');
    await renderGuildListAndInvitesApps();
  }
  async function cancelMyRequest(id) {
    const r = await GameAPI.guildCancelMyRequest(id);
    if (r?.error) return alert(r.error);
    await renderGuildListAndInvitesApps();
  }
  async function acceptInvite(id) {
    const r = await GameAPI.guildAcceptInvite(id);
    if (r?.error) return alert(r.error);
    await loadGuildState();
  }
  async function rejectInvite(id) {
    const r = await GameAPI.guildRejectInvite(id);
    if (r?.error) return alert(r.error);
    await renderGuildListAndInvitesApps();
  }

  byId('guildSearchBtn').addEventListener('click', () => {
    searchGuilds(byId('guildSearchInput').value.trim());
  });
  byId('createGuildBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const name = byId('createNameInput').value.trim();
    const tag = byId('createTagInput').value.trim().toUpperCase();
    const description = byId('createDescInput').value.trim();
    btn.disabled = true;
    const r = await GameAPI.guildCreate({
      name,
      tag,
      description,
      emblem: selectedEmblem,
      joinMode: selectedJoinMode,
    });
    if (r?.error) {
      btn.disabled = false;
      return alert(r.error);
    }
    window.dispatchEvent(new Event('inventory-changed'));
    await loadGuildState();
  });

  // ================= มีกิลด์แล้ว: ภาพรวม =================
  function renderOverview() {
    const g = myGuildState.guild;
    const mount = byId('myGuildCardMount');
    mount.innerHTML = `
      <div class="guild-card">
        <div class="guild-emblem">${GameArt.symbol(g.emblem)}</div>
        <div class="guild-card-info">
          <div class="guild-card-name">${escapeHtml(g.name)} <span class="guild-card-tag">[${escapeHtml(g.tag)}]</span> ${roleLabel(myGuildState.myRole)} <span class="level-badge">Lv.${g.level}</span></div>
          <div class="guild-card-meta">สมาชิก ${myGuildState.memberCount}/${g.maxMembers} · คลังกิลด์ ${fmtNum(g.treasuryMoney)} · แต้มรวม ${fmtNum(g.totalContribution)} · ${joinModeLabel(g.joinMode)}</div>
          ${g.description ? `<div class="guild-card-desc">${escapeHtml(g.description)}</div>` : ''}
        </div>
      </div>
    `;

    const expMount = byId('guildExpMount');
    if (g.expForNextLevel === null) {
      expMount.innerHTML = `<p class="empty-hint">เลเวลสูงสุดแล้ว (Lv.${g.maxLevel}) · EXP สะสมทั้งหมด ${fmtNum(g.exp)} (เก็บต่อได้เรื่อยๆ เผื่ออนาคตปลดเพดานเพิ่ม)</p>`;
    } else {
      const pct = Math.max(0, Math.min(100, (g.expIntoLevel / g.expForNextLevel) * 100));
      expMount.innerHTML = `
        <div class="exp-bar-outer"><div class="exp-bar-inner" style="width:${pct}%"></div></div>
        <p class="empty-hint">EXP เลเวลนี้ ${fmtNum(g.expIntoLevel)}/${fmtNum(g.expForNextLevel)} · ได้จากการบริจาคและตีบอสกิลด์</p>
      `;
    }

    byId('myContribBalance').textContent = fmtNum(myGuildState.myContributionBalance);
    byId('myContribLifetime').textContent = fmtNum(myGuildState.myContributionLifetime);

    const dt = myGuildState.myDonationToday;
    if (dt) {
      byId('donationLeftLabel').textContent = Math.max(0, dt.donationsCountCap - dt.donationsCount);
      _donationResetAt = dt.resetsAt ? new Date(dt.resetsAt) : null;
      updateDonationCountdown();
    }

    const expandPanel = byId('expandCapacityPanel');
    if (myGuildState.myRole === 'leader' && g.capacityExpansionAvailable) {
      expandPanel.hidden = false;
      byId('expandCostLabel').textContent = fmtNum(GUILD_CAPACITY_EXPANSION_COST);
    } else {
      expandPanel.hidden = true;
    }

    const perms = myGuildState.myPermissions || {};
    const leaderPanel = byId('leaderSettingsPanel');
    if (perms.editSettings) {
      leaderPanel.hidden = false;
      byId('editDescInput').value = g.description || '';
      editSelectedJoinMode = g.joinMode;
      buildJoinModeRadios('editJoinModeOpts', 'editJoinMode', (v) => (editSelectedJoinMode = v), g.joinMode);
    } else {
      leaderPanel.hidden = true;
    }

    byId('leaveGuildBtn').innerHTML =
      myGuildState.myRole === 'leader' && myGuildState.memberCount > 1
        ? '<span class=gicon-door></span> ออกจากกิลด์ (ต้องโอนตำแหน่งก่อน)'
        : myGuildState.myRole === 'leader'
          ? '<span class=gicon-warning></span> ยุบกิลด์ (คุณเป็นสมาชิกคนเดียว)'
          : '<span class=gicon-door></span> ออกจากกิลด์';

    byId('tabRequestsBtn').hidden = !perms.manageApplications;
    byId('invitePanel').hidden = !perms.invite;
    byId('tabRanksBtn').hidden = !(myGuildState.myRole === 'leader' || perms.manageRanks);
    byId('createRankPanel').hidden = !(myGuildState.myRole === 'leader');
  }

  byId('expandCapacityBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (
      !(await uiConfirm(
        `ยืนยันใช้เงินคลังกิลด์ ${fmtNum(GUILD_CAPACITY_EXPANSION_COST)} เพื่อขยายจำนวนสมาชิกสูงสุด?`,
      ))
    )
      return;
    btn.disabled = true;
    const r = await GameAPI.guildExpandCapacity();
    if (r?.error) {
      btn.disabled = false;
      return alert(r.error);
    }
    await refreshGuildData();
    alert('ขยายจำนวนสมาชิกสำเร็จ!');
  });

  byId('donateBtn').addEventListener('click', async (e) => {
    const amount = parseInt(byId('donateAmountInput').value, 10);
    if (!Number.isFinite(amount) || amount < 100) return alert('กรุณาใส่จำนวนเงินอย่างน้อย 100');
    const btn = e.currentTarget;
    btn.disabled = true;
    const r = await GameAPI.guildDonate(amount);
    if (r?.error) {
      btn.disabled = false;
      return alert(r.error);
    }
    byId('donateAmountInput').value = '';
    if (r?.money != null) window.dispatchEvent(new CustomEvent('inventory-changed', { detail: r }));
    await refreshGuildData();
    btn.disabled = false;
    let msg = `บริจาคสำเร็จ ได้รับ ${r.contribution} แต้มบริจาค`;
    if (r.contributionCapped)
      msg += `\n(ได้แต้ม/EXP กิลด์ครบโควตาวันนี้แล้ว เงินที่เกินเข้าคลังกิลด์ตามปกติ)`;
    if (r.leveledUp) msg += `\nกิลด์เลื่อนเป็นเลเวล ${r.guildLevel}!`;
    alert(msg);
  });

  byId('saveSettingsBtn').addEventListener('click', async (e) => {
    const description = byId('editDescInput').value.trim();
    const btn = e.currentTarget;
    btn.disabled = true;
    const r = await GameAPI.guildUpdateSettings({ description, joinMode: editSelectedJoinMode });
    btn.disabled = false;
    if (r?.error) return alert(r.error);
    myGuildState.guild = r.guild;
    renderOverview();
    alert('บันทึกแล้ว');
  });

  byId('leaveGuildBtn').addEventListener('click', async (e) => {
    if (!(await uiConfirm('ยืนยันออกจากกิลด์?'))) return;
    const btn = e.currentTarget;
    btn.disabled = true;
    const r = await GameAPI.guildLeave();
    if (r?.error) {
      btn.disabled = false;
      return alert(r.error);
    }
    await loadGuildState();
  });

  // ================= สมาชิก =================
  let _rankCacheForMembers = []; // ยศทั้งหมดในกิลด์ ใช้ทำ dropdown มอบยศในแท็บสมาชิก
  async function renderMembers() {
    const mount = byId('membersListMount');
    if (!mount.children.length) mount.innerHTML = '<p class="empty-hint">กำลังโหลด…</p>';
    const [members, ranksData] = await Promise.all([GameAPI.guildMembers(), GameAPI.guildRanks()]);
    byId('memberCountLabel').textContent = members.length;
    byId('memberMaxLabel').textContent = myGuildState.guild.maxMembers;
    _rankCacheForMembers = ranksData?.ranks || [];

    const myRole = myGuildState.myRole;
    const perms = myGuildState.myPermissions || {};
    const canKick = !!perms.kickMembers;
    const canManageRanks = !!perms.manageRanks;
    const myRankPoints = myGuildState.myRankPoints || 0;
    // เลือกได้เฉพาะยศที่มีแต้มไม่เกินแต้มยศของตัวเอง (server บังคับอยู่แล้ว นี่แค่กรองไว้ก่อนกันสับสน)
    const assignableRanks = _rankCacheForMembers.filter((r) => r.rankPoints <= myRankPoints);
    const rankOptions = assignableRanks.map((r) => [r.id, r.name, String(r.rankPoints)]);

    GameUpdates.patch(
      mount,
      members
        .map((m) => {
          let actions = '';
          const isMe = m.playerId === myGuildState.myPlayerId;
          if (!isMe) {
            if (myRole === 'leader') {
              if (m.role === 'member')
                actions += `<button data-guild="promoteMember" data-key="${escapeHtml(m.playerId)}">เลื่อนเป็นรองหัวหน้า</button>`;
              if (m.role === 'officer')
                actions += `<button data-guild="demoteMember" data-key="${escapeHtml(m.playerId)}">ปลดจากรองหัวหน้า</button>`;
              actions += `<button data-guild="transferLeadership" data-key="${escapeHtml(m.playerId)}">โอนหัวหน้า</button>`;
            }
            if (myRole === 'leader' && m.role !== 'leader') {
              actions += `<button class="danger-btn" data-guild="kickMember" data-key="${escapeHtml(m.playerId)}">เตะออก</button>`;
            } else if (myRole !== 'leader' && canKick && m.role === 'member') {
              actions += `<button class="danger-btn" data-guild="kickMember" data-key="${escapeHtml(m.playerId)}">เตะออก</button>`;
            }
          }
          const rankControl =
            !isMe && m.role !== 'leader' && canManageRanks && assignableRanks.length > 0
              ? `
          ${gameChoice('', m.rankName ? 'เปลี่ยนยศ' : 'มอบยศ', rankOptions, m.rankId || '', m.playerId)}
          ${m.rankName ? `<button data-guild="unassignRankFromMember" data-key="${escapeHtml(m.playerId)}">ถอดยศ</button>` : ''}`
              : '';
          return `
        <div class="row" data-entry="${m.playerId}">
          <div>
            <div class="row-name-line">
              <span class="row-name">${escapeHtml(m.username)}</span> ${roleLabel(m.role)} ${rankLabel(m.rankName)}
              ${Presence.presenceMountHtml({ accountStatus: m.accountStatus, suspendedUntil: m.suspendedUntil, lastSeenAt: m.lastSeenAt })}
            </div>
            <div class="row-sub">แต้มบริจาค ${fmtNum(m.contributionLifetime)} · ดาเมจบอสสัปดาห์นี้ ${fmtNum(m.bossDamageCycle)} · เข้าร่วม ${fmtDate(m.joinedAt)}</div>
          </div>
          <div class="row-actions"><button data-guild="profile" data-key="${escapeHtml(m.playerId)}"><span class=gicon-user></span> โปรไฟล์</button>${actions}${rankControl}</div>
        </div>
      `;
        })
        .join('') || '<p class="empty-hint">ไม่มีสมาชิก</p>',
    );
    Presence.refreshMounts(mount);
  }
  async function assignRankToMember(playerId, rankId) {
    const r = await GameAPI.guildAssignRank(rankId, playerId);
    if (r?.error) return alert(r.error);
    renderMembers();
  }
  async function unassignRankFromMember(playerId) {
    const r = await GameAPI.guildUnassignRank(playerId);
    if (r?.error) return alert(r.error);
    renderMembers();
  }
  async function promoteMember(id) {
    const r = await GameAPI.guildPromote(id);
    if (r?.error) return alert(r.error);
    renderMembers();
  }
  async function demoteMember(id) {
    const r = await GameAPI.guildDemote(id);
    if (r?.error) return alert(r.error);
    renderMembers();
  }
  async function kickMember(id) {
    if (!(await uiConfirm('ยืนยันเตะสมาชิกคนนี้ออก?'))) return;
    const r = await GameAPI.guildKick(id);
    if (r?.error) return alert(r.error);
    renderMembers();
  }
  async function transferLeadership(id) {
    if (!(await uiConfirm('ยืนยันโอนตำแหน่งหัวหน้ากิลด์ให้คนนี้? คุณจะกลายเป็นรองหัวหน้าแทน'))) return;
    const r = await GameAPI.guildTransferLeadership(id);
    if (r?.error) return alert(r.error);
    await refreshGuildData();
    switchTab('members');
  }

  byId('inviteBtn').addEventListener('click', async (e) => {
    const publicId = byId('inviteIdInput').value.trim();
    if (!publicId) return;
    const btn = e.currentTarget;
    btn.disabled = true;
    const r = await GameAPI.guildInvite(publicId);
    btn.disabled = false;
    if (r?.error) return alert(r.error);
    byId('inviteIdInput').value = '';
    alert(`ส่งคำเชิญให้ ${r.username} แล้ว`);
  });

  // ================= คำร้อง =================
  async function renderIncomingRequests() {
    const mount = byId('incomingRequestsMount');
    mount.innerHTML = '<p class="empty-hint">กำลังโหลด…</p>';
    const list = await GameAPI.guildIncomingRequests();
    if (list.length === 0) {
      mount.innerHTML = '<p class="empty-hint">ไม่มีคำขอเข้าร่วมค้างอยู่</p>';
      return;
    }
    mount.innerHTML = list
      .map(
        (r) => `
      <div class="row">
        <div>
          <div class="row-name">${escapeHtml(r.username)}</div>
          <div class="row-sub">${r.message ? escapeHtml(r.message) + ' · ' : ''}ส่งเมื่อ ${fmtDate(r.createdAt)}</div>
        </div>
        <div class="row-actions">
          <button class="accept-btn" data-guild="acceptJoinRequest" data-key="${escapeHtml(r.requestId)}">รับเข้ากิลด์</button>
          <button class="danger-btn" data-guild="rejectJoinRequest" data-key="${escapeHtml(r.requestId)}">ปฏิเสธ</button>
        </div>
      </div>
    `,
      )
      .join('');
  }
  async function acceptJoinRequest(id) {
    const r = await GameAPI.guildAcceptRequest(id);
    if (r?.error) return alert(r.error);
    renderIncomingRequests();
    refreshGuildData();
  }
  async function rejectJoinRequest(id) {
    const r = await GameAPI.guildRejectRequest(id);
    if (r?.error) return alert(r.error);
    renderIncomingRequests();
  }

  // ================= ยศ (ระบบยศที่หัวหน้าสร้างเอง) =================
  let _rankPermCatalog = [];
  let _selectedCreatePerms = {};

  function buildRankPermCheckboxes(mountId, catalog, selected, onToggle) {
    const mount = byId(mountId);
    mount.innerHTML = catalog
      .map(
        (p) => `
      <label>
        <input type="checkbox" data-perm="${p.key}" ${selected[p.key] ? 'checked' : ''} />
        <span>${escapeHtml(p.label)}</span>
      </label>
    `,
      )
      .join('');
    mount.querySelectorAll('input[type=checkbox]').forEach((cb) => {
      cb.addEventListener('change', () => onToggle(cb.dataset.perm, cb.checked));
    });
  }

  function rankPermChipsHtml(catalog, permissions) {
    return catalog
      .map((p) => {
        const on = !!(permissions && permissions[p.key]);
        return `<span class="rank-perm-chip${on ? '' : ' off'}">${escapeHtml(p.label)}</span>`;
      })
      .join('');
  }

  async function renderRanks() {
    const mount = byId('ranksListMount');
    mount.innerHTML = '<p class="empty-hint">กำลังโหลด…</p>';
    const data = await GameAPI.guildRanks();
    if (!data || data.error) {
      mount.innerHTML = `<p class="empty-hint">โหลดไม่สำเร็จ</p>`;
      return;
    }
    _rankPermCatalog = data.permissionCatalog || [];

    const canCreate = !!data.canCreateRanks;
    byId('rankLimitHint').textContent =
      `สร้างได้สูงสุด ${data.maxRanks} ยศต่อกิลด์ (ตอนนี้มี ${data.ranks.length})`;
    if (canCreate) {
      _selectedCreatePerms = {};
      buildRankPermCheckboxes('rankPermCheckMount', _rankPermCatalog, _selectedCreatePerms, (key, val) => {
        _selectedCreatePerms[key] = val;
      });
      byId('rankPointsInput').max = data.rankPointsMax;
      byId('rankPointsHint').textContent =
        `ตั้งได้ ${data.rankPointsMin}-${data.rankPointsMax} — คนที่ถือยศจะมอบยศต่อได้เฉพาะยศที่มีแต้มไม่เกินแต้มของตัวเอง (หัวหน้ามี ${data.leaderRankPoints}, รองหัวหน้ามี ${data.officerRankPoints})`;
    }

    mount.innerHTML =
      data.ranks.length === 0
        ? '<p class="empty-hint">กิลด์นี้ยังไม่มียศที่สร้างเอง — สมาชิกทุกคนใช้สิทธิ์ตามตำแหน่งปกติ (หัวหน้า/รองหัวหน้า/สมาชิก)</p>'
        : data.ranks
            .map(
              (r) => `
        <div class="rank-card">
          <div class="rank-card-name">
            <span>${escapeHtml(r.name)}</span>
            <span class="empty-hint">${r.memberCount} คน</span>
          </div>
          <div class="rank-card-meta">แต้มยศ ${r.rankPoints} · สิทธิ์ที่ยศนี้มี:</div>
          <div class="rank-perm-list">${rankPermChipsHtml(_rankPermCatalog, r.permissions)}</div>
          ${
            canCreate
              ? `
            <div class="rank-card-actions">
              <button data-guild="editRankPrompt" data-key="${r.id}" data-name="${escapeHtml(r.name)}" data-points="${r.rankPoints}">แก้ไข</button>
              <button class="danger-btn" data-guild="deleteRank" data-key="${escapeHtml(r.id)}">ลบยศ</button>
            </div>`
              : ''
          }
        </div>
      `,
            )
            .join('');
  }

  byId('createRankBtn').addEventListener('click', async (e) => {
    const name = byId('rankNameInput').value.trim();
    if (!name) return alert('กรุณาตั้งชื่อยศ');
    const rankPoints = Number(byId('rankPointsInput').value) || 0;
    const btn = e.currentTarget;
    btn.disabled = true;
    const r = await GameAPI.guildCreateRank({ name, permissions: _selectedCreatePerms, rankPoints });
    btn.disabled = false;
    if (r?.error) return alert(r.error);
    byId('rankNameInput').value = '';
    byId('rankPointsInput').value = '0';
    await renderRanks();
    alert(`สร้างยศ "${name}" แล้ว ไปมอบให้สมาชิกได้ที่แท็บ "สมาชิก"`);
  });

  async function editRankPrompt(rankId, currentName, currentPoints) {
    const newName = await uiPrompt('ชื่อยศใหม่ (เว้นว่างไว้ถ้าไม่เปลี่ยน):', currentName);
    if (newName === null) return;
    const newPointsRaw = await uiPrompt('แต้มยศใหม่ (เว้นว่างไว้ถ้าไม่เปลี่ยน):', String(currentPoints));
    if (newPointsRaw === null) return;
    const payload = {};
    if (newName.trim() && newName.trim() !== currentName) payload.name = newName.trim();
    if (newPointsRaw.trim() !== '' && Number(newPointsRaw) !== currentPoints)
      payload.rankPoints = Number(newPointsRaw);
    if (Object.keys(payload).length === 0) return;
    const r = await GameAPI.guildUpdateRank(rankId, payload);
    if (r?.error) return alert(r.error);
    renderRanks();
  }
  async function deleteRank(rankId) {
    if (!(await uiConfirm('ยืนยันลบยศนี้? สมาชิกที่ถือยศนี้จะกลายเป็นสมาชิกทั่วไปทันที'))) return;
    const r = await GameAPI.guildDeleteRank(rankId);
    if (r?.error) return alert(r.error);
    renderRanks();
  }

  // ================= แชท =================
  async function renderChat() {
    const box = byId('chatBox');
    const msgs = await GameAPI.guildChatFetch(lastChatId > 0 ? lastChatId : undefined);
    if (msgs.length === 0 && lastChatId > 0) return;
    if (lastChatId === 0) box.innerHTML = '';
    msgs.forEach((m) => {
      lastChatId = Math.max(lastChatId, m.id);
      const div = document.createElement('div');
      div.className = 'chat-msg';
      div.innerHTML = `<span class="who">${escapeHtml(m.username)}:</span> ${escapeHtml(m.message)} <span class="when">${fmtDate(m.createdAt)}</span>`;
      box.prepend(div);
    });
  }
  async function sendChat() {
    const input = byId('chatInput');
    const message = input.value.trim();
    if (!message) return;
    const r = await GameAPI.guildChatSend(message);
    if (r?.error) return alert(r.error);
    input.value = '';
    if (r.message) {
      lastChatId = Math.max(lastChatId, r.message.id);
      const box = byId('chatBox');
      const div = document.createElement('div');
      div.className = 'chat-msg';
      div.innerHTML = `<span class="who">${escapeHtml(r.message.username)}:</span> ${escapeHtml(r.message.message)} <span class="when">${fmtDate(r.message.createdAt)}</span>`;
      box.prepend(div);
    }
  }
  byId('chatSendBtn').addEventListener('click', sendChat);
  byId('chatInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChat();
  });

  // ================= ร้านค้ากิลด์ =================
  function shopItemCardHTML(item, myBalance) {
    return `
      <div class="shop-item" data-entry="${item.key}" data-key="${item.key}">
        <div class="shop-item-name">${GameArt.frame(item.rewardFrameKey)}${escapeHtml(item.name)}</div>
        <div class="shop-item-cost"><span class=gicon-gem></span> ${item.cost}</div>
        ${
          item.owned
            ? `<div class="shop-item-left"><span class=gicon-check-circle></span> มีแล้ว (ครอบครองถาวร)</div>`
            : item.locked
              ? `<div class="shop-item-lock"><span class=gicon-lock></span> ต้องเลเวลกิลด์ ${item.minLevel}</div>`
              : item.rewardFrameKey
                ? `<div class="shop-item-left">กรอบปกถาวร — ซื้อได้ครั้งเดียว</div>`
                : `<div class="shop-item-left">เหลือ ${item.remaining}/${item.limit} สัปดาห์นี้</div>`
        }
        <button ${item.owned || item.locked || item.remaining <= 0 || myBalance < item.cost ? 'disabled' : ''} data-guild="buyShopItem" data-key="${escapeHtml(item.key)}">${item.owned ? 'มีแล้ว' : 'แลก'}</button>
      </div>
    `;
  }

  async function renderShop() {
    const grid = byId('shopGrid');
    if (!grid.children.length) grid.innerHTML = '<p class="empty-hint">กำลังโหลด…</p>';
    const data = await GameAPI.guildShopStatus();
    if (!data) {
      grid.innerHTML = '<p class="empty-hint">โหลดร้านค้าไม่สำเร็จ</p>';
      return;
    }
    byId('shopMyBalance').textContent = fmtNum(data.myBalance);
    byId('shopGuildLevel').textContent = data.guildLevel;
    byId('shopCycleEnds').textContent = fmtDate(data.cycleEndsAt);
    GameUpdates.patch(grid, data.catalog.map((item) => shopItemCardHTML(item, data.myBalance)).join(''));
  }
  async function buyShopItem(key) {
    const r = await GameAPI.guildShopBuy(key);
    if (r?.error) return alert(r.error);
    if (r?.money != null) window.dispatchEvent(new CustomEvent('inventory-changed', { detail: r }));
    await refreshGuildData();

    // ดึงยอดแต้ม/โควตาล่าสุดจากเซิร์ฟเวอร์ (source of truth) แต่ไม่รื้อทั้งกริดร้านค้าใหม่ —
    // อัปเดตเฉพาะการ์ดไอเทมที่เพิ่งซื้อ ส่วนการ์ดอื่นแค่ปรับปุ่ม disabled ตามยอดแต้มที่เหลือใหม่
    const data = await GameAPI.guildShopStatus();
    if (data) {
      byId('shopMyBalance').textContent = fmtNum(data.myBalance);
      byId('shopGuildLevel').textContent = data.guildLevel;
      byId('shopCycleEnds').textContent = fmtDate(data.cycleEndsAt);

      const grid = byId('shopGrid');
      data.catalog.forEach((item) => {
        const card = grid.querySelector(`.shop-item[data-key="${item.key}"]`);
        if (!card) return;
        if (item.key === key) {
          GameUpdates.patch(card, shopItemCardHTML(item, data.myBalance), true);
          GameUpdates.pulse(card);
        } else {
          const btn = card.querySelector('button');
          if (btn)
            btn.disabled = item.owned || item.locked || item.remaining <= 0 || data.myBalance < item.cost;
        }
      });
    }

    alert(r.frame ? 'ได้กรอบปกใหม่แล้ว! ไปเลือกใส่ได้ที่หน้าบัญชีของฉัน' : 'แลกไอเทมสำเร็จ!');
  }

  // ================= บอสกิลด์ =================
  async function renderBoss() {
    const data = await GameAPI.guildBossStatus();
    if (!data) return;
    byId('bossNameLabel').innerHTML = `<span class=gicon-battle></span> ${data.bossName}`;
    const pct = data.maxHp > 0 ? Math.max(0, Math.min(100, (data.currentHp / data.maxHp) * 100)) : 0;
    byId('bossHpBar').style.width = pct + '%';
    byId('bossHpText').textContent = `${fmtNum(data.currentHp)} / ${fmtNum(data.maxHp)}`;
    byId('bossDefeatedLabel').innerHTML = data.defeated ? '<span class=gicon-skull></span> ถูกปราบแล้ว' : '';
    byId('bossCycleEnds').textContent = fmtDate(data.cycleEndsAt);
    byId('myBossDamage').textContent = fmtNum(data.myDamageCycle);
    byId('bossAttacksLeft').textContent = data.attacksLeftToday;
    byId('bossAttacksMax').textContent = data.attacksLeftToday + data.attacksToday;

    const btn = byId('bossAttackBtn');
    btn.disabled = data.defeated || data.attacksLeftToday <= 0;
    btn.innerHTML = data.defeated
      ? 'บอสถูกปราบแล้ว รอสัปดาห์หน้า'
      : data.attacksLeftToday <= 0
        ? 'โจมตีครบวันนี้แล้ว'
        : '<span class=gicon-battle></span> เลือกทีม & โจมตี';

    const topMount = byId('bossTopMount');
    topMount.innerHTML =
      data.topDamage.length === 0
        ? '<p class="empty-hint">ยังไม่มีใครโจมตีบอสในรอบนี้</p>'
        : data.topDamage
            .map(
              (t, i) => `
        <div class="row"><div class="row-name">#${i + 1} ${escapeHtml(t.username)}</div><div>${fmtNum(t.damage)}</div></div>
      `,
            )
            .join('');
  }
  byId('bossAttackBtn').addEventListener('click', () => go('game.html?mode=guildboss'));

  // ================= อันดับกิลด์ =================
  async function renderRanking() {
    const mount = byId('rankingMount');
    mount.innerHTML = '<p class="empty-hint">กำลังโหลด…</p>';
    const list = await GameAPI.guildRanking();
    mount.innerHTML =
      list
        .map(
          (g) => `
      <div class="row">
        <div>
          <div class="row-name">#${g.rank} ${GameArt.symbol(g.emblem)} ${escapeHtml(g.name)} <span class="guild-card-tag">[${escapeHtml(g.tag)}]</span> <span class="level-badge">Lv.${g.level}</span></div>
          <div class="row-sub">หัวหน้า ${escapeHtml(g.leaderUsername)} · สมาชิก ${g.memberCount}/${g.maxMembers}</div>
        </div>
        <div>${fmtNum(g.totalContribution)}</div>
      </div>
    `,
        )
        .join('') || '<p class="empty-hint">ยังไม่มีกิลด์</p>';
  }

  // เบากว่า loadGuildState(): ใช้ตอนแค่ต้องการข้อมูลกิลด์ล่าสุดหลังทำ action
  // (ซื้อของ/บริจาค/ขยายกิลด์/โอนตำแหน่ง ฯลฯ) โดยไม่ต้องซ่อน-โชว์ทั้งแผง ไม่ต้อง
  // reset chat poll timer และไม่ต้องสลับแท็บกลับ — กันอาการ "รีทั้งหน้า" ทุกครั้งที่กด
  async function refreshGuildData() {
    const data = await GameAPI.guildMine();
    if (!root.isConnected) return;
    if (!data || !data.guild) {
      await loadGuildState();
      return;
    } // เผื่อกรณีหลุดจากกิลด์ระหว่างทาง (เช่นโดนเตะ)
    myGuildState = data;
    myGuildState.myPlayerId = GameAPI.isLoggedIn() ? localStorage.getItem('playerId') : null;
    renderOverview();
  }

  // ================= โหลดสถานะหลัก =================
  async function loadGuildState() {
    if (!GameAPI.isLoggedIn() || GameAPI.isGuest()) {
      byId('guildLoading').hidden = true;
      byId('guildLoggedOutMsg').textContent = GameAPI.isGuest()
        ? 'บัญชีชั่วคราวใช้งานระบบกิลด์ไม่ได้ — ตั้งชื่อผู้เล่นและ PIN ที่หน้าบัญชีก่อน'
        : 'ต้องเข้าสู่ระบบก่อนถึงจะใช้ระบบกิลด์ได้';
      byId('guildLoggedOutPanel').hidden = false;
      return;
    }
    byId('guildLoggedOutPanel').hidden = true;
    byId('guildLoading').hidden = false;
    byId('guildNoneView').hidden = true;
    byId('guildMainView').hidden = true;
    stopChat?.();

    const data = await GameAPI.guildMine();
    if (!root.isConnected) return;
    byId('guildLoading').hidden = true;

    if (!data) {
      byId('guildLoggedOutMsg').textContent = 'โหลดข้อมูลกิลด์ไม่ได้';
      const retry = document.createElement('button');
      retry.textContent = 'ลองใหม่';
      retry.onclick = loadGuildState;
      byId('guildLoggedOutMsg').append(' ', retry);
      byId('guildLoggedOutPanel').hidden = false;
      return;
    }
    if (!data.guild) {
      myGuildState = null;
      byId('guildNoneView').hidden = false;
      await renderGuildListAndInvitesApps();
      return;
    }

    myGuildState = data;
    myGuildState.myPlayerId = GameAPI.isLoggedIn() ? localStorage.getItem('playerId') : null;
    byId('guildMainView').hidden = false;
    renderOverview();
    const urlTab = new URLSearchParams(location.search).get('tab');
    switchTab(urlTab || root.querySelector('.guild-tab-btn.active')?.dataset.tab || 'overview');
  }

  root.querySelectorAll('.guild-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  const actions = {
    acceptInvite,
    rejectInvite,
    cancelMyRequest,
    joinGuildDirect,
    applyToGuild,
    promoteMember,
    demoteMember,
    transferLeadership,
    kickMember,
    unassignRankFromMember,
    acceptJoinRequest,
    rejectJoinRequest,
    deleteRank,
    buyShopItem,
    profile: (id) => ProfilePeek.open(id),
    editRankPrompt: (id, data) => editRankPrompt(id, data.name, Number(data.points)),
  };
  root.addEventListener('click', (event) => {
    const data = event.target.closest('[data-guild]')?.dataset;
    if (data && Object.hasOwn(actions, data.guild)) actions[data.guild](data.key, data);
  });
  root.addEventListener('change', ({ target }) => {
    if (target.dataset.member) assignRankToMember(target.dataset.member, target.value);
  });
  loadGuildState();
}
