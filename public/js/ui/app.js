import { navigate } from './navigation.js';
import { initStore } from './billing.js';
import { persistTeams } from './team-sync.js';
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
import { combatAction, loadBattle } from './combat.js';
import { guideAction } from './guide.js';
import { social } from './social.js';

const pages = {
  friends: [social, 'เพื่อนและผู้ช่วย', 'social'],
  guild: [social, 'กิลด์', 'social'],
  pvp: [social, 'สมรภูมิ PvP', 'social'],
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
  'guide step sound': guideAction,
  'account quests mail inventory social ranking': headerAction,
  'map stage chapter enemy auto tiers boss': adventureAction,
  'fight retreat speed next lobby stop-auto resume': combatAction,
  'banner rates pull refresh offer buy exchange': marketAction,
};
let dispose;
function paint() {
  if (s.fight || !s.teamSets.length) return;
  const [render, title, nav] = pages[s.page];
  document.title = 'Unit Battle • ' + title;
  $$('#navigation [data-nav]').forEach((item) => {
    if (item.dataset.nav === nav) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  dispose?.();
  dispose = undefined;
  if (render === social) dispose = social(go);
  else render();
}
let currentUrl = location.href;
function route() {
  if (!s.teamSets.length) return;
  if (s.fight) {
    history.pushState(null, '', currentUrl);
    if (!s.fight.paused) combatAction('retreat');
    return;
  }
  closeModal();
  currentUrl = location.href;
  const url = new URL(currentUrl);
  const requested = url.searchParams.get('page') || url.pathname.split('/').pop().split('.')[0];
  const page = Object.hasOwn(pages, requested) ? requested : 'game';
  const mode =
    url.searchParams.get('mode') || (['boss', 'inf'].includes(requested) ? requested : history.state?.mode);
  const nextMode = ['normal', 'boss', 'inf', 'guildboss'].includes(mode) ? mode : s.mode;
  navigate(s, page, nextMode, () => {
    if (pages[s.page][2] !== 'deck' || pages[page][2] !== 'deck') resetFilters();
    s.page = page;
    s.mode = nextMode;
    showPage(requested);
  });
}
function showPage(requested) {
  if (s.page === 'game' || !s.initialized) s.slot = logged() ? getActiveDeckSlot(s.mode) : 0;
  history.replaceState({ mode: s.mode }, '');
  s.initialized = true;
  s.auto = false;
  const boss = s.page === 'game' && s.mode === 'guildboss' && logged();
  if (s.mode === 'guildboss') s.guild = boss ? undefined : null;
  paint();
  if (requested === 'account') headerAction('account');
  if (boss) {
    const view = $('.scene');
    GameAPI.guildBossStatus().then((data) => {
      if (!view?.isConnected || s.fight || s.mode !== 'guildboss') return;
      s.guild = data || null;
      adventure();
    });
  }
}
function go(url) {
  if (s.pending || s.fight) return;
  if (new URL(url, location.href).href !== currentUrl) history.pushState(null, '', url);
  route();
}
document.addEventListener('click', async (e) => {
  const skill = e.target.closest('[data-skill]');
  if (skill) return toast(skill.title);
  const link = e.target.closest('a[data-screen]');
  if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && e.button === 0) {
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
    if (logged()) {
      setActiveDeckSlot(s.mode, s.slot);
      persistTeams(s, toast);
    }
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
  const data = event.detail || (await GameAPI.fetchEconomyState());
  if (!data) return;
  const gear = data.equip_bag || data.equipBag;
  const changed =
    (data.deck && JSON.stringify(data.deck) !== JSON.stringify(s.deck)) ||
    (gear && JSON.stringify(gear) !== JSON.stringify(s.equip_bag));
  sync(data);
  if (changed) refreshRoster();
  if ($('#shade .inventory')) headerAction('inventory');
});
async function init() {
  app.innerHTML = '<div class="waiting">กำลังเตรียมทีม…</div>';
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
      loadBattle(),
    ]);
    if (!Array.isArray(data?.deck)) {
      app.innerHTML =
        '<div class="box empty">โหลดข้อมูลผู้เล่นไม่สำเร็จ <button class="btn" id="retry">ลองใหม่</button></div>';
      $('#retry').onclick = boot;
      return;
    }
    sync(data);
    s.best = progress.ok
      ? progress.maxStage
      : Math.max(0, Number(localStorage.getItem('unlockedStage') || 1) - 1);
    s.stage = Math.min(Object.keys(STAGES).length, s.best + 1);
    s.infBest = inf.maxStage || 0;
  }
  route();
  initStore();
}
function boot() {
  init().catch((e) => {
    console.error(e);
    app.innerHTML =
      '<div class="box empty">โหลดเกมไม่ได้ <button class="btn" id="retry">ลองใหม่</button></div>';
    $('#retry').onclick = boot;
  });
}
mountHeader();
boot();

// Decode shared art ahead of navigation. Leave bandwidth for the initial route
// and live data, and let data-saver clients load secondary screens on demand.
const warmArt = new Map();
function warm(path) {
  const img = new Image();
  img.fetchPriority = 'low';
  img.src = '/img/' + path + '.webp';
  warmArt.set(path, img);
  return img.decode().catch(() => warmArt.delete(path));
}
warm('ui/previews');
if (!navigator.connection?.saveData) {
  const queue = [
    'art/summon', 'ui/frames', 'ui/avatars', 'art/boss', 'art/tower', 'art/market',
    'art/valley', 'ui/skills', 'ui/memory', 'ui/bestiary',
  ];
  async function preload() {
    while (queue.length) await warm(queue.shift());
  }
  requestAnimationFrame(() => {
    preload();
    preload();
  });
}
