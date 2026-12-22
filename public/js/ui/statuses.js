import { $, esc, fmt } from './shared.js';

// All art is local. The same glyph identifies an impact and its remaining turns.
const paths = {
  flame: 'M12 2c2 7-5 7-3 12-2-1-3-3-3-5-6 10 2 13 6 13s12-5 6-14l-2 4c1-5-2-8-4-10ZM12 14l-2 5h4z',
  skull: 'M7 17a8 8 0 1 1 10 0v4H7z M8 10v2h1v-2z M15 10v2h1v-2z M10 21v-2 M14 21v-2',
  stun: 'M12 3l2.6 6 6.4.6-5 4.3 1.6 6.4L12 17l-5.6 3.3L8 14 3 9.6 9.4 9z',
  clock: 'M12 2a10 10 0 1 0 .1 0 M12 6v6l4 2',
  mute: 'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
  shield: 'M12 2l8 3v6q0 6-8 11-8-5-8-11V5z M12 7v9',
  up: 'M4 12l8-8 8 8M4 20l8-8 8 8',
  down: 'M4 4l8 8 8-8M4 12l8 8 8-8',
  mirror: 'M12 2l9 10-9 10-9-10z M9 13l4-5m-2 8 4-5',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7z',
  cleanse: 'M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z',
  resist: 'M12 2l8 3v6q0 6-8 11-8-5-8-11V5z M8 11l3 3 5-6',
};
function status(label, icon, style, color) {
  const glyph = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[icon]}"/></svg>`;
  return { label, glyph, style, color };
}
const types = {
  Burn: status('ไฟไหม้', 'flame', 'fire', '#ff9050'),
  Poison: status('ติดพิษ', 'skull', 'venom', '#b4ff62'),
  Stun: status('มึนงง', 'stun', 'curse', '#ffe162'),
  TimeStop: status('หยุดเวลา', 'clock', 'curse', '#91dbff'),
  Silence: status('ใบ้', 'mute', 'curse', '#ffa1d9'),
  DefenseDown: status('ป้องกัน ↓', 'down', 'curse', '#ff898d'),
  SkillBlockChance: status('สกิล ↓', 'down', 'curse', '#ed9bff'),
  Shield: status('โล่', 'shield', 'ward', '#64deff'),
  DefenseBuff: status('ป้องกัน ↑', 'shield', 'ward', '#83c9ff'),
  SkillBoost: status('สกิล ↑', 'up', 'ward', '#79f9df'),
  Mirror: status('สะท้อน', 'mirror', 'ward', '#c7a8ff'),
  DebuffResist: status('กันดีบัฟ', 'resist', 'ward', '#6ceeff'),
  EnergyBoost: status('เร่งสกิล', 'bolt', 'ward', '#ffdc6c'),
  Cleanse: status('ชำระล้าง', 'cleanse', 'restore', '#7affc7'),
  Berserk: status('คลั่ง', 'up', 'ward', '#ffad66'),
};
export function actionStatus(event) {
  if (event.type === 'burn') return types.Burn;
  if (event.type === 'poison') return types.Poison;
  if (event.type === 'resist') return types.DebuffResist;
  if (event.type !== 'hit') return types[event.status];
}

export function badges(effects) {
  return effects
    .map(({ type, turns, value }) => {
      const info = types[type] || status(type, 'cleanse', 'ward', '#fff');
      const shield = type === 'Shield' && value != null;
      const count = shield ? fmt(value) : (turns ?? '');
      const text = esc(info.label + (shield ? ' ' + count + ' HP' : turns ? ' ' + turns + ' เทิร์น' : ''));
      return `<span class="condition" data-entry="${esc(type)}" style="color:${info.color}" role="img"
      title="${text}" aria-label="${text}">${info.glyph}<span>${esc(info.label)}</span>${esc(count)}</span>`;
    })
    .join('');
}

export function aura(effects) {
  // One layer per visual family, including when several buffs stack.
  const layers = new Set();
  for (const { type } of effects) {
    const info = types[type];
    if (info) layers.add(['Stun', 'TimeStop', 'Silence'].includes(type) ? type : info.style);
  }
  return [...layers]
    .map((key) => `<i class="aura-${key}" data-entry="${key}"><i></i><i></i><i></i></i>`)
    .join('');
}

export function updateStatuses(target, effects) {
  GameUpdates.patch($('.conditions', target), badges(effects));
  GameUpdates.patch($('.aura', target), aura(effects));
}
