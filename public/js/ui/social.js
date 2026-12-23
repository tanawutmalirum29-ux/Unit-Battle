import { $, app, picker, state } from './shared.js';
import { friends } from './friends.js';
import { guild } from './guild.js';
import { pvp } from './pvp.js';

const tabs = [
  ['เพื่อน', 'friends', 'friends'],
  ['กิลด์', 'guild', 'castle'],
  ['สมรภูมิ PvP', 'pvp', 'trophy'],
];
const views = {
  friends: [friends, 'เพื่อนและผู้ช่วย', 'valley'],
  guild: [guild, 'กิลด์', 'tower'],
  pvp: [pvp, 'สมรภูมิจัดอันดับ', 'boss'],
};

// A visit owns its DOM, listeners and polling. A late response can only
// update its detached view, even if the same screen has been opened again.
export function social(go) {
  const page = state.page;
  const [mount, title, art] = views[page];
  const root = document.createElement('section');
  root.id = 'social';
  root.dataset.social = page;
  root.innerHTML =
    picker('สังคม', tabs, page) +
    `<header class="social-banner ${art}"><h1>${title}</h1></header>`;
  root.append($('#' + page + '-view').content.cloneNode(true));
  app.replaceChildren(root);

  const timers = new Set();
  function every(callback, ms) {
    if (!root.isConnected) return;
    const id = setInterval(() => {
      if (!document.hidden) callback();
    }, ms);
    timers.add(id);
    return () => {
      clearInterval(id);
      timers.delete(id);
    };
  }
  if (page !== 'pvp') every(() => Presence.refreshMounts(root), 30000);
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-tab]');
    if (!button || button.classList.contains('active')) return;
    const tabs = [...button.parentElement.querySelectorAll('button[data-tab]')];
    const delta = tabs.indexOf(button) - tabs.findIndex(el => el.classList.contains('active'));
    const panel = [...root.querySelectorAll('[data-panel]')].find(el => el.dataset.panel === button.dataset.tab);
    GameUpdates.slideIn(panel, delta);
  }, true);
  mount({ root, byId: (id) => root.querySelector('#' + id), every, go });
  return () => {
    for (const id of timers) clearInterval(id);
    ProfilePeek.close();
  };
}
