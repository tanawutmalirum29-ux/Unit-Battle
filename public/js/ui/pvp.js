import { esc as escapeHtml, state } from './shared.js';

export function pvp({ root, byId, every }) {
  let selectedDefenseIds = [];
  let selectedAttackIds = [];
  let currentOpponent = null;

  // ---------------------------------------------------------------- tabs
  root.querySelectorAll('.pvp-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('.pvp-tabs button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      root
        .querySelectorAll('.pvp-tab-panel')
        .forEach((p) => p.classList.toggle('active', p.dataset.panel === tab));
      if (tab === 'leaderboard') loadLeaderboard();
      if (tab === 'history') loadHistory();
      if (tab === 'defense') loadDefenseTab();
      if (tab === 'attack') {
        resetAttackFlow();
        loadOpponents();
      }
    });
  });

  function starsText(n) {
    return '<span class=gicon-star></span>'.repeat(Math.max(1, Number(n) || 1));
  }

  function rarityClass(card) {
    const r = card.rarity || 'Common';
    return `rarity-${r}`;
  }

  // ---------------------------------------------------------------- season banner + home
  async function loadStatus() {
    const s = await GameAPI.pvpStatus();
    if (!s) {
      byId('seasonTitle').textContent = 'โหลดข้อมูลสมรภูมิไม่สำเร็จ';
      return;
    }

    const pill = byId('seasonPill');
    const title = byId('seasonTitle');
    const sub = byId('seasonSub');

    if (s.season.status === 'upcoming') {
      title.textContent = `ซีซั่นที่ ${s.season.seasonNumber} ยังไม่เริ่ม`;
      sub.textContent = 'รอเปิดฤดูกาลจากทีมงาน — เข้ามาแต่งทีมป้องกันไว้ก่อนได้เลย';
      pill.textContent = 'ยังไม่เริ่ม';
      pill.className = 'season-status-pill status-upcoming';
    } else if (s.season.status === 'active') {
      const end = new Date(s.season.endsAt);
      const daysLeft = Math.max(0, Math.ceil((end - new Date()) / 86400000));
      title.textContent = `ซีซั่นที่ ${s.season.seasonNumber} — เหลือ ${daysLeft} วัน`;
      sub.textContent = `ระยะเวลา ${s.season.durationDays} วัน/ซีซั่น`;
      if (s.season.frozen) {
        pill.textContent = 'ปิดรับการโจมตี';
        pill.className = 'season-status-pill status-frozen';
      } else {
        pill.textContent = 'กำลังแข่งขัน';
        pill.className = 'season-status-pill status-active';
      }
    } else {
      title.textContent = 'ไม่มีซีซั่นที่เปิดอยู่';
      pill.textContent = 'จบแล้ว';
      pill.className = 'season-status-pill status-ended';
    }

    if (s.rankInfo) {
      byId('homeRankIcon').innerHTML = GameArt.badge(s.rankInfo.icon);
      byId('homeRankName').textContent = s.rankInfo.label;
      byId('homeRankSub').textContent = s.globalRank ? `อันดับที่ #${s.globalRank} ของซีซั่นนี้` : '';
      byId('homeRating').textContent = s.rating;
      byId('homeWins').textContent = s.wins;
      byId('homeLosses').textContent = s.losses;
      byId('homeStreak').textContent = s.winStreak;
    } else {
      byId('homeRankName').textContent = 'ยังไม่มีข้อมูลอันดับ';
      byId('homeRankSub').textContent = '';
    }

    byId('ticketText').textContent = `${s.attacksRemainingToday ?? 0}/${s.dailyFreeAttacks ?? 5}`;
    const dotsEl = byId('ticketDots');
    dotsEl.innerHTML = '';
    for (let i = 0; i < (s.dailyFreeAttacks || 5); i++) {
      const dot = document.createElement('div');
      dot.className = 'ticket-dot' + (i < (s.attacksRemainingToday || 0) ? ' filled' : '');
      dotsEl.appendChild(dot);
    }

    const hint = byId('homeHint');
    if (s.season.status === 'active' && s.season.frozen) {
      hint.innerHTML =
        '<span class=gicon-warning></span> สมรภูมิปิดรับการโจมตีชั่วคราว กำลังเตรียมสรุปผลซีซั่น เรตติ้งจะไม่เปลี่ยนแปลงจนกว่าซีซั่นใหม่จะเริ่ม';
    } else if (s.season.status !== 'active') {
      hint.textContent = '';
    } else if (!s.hasDefenseTeam) {
      hint.innerHTML =
        '<span class=gicon-warning></span> ยังไม่ได้ตั้งทีมป้องกัน — ไปที่แท็บ "แต่งทีมป้องกัน" ก่อนถูกโจมตี!';
    } else {
      hint.textContent = '';
    }
  }

  function renderPickGrid(container, deck, selectedIds) {
    GameUpdates.patch(
      container,
      deck
        .map(
          (card) => `
      <button type="button" class="pick-card ${rarityClass(card)}" data-entry="${escapeHtml(card.id)}">
        ${unitThumbnail(card)}<div class="pick-card-name">${escapeHtml(card.name)}</div>
        <div class="pick-card-stars">${starsText(card.stars)} Lv.${card.level || 1}</div>
      </button>`,
        )
        .join(''),
    );
    function updateOrders() {
      for (const el of container.children) {
        const index = selectedIds.indexOf(el.dataset.entry);
        const badge = el.querySelector('.pick-order-badge');
        if (el.getAttribute('aria-pressed') !== String(index >= 0))
          el.setAttribute('aria-pressed', String(index >= 0));
        el.classList.toggle('selected', index >= 0);
        if (index < 0) badge?.remove();
        else if (badge) {
          if (badge.textContent !== String(index + 1)) badge.textContent = index + 1;
        } else el.insertAdjacentHTML('beforeend', `<span class="pick-order-badge">${index + 1}</span>`);
      }
    }
    updateOrders();
    container.onclick = (event) => {
      const card = event.target.closest('.pick-card');
      if (!card) return;
      const id = card.dataset.entry;
      const i = selectedIds.indexOf(id);
      if (i >= 0) selectedIds.splice(i, 1);
      else if (selectedIds.length < 4) selectedIds.push(id);
      else return;
      updateOrders();
      GameUpdates.pulse(card);
    };
  }

  // ---------------------------------------------------------------- defense tab
  async function loadDefenseTab() {
    const current = await GameAPI.pvpGetDefense();
    selectedDefenseIds = Array.isArray(current?.cardIds) ? [...current.cardIds] : [];
    renderPickGrid(byId('defenseDeckGrid'), state.deck, selectedDefenseIds);
  }

  byId('saveDefenseBtn').addEventListener('click', async (e) => {
    const hint = byId('defenseHint');
    if (selectedDefenseIds.length !== 4) {
      hint.textContent = 'กรุณาเลือกให้ครบ 4 ใบ';
      return;
    }
    const btn = e.currentTarget;
    btn.disabled = true;
    const r = await GameAPI.pvpSetDefense(selectedDefenseIds);
    btn.disabled = false;
    hint.innerHTML = r?.error ? r.error : '<span class=gicon-check></span> บันทึกทีมป้องกันแล้ว';
    loadStatus();
  });

  // ---------------------------------------------------------------- attack tab
  function resetAttackFlow() {
    byId('attackStep1').hidden = false;
    byId('attackStep2').hidden = true;
    byId('attackResult').hidden = true;
    currentOpponent = null;
    selectedAttackIds = [];
  }

  async function loadOpponents() {
    const list = byId('opponentsList');
    if (list.inert) return;
    if (!list.children.length) list.textContent = 'กำลังค้นหา...';
    list.inert = true;
    const data = await GameAPI.pvpOpponents().finally(() => { list.inert = false; });
    if (!data) {
      list.textContent = 'โหลดข้อมูลไม่สำเร็จ กรุณาลองอีกครั้ง';
      return;
    }
    if (!data.seasonActive) {
      list.innerHTML = `<div class="empty-hint">ยังไม่มีซีซั่นที่เปิดใช้งาน</div>`;
      return;
    }
    if (data.frozen) {
      list.innerHTML = `<div class="empty-hint"><span class=gicon-warning></span> สมรภูมิปิดรับการโจมตีชั่วคราว กำลังเตรียมสรุปผลซีซั่น</div>`;
      return;
    }
    if (!data.opponents.length) {
      list.innerHTML = `<div class="empty-hint">ยังไม่พบคู่ต่อสู้ — ลองใหม่อีกครั้ง</div>`;
      return;
    }
    list.innerHTML = '';
    data.opponents.forEach((o) => {
      const div = document.createElement('div');
      div.className = 'opp-card';
      div.innerHTML = `
        <div class="opp-icon">${GameArt.badge(o.rankInfo.icon)}</div>
        <div class="opp-info">
          <div class="opp-name">${escapeHtml(o.username)}</div>
          <div class="opp-meta">${o.rankInfo.label} · เรตติ้ง ${o.rating} · ${o.wins}W/${o.losses}L</div>
        </div>
        <div class="opp-actions"><button data-id="${o.playerId}">โจมตี</button></div>
      `;
      div.querySelector('button').addEventListener('click', () => startAttackFlow(o));
      list.appendChild(div);
    });
  }
  byId('refreshOpponentsBtn').addEventListener('click', loadOpponents);

  async function startAttackFlow(opponent) {
    currentOpponent = opponent;
    selectedAttackIds = [];
    byId('attackStep1').hidden = true;
    byId('attackStep2').hidden = false;
    renderPickGrid(byId('attackDeckGrid'), state.deck, selectedAttackIds);
  }

  byId('cancelAttackBtn').addEventListener('click', resetAttackFlow);

  byId('confirmAttackBtn').addEventListener('click', async () => {
    if (selectedAttackIds.length !== 4) {
      alert('กรุณาเลือกการ์ดให้ครบ 4 ใบ');
      return;
    }
    if (!currentOpponent) return;
    const btn = byId('confirmAttackBtn');
    btn.disabled = true;
    btn.textContent = 'กำลังต่อสู้...';
    const r = await GameAPI.pvpAttack(currentOpponent.playerId, selectedAttackIds);
    btn.disabled = false;
    btn.innerHTML = '<span class=gicon-battle></span> โจมตี!';
    if (r?.error) {
      alert(r.error);
      return;
    }
    window.dispatchEvent(new CustomEvent('inventory-changed', { detail: r }));
    showAttackResult(r);
    GameUpdates.pulse(root.querySelector('#attackResultCard .rank-icon'));
    loadStatus();
  });

  function showAttackResult(r) {
    byId('attackStep2').hidden = true;
    const resultEl = byId('attackResult');
    resultEl.hidden = false;
    const card = byId('attackResultCard');
    card.innerHTML = `
      <div class="rank-icon">${r.win ? '<span class=gicon-trophy></span>' : '<span class=gicon-impact></span>'}</div>
      <div class="pvp-info">
        <div class="rank-name">${r.win ? 'ชนะ!' : 'แพ้'}</div>
        <div class="rank-sub">เรตติ้ง ${r.attackerRatingBefore} <span class=gicon-arrow-right></span> ${r.attackerRatingAfter} (${r.attackerDelta >= 0 ? '+' : ''}${r.attackerDelta})</div>
        <div class="rank-stats">
          <span>รางวัล: <b>${r.rewards.money.toLocaleString()} เงิน</b></span>
          <span><b>${r.rewards.medals}</b> เหรียญสมรภูมิ</span>
        </div>
      </div>
    `;
    const logEl = byId('attackResultLog');
    logEl.innerHTML = r.log
      .map(
        (rnd) => `
      <div class="r-hdr">รอบที่ ${rnd.round}</div>
      ${rnd.entries.map((e) => `<div>${escapeHtml(e.msg.replace(/<[^>]+>/g, ''))}</div>`).join('')}
    `,
      )
      .join('');
  }

  byId('closeAttackResultBtn').addEventListener('click', () => {
    resetAttackFlow();
    loadOpponents();
  });

  // ---------------------------------------------------------------- leaderboard
  async function loadLeaderboard() {
    const list = byId('leaderboardList');
    list.innerHTML = 'กำลังโหลด...';
    const data = await GameAPI.pvpLeaderboard(100);
    if (!data) {
      list.textContent = 'โหลดข้อมูลไม่สำเร็จ กรุณาลองอีกครั้ง';
      return;
    }
    if (!data.seasonActive || !data.entries.length) {
      list.innerHTML = `<div class="empty-hint">ยังไม่มีข้อมูลลีดเดอร์บอร์ด</div>`;
      return;
    }
    list.innerHTML = '';
    data.entries.forEach((e) => {
      const row = document.createElement('div');
      row.className = 'lb-row' + (e.isMe ? ' me' : '');
      row.innerHTML = `
        <div class="lb-rank">#${e.rank}</div>
        <div class="lb-icon">${GameArt.badge(e.rankInfo.icon)}</div>
        <div class="lb-name">${escapeHtml(e.username)}${e.isMe ? ' (คุณ)' : ''}</div>
        <div class="lb-rating">${e.rating}</div>
      `;
      list.appendChild(row);
    });
  }

  // ---------------------------------------------------------------- history
  async function loadHistory() {
    const list = byId('historyList');
    list.innerHTML = 'กำลังโหลด...';
    const rows = await GameAPI.pvpHistory();
    if (!rows.length) {
      list.innerHTML = `<div class="empty-hint">ยังไม่มีประวัติการต่อสู้</div>`;
      return;
    }
    list.innerHTML = '';
    rows.forEach((h) => {
      const row = document.createElement('div');
      row.className = 'hist-row';
      const roleLabel = h.role === 'attacker' ? 'โจมตี' : 'ถูกโจมตีโดย';
      row.innerHTML = `
        <div class="${h.won ? 'hist-win' : 'hist-lose'}">${h.won ? 'ชนะ' : 'แพ้'}</div>
        <div class="pvp-info">${roleLabel} ${escapeHtml(h.opponentName)}</div>
        <div class="hist-delta">${h.delta >= 0 ? '+' : ''}${h.delta}</div>
      `;
      list.appendChild(row);
    });
  }

  // ---------------------------------------------------------------- season-end summary popup
  // เช็คทุกครั้งที่เข้าหน้า/โฟกัสกลับมาที่หน้านี้ — ถ้าซีซั่นก่อนหน้าที่ผู้เล่นคนนี้
  // เล่นอยู่เพิ่งสรุปผลไป (ไม่ว่าจะสรุปผลตอนที่ผู้เล่นออนไลน์อยู่ในหน้านี้พอดี หรือ
  // สรุปไปแล้วตอนออฟไลน์) และยังไม่เคยเห็นป๊อปอัปนี้ ให้โชว์สรุปผล + รางวัล + ซีซั่นใหม่
  async function checkSeasonSummary() {
    const data = await GameAPI.pvpSeasonSummary();
    if (!data || !data.hasSummary) return;
    const sum = data.summary;
    byId('ssIcon').innerHTML = sum.finalRank === 1 ? '<span class=gicon-trophy></span>' : GameArt.badge(sum.rankInfo.icon);
    byId('ssTitle').textContent = `จบซีซั่นที่ ${sum.seasonNumber} แล้ว!`;
    byId('ssSub').textContent = `${sum.rankInfo.label}`;
    byId('ssRank').textContent = `#${sum.finalRank}`;
    byId('ssRating').textContent = sum.finalRating;
    byId('ssRecord').textContent = `${sum.wins} ชนะ / ${sum.losses} แพ้`;
    byId('ssReward').textContent =
      `${sum.reward.money.toLocaleString()} เงิน + ${sum.reward.medals} เหรียญสมรภูมิ`;
    const newSeasonEl = byId('ssNewSeason');
    if (data.newSeason && data.newSeason.status === 'active') {
      newSeasonEl.innerHTML = `<span class=gicon-refresh></span> ซีซั่นที่ ${data.newSeason.seasonNumber} เริ่มแล้ว — เรตติ้งของทุกคนรีเซ็ตกลับไปที่ ${data.newSeason.startRating} (${data.newSeason.startRankInfo.label})`;
    } else {
      newSeasonEl.textContent = '';
    }
    byId('seasonSummaryOverlay').classList.add('open');
  }

  byId('ssAckBtn').addEventListener('click', async () => {
    byId('seasonSummaryOverlay').classList.remove('open');
    await GameAPI.pvpAckSeasonSummary();
    loadStatus();
  });

  // ---------------------------------------------------------------- init
  if (GameAPI.isLoggedIn()) {
    loadStatus();
    checkSeasonSummary();
    // ผู้เล่นบางคนค้างอยู่หน้านี้ยาว ๆ (เช่นดูลีดเดอร์บอร์ดตอนใกล้ตี 4) — โพลทุก 60
    // วินาทีเพื่อจับทั้งช่วงปิดรับโจมตี (frozen) และจังหวะซีซั่นสรุปผลจริง โดยไม่ต้อง
    // รีเฟรชหน้าเอง แต่ข้ามการโพลถ้ากำลังเปิดป๊อปอัปสรุปผลอยู่แล้ว หรืออยู่กลางการโจมตี
    every(() => {
      const summaryOpen = byId('seasonSummaryOverlay').classList.contains('open');
      const inAttackFlow = !byId('attackStep2').hidden;
      if (summaryOpen || inAttackFlow) return;
      loadStatus();
      checkSeasonSummary();
    }, 60000);
  } else {
    byId('seasonTitle').textContent = 'กรุณาเข้าสู่ระบบก่อนใช้งานสมรภูมิ';
    root.querySelector('.pvp-tabs').hidden = true;
    root.querySelector('.pvp-tab-panel').hidden = true;
  }
}
