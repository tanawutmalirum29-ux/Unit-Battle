import { $, state, picker, mountHeader, logged, headerAction, fmt } from './shared.js';

const tabs = [
  ['เพื่อน', 'friends', 'friends'],
  ['กิลด์', 'guild', 'castle'],
  ['สมรภูมิ PvP', 'pvp', 'trophy'],
];
const page = document.body.dataset.page;
const content = {
  friends: ['เพื่อนและผู้ช่วย', 'ค้นหาเพื่อนและแลกเปลี่ยนผู้ช่วยในทีม', 'valley'],
  guild: ['กิลด์', 'รวมทีมกับผู้เล่นคนอื่นเพื่อล่าบอสกิลด์', 'tower'],
  pvp: ['สมรภูมิจัดอันดับ', 'จัดทีมป้องกันและท้าดวลเพื่อไต่อันดับ', 'boss'],
};
const [title, subtitle, art] = content[page];
mountHeader();
$('[data-nav="social"]').setAttribute('aria-current', 'page');
$('#social').insertAdjacentHTML(
  'afterbegin',
  picker('สังคม', tabs, page) +
    `
  <header class="social-banner ${art}"><h1>${title}</h1><p>${subtitle}</p></header>`,
);
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-do]');
  if (el) headerAction(el.dataset.do, el.dataset.id);
});
async function refresh(event) {
  if (!logged()) return;
  const data = event?.detail || await GameAPI.fetchEconomyState();
  if (data) {
    state.money = data.money;
    if (data.bag) state.bag = data.bag;
    GameUpdates.balance(fmt(state.money));
  }
}
window.addEventListener('inventory-changed', refresh);
refresh();
