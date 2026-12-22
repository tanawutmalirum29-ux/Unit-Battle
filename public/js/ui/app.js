import {
  $,
  $$,
  state as s,
  app,
  mountHeader,
  logged,
  sync,
  headerAction,
  closeModal,
  toast,
} from './shared.js';
import { adventure, adventureAction } from './adventure.js';
import { roster, rosterAction, resetFilters, refreshRoster } from './roster.js';
import { shop, summon, marketAction } from './market.js';
import { combatAction } from './combat.js';

const pages = {
  game: [adventure, 'ต่อสู้', 'game'],
  deck: [roster, 'จัดทีม', 'deck'],
  upgrade: [roster, 'เลเวล', 'deck'],
  upgradeskills: [roster, 'สกิล', 'deck'],
  equip: [roster, 'อุปกรณ์', 'deck'],
  codex: [roster, 'สมุดภาพ', 'codex'],
  GACHA: [summon, 'อัญเชิญ', 'GACHA'],
  GACHAE: [summon, 'อัญเชิญอุปกรณ์', 'GACHA'],
  shop: [shop, 'ร้านค้า', 'shop'],
};
const actions = {
  'account quests mail inventory social ranking': headerAction,
  'map stage chapter enemy auto tiers boss': adventureAction,
  'fight retreat speed next lobby stop-auto': combatAction,
  'banner rates filters pull refresh offer buy exchange': marketAction,
};
function paint() {
  if (s.fight || !s.teamSets.length) return;
  const [render, title, nav] = pages[s.page];
  document.title = 'Unit Battle • ' + title;
  $$('#navigation [data-nav]').forEach((item) => {
    if (item.dataset.nav === nav) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  render();
}
let currentUrl = location.href;
function route() {
  if (s.fight) {
    history.pushState(null, '', currentUrl);
    if (!s.fight.paused) combatAction('retreat');
    return;
  }
  closeModal();
  resetFilters();
  currentUrl = location.href;
  const url = new URL(currentUrl);
  const requested = url.searchParams.get('page') || url.pathname.split('/').pop().split('.')[0];
  s.page = Object.hasOwn(pages, requested) ? requested : 'game';
  const mode = url.searchParams.get('mode');
  if (['normal', 'boss', 'inf', 'guildboss'].includes(mode)) s.mode = mode;
  if (s.page === 'game' || !s.initialized) s.slot = logged() ? getActiveDeckSlot(s.mode) : 0;
  s.initialized = true;
  s.auto = false;
  paint();
}
function go(url) {
  if (s.pending || s.fight) return;
  history.pushState(null, '', url);
  route();
}
document.addEventListener('click', async (e) => {
  const link = e.target.closest('a[data-screen]');
  if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    return go(link.href);
  }
  const el = e.target.closest('[data-do]');
  if (!el || el.disabled || s.pending) return;
  const { do: cmd, id } = el.dataset;
  if (s.fight && !['speed', 'retreat'].includes(cmd)) return;
  if (cmd === 'edit-team') return go('deck.html');
  const handler =
    Object.entries(actions).find(([names]) => names.split(' ').includes(cmd))?.[1] || rosterAction;
  try {
    await handler(cmd, id);
  } catch (err) {
    console.error(err);
    toast('ทำรายการไม่ได้ กรุณาลองใหม่');
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'teams') {
    s.slot = +e.target.value;
    if (logged()) setActiveDeckSlot(s.mode, s.slot);
    refreshRoster();
  }
  if (e.target.id === 'checkpoint') {
    s.checkpoint = +e.target.value;
    adventure();
  }
});
window.addEventListener('popstate', route);
window.addEventListener('paint', paint);
window.addEventListener('inventory-changed', async (event) => {
  if (!logged()) return;
  const data = event.detail || await GameAPI.fetchEconomyState();
  if (!data) return;
  const gear = data.equip_bag || data.equipBag;
  const changed = (data.deck && JSON.stringify(data.deck) !== JSON.stringify(s.deck)) ||
    (gear && JSON.stringify(gear) !== JSON.stringify(s.equip_bag));
  sync(data);
  if (changed) refreshRoster();
  if ($('#shade .inventory')) headerAction('inventory');
});
async function init() {
  mountHeader();
  if (!logged()) {
    s.deck = STARTER_TEAM.map((name, i) => ({
      name,
      ...CHARACTER_DB[name],
      stars: 1,
      level: 1,
      id: 'preview' + i,
    }));
    s.teamSets = Array.from({ length: 5 }, (_, i) => ({
      name: 'ทีม ' + (i + 1),
      indexes: i ? [] : s.deck.map((c) => c.id),
    }));
  } else {
    const [data, progress, inf] = await Promise.all([
      GameAPI.fetchEconomyState(),
      GameAPI.fetchNormalProgress(),
      GameAPI.fetchInfProgress(),
    ]);
    if (!Array.isArray(data?.deck)) {
      app.innerHTML =
        '<div class="box empty">โหลดข้อมูลผู้เล่นไม่สำเร็จ <button class="btn" id="retry">ลองใหม่</button></div>';
      $('#retry').onclick = () => location.reload();
      return;
    }
    sync(data);
    s.best = progress.ok
      ? progress.maxStage
      : Math.max(0, Number(localStorage.getItem('unlockedStage') || 1) - 1);
    s.stage = Math.min(Object.keys(STAGES).length, s.best + 1);
    s.infBest = inf.maxStage || 0;
    if (new URL(location.href).searchParams.get('mode') === 'guildboss')
      s.guild = await GameAPI.guildBossStatus();
  }
  route();
}
init().catch((e) => {
  console.error(e);
  app.innerHTML = '<div class="box empty">โหลดเกมไม่ได้ <a class="btn" href="game.html">ลองใหม่</a></div>';
});
