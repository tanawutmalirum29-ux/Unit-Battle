// Keep actual controls in the document so checked items and selections survive
// page changes. Hidden items cannot receive focus or move the viewport.
const pagers = new WeakMap();
function pager(panel) {
  if (pagers.has(panel)) return pagers.get(panel);
  const nav = document.createElement('nav');
  nav.className = 'pager';
  nav.setAttribute('aria-label', 'เปลี่ยนหน้า');
  nav.innerHTML = '<button type="button" aria-label="หน้าก่อนหน้า">‹</button>' +
    '<span aria-live="polite"></span><button type="button" aria-label="หน้าถัดไป">›</button>';
  panel.after(nav);
  const [prev, label, next] = nav.children;
  const state = {
    nav, first: null,
    show(groups, initial = 0, wrappers = []) {
      const retained = groups.findIndex((group) => group.includes(state.first));
      let page = retained === -1 ? initial : retained;
      const display = (index) => {
        page = index;
        state.first = !page && panel.matches('#combat-log, #social') ? null : groups[page]?.[0];
        for (const node of wrappers) {
          node.toggleAttribute('data-off-page', !groups[page]?.some((el) => node.contains(el)));
        }
        groups.forEach((group, i) => {
          for (const el of group) el.toggleAttribute('data-off-page', i !== page);
        });
        label.textContent = (page + 1) + ' / ' + groups.length;
        prev.disabled = page === 0;
        next.disabled = page === groups.length - 1;
        if (nav.contains(document.activeElement) && document.activeElement.disabled)
          (page ? prev : next).focus({ preventScroll: true });
      };
      prev.onclick = () => display(page - 1);
      next.onclick = () => display(page + 1);
      nav.hidden = groups.length < 2;
      display(page);
    },
  };
  pagers.set(panel, state);
  return state;
}

// CSS determines the columns for each breakpoint. Only render complete rows.
function gridPages(grid) {
  const { nav, show } = pager(grid);
  const items = [...grid.children];
  const css = getComputedStyle(grid);
  const cols = css.gridTemplateColumns.split(' ').length;
  const gap = parseFloat(css.rowGap);
  const minRow = parseFloat(css.getPropertyValue('--min-row'));
  nav.hidden = true;
  const available = grid.clientHeight;
  nav.hidden = items.length <= cols || Math.ceil(items.length / cols) * (minRow + gap) <= available + gap;
  const height = grid.clientHeight;
  const rows = Math.max(1, Math.floor((height + gap) / (minRow + gap)));
  const size = rows * cols;
  const groups = [];
  for (let i = 0; i < items.length; i += size) groups.push(items.slice(i, i + size));
  const active = items.findIndex((el) => el.classList.contains('active'));
  grid.style.gridAutoRows = Math.max(1, Math.floor((height + gap) / rows) - gap) + 'px';
  grid.toggleAttribute('data-compact', height < 130);
  show(groups, Math.max(0, Math.floor(active / size)));
}

// Dialogs and social panels contain variable-height rows, tables, and grids.
// Keep controls outside a long list on every page when there is space.
const lists = [
  '.stages', '.rate-list', '.inventory', '.reveals', 'tbody', '.gear-grid', '.checks',
  '.deck-pick-grid', '.chat-box', '.battle-log', '#leaderboardList', '#historyList',
  '#friendsList', '#friendSearchResults', '#guildListMount',
  '#acctAvatarGrid', '#acctFrameGrid', '#acctBadgeCategories',
].join(',');
function flowPages(panel) {
  const state = pager(panel);
  const { nav } = state;
  panel.querySelectorAll('[data-off-page]').forEach((el) => el.removeAttribute('data-off-page'));
  nav.hidden = true;
  if (!panel.clientHeight || panel.scrollHeight <= panel.clientHeight + 1) return;
  nav.hidden = false;
  const overflow = panel.scrollHeight - panel.clientHeight;
  const list = [...panel.querySelectorAll(lists)].find((el) => {
    const available = el.offsetHeight - overflow;
    return available > 90 && [...el.children].every((row) => row.offsetHeight <= available - 2);
  });
  const root = list || panel;
  const groups = [];
  if (list || panel.id === 'combat-log') {
    // Measure all the rows in one pass, even for very long lists.
    const space = (list ? list.offsetHeight - overflow : panel.clientHeight) - 2;
    let start = 0;
    for (const child of root.children) {
      if (!child.offsetHeight) continue;
      const { top, bottom } = child.getBoundingClientRect();
      if (!groups.length || bottom - start > space) {
        start = top;
        groups.push([]);
      }
      groups.at(-1).push(child);
    }
    const here = groups.findIndex((group) => group.some((el) => el.classList.contains('here')));
    state.show(groups, Math.max(0, here));
    return;
  }

  // Split a form or a panel only when it cannot fit intact. Measure these
  // sections in place so margins, wrapped text and nested grids count too.
  const pinned = '.tabs,.guild-tabs,.friends-tabs,.pvp-tabs';
  const wrappers = [];
  const entries = [];
  function collect(parent, height) {
    for (const el of parent.children) {
      if (!el.offsetHeight || el.matches(pinned) || getComputedStyle(el).position === 'fixed') continue;
      const tabs = el.querySelector(pinned);
      if (tabs || (el.offsetHeight > height && el.childElementCount &&
          !el.matches('button,label,a,.unit,.gear-row,.stage-row,tr,.form-field,.pick-card,.combatant'))) {
        const style = getComputedStyle(el);
        if (!tabs) wrappers.push(el);
        collect(el, height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
      } else entries.push(el);
    }
  }
  let space = panel.clientHeight - 16;
  for (const tab of panel.querySelectorAll(pinned)) {
    if (tab.offsetHeight) space -= tab.offsetHeight + 8;
  }
  collect(panel, space);
  for (const el of [...entries, ...wrappers]) el.setAttribute('data-off-page', '');
  function reveal(el) {
    el.removeAttribute('data-off-page');
    for (const node of wrappers) if (node.contains(el)) node.removeAttribute('data-off-page');
  }
  let group = [];
  for (const el of entries) {
    reveal(el);
    if (group.length && panel.scrollHeight > panel.clientHeight + 1) {
      groups.push(group);
      for (const node of [...group, ...wrappers]) node.setAttribute('data-off-page', '');
      group = [];
      reveal(el);
    }
    group.push(el);
  }
  if (group.length) groups.push(group);
  state.show(groups, 0, wrappers);
}

const panels = [
  '#shade .scroll', '#social', '.acctp-overlay.open .acctp-body',
  '.daily-fab-overlay.open .daily-fab-body', '.mail-fab-overlay.open .mail-fab-list',
  '.mail-fab-overlay.open .mail-fab-detail', '.helper-picker-overlay.open #helperPickerList',
  '.result', '#combat-log',
].join(',');
const grids = '#app .collection:not(.codex-list), #app .banners';
// Effects, balance changes and activity in one sheet must never re-page
// another sheet or collection behind it.
const containers = grids + ',' + panels;
const changed = new Set();
let scheduled = false, all = false;
function layout() {
  scheduled = false;
  for (const panel of all ? document.querySelectorAll(containers) : changed) {
    if (!panel.isConnected) continue;
    if (panel.matches(grids)) gridPages(panel);
    else if (panel.offsetHeight) flowPages(panel);
    else if (pagers.has(panel)) pagers.get(panel).nav.hidden = true;
  }
  changed.clear();
  all = false;
}
function schedule(full = true) {
  all ||= full;
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(layout);
}
new MutationObserver((changes) => {
  if (all) return;
  for (const { target, type, addedNodes } of changes) {
    if (target.closest('.pager, .codex-list, #clock, #round, #damage, #field, #notice, .ui-popup-overlay, .battle-fx, #balance')) continue;
    if (type === 'attributes' && !target.matches('.acctp-overlay,.daily-fab-overlay,.mail-fab-overlay,.helper-picker-overlay,#social *, .mail-fab-list,.mail-fab-detail')) continue;
    const panel = target.closest(containers);
    if (panel) changed.add(panel);
    for (const node of type === 'attributes' ? [target] : addedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      if (node.matches(containers)) changed.add(node);
      node.querySelectorAll(containers).forEach(el => changed.add(el));
    }
  }
  if (changed.size) schedule(false);
}).observe(document.documentElement, {
  childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'],
});
window.addEventListener('resize', schedule);
window.visualViewport?.addEventListener('resize', schedule);
document.fonts.ready.then(schedule);
schedule();
