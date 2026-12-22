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
  friends: [friends, 'เพื่อนและผู้ช่วย', 'ค้นหาเพื่อนและแลกเปลี่ยนผู้ช่วยในทีม', 'valley'],
  guild: [guild, 'กิลด์', 'รวมทีมกับผู้เล่นคนอื่นเพื่อล่าบอสกิลด์', 'tower'],
  pvp: [pvp, 'สมรภูมิจัดอันดับ', 'จัดทีมป้องกันและท้าดวลเพื่อไต่อันดับ', 'boss'],
};

// A visit owns its DOM, listeners and polling. A late response can only
// update its detached view, even if the same screen has been opened again.
export function social(go) {
  const page = state.page;
  const [mount, title, subtitle, art] = views[page];
  const root = document.createElement('section');
  root.id = 'social';
  root.dataset.social = page;
  root.innerHTML =
    picker('สังคม', tabs, page) +
    `<header class="social-banner ${art}"><h1>${title}</h1><p>${subtitle}</p></header>`;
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
  mount({ root, byId: (id) => root.querySelector('#' + id), every, go });
  return () => {
    for (const id of timers) clearInterval(id);
    ProfilePeek.close();
  };
}
