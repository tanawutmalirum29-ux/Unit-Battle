import { sound } from './sound.js';
import { skillIcon } from './skills.js';
import { $, fmt } from './shared.js';
import { actionStatus, updateStatuses } from './statuses.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const names = {
  hit: 'โจมตี', absorb: 'ป้องกัน', dodge: 'หลบหลีก', heal: 'รักษา', revive: 'ฟื้นคืนชีพ',
  resist: 'ต้านทาน', buff: 'เสริมพลัง', debuff: 'ลดพลัง', burn: 'ไฟไหม้', poison: 'พิษ', execute: 'ปลิดชีพ',
};
const colors = {
  slash: '#ffb139', arrow: '#5bf5ff', magic: '#c296ff', fire: '#ff6943',
  restore: '#4bffae', ward: '#60c5ff', curse: '#e379ff', venom: '#b6ef62', evade: '#bcd7ff',
};

function styleFor(type, role) {
  if (type === 'heal' || type === 'revive') return 'restore';
  if (type === 'buff' || type === 'absorb' || type === 'resist') return 'ward';
  if (type === 'dodge') return 'evade';
  if (type === 'debuff') return 'curse';
  if (type === 'poison') return 'venom';
  if (type === 'burn' || role === 'Bomb') return 'fire';
  if (role === 'Rogue' || role === 'Rogue1') return 'arrow';
  if (['Mage', 'Trickster', 'CC', 'Summoner', 'Helper'].includes(role)) return 'magic';
  return 'slash';
}

function actionLabel(event) {
  if (event.type === 'absorb' || event.type === 'resist') return names[event.type];
  return actionStatus(event)?.label || names[event.type] || event.status;
}

function center(card) {
  const rect = card.firstElementChild.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

// Effects sit in a pointer-transparent layer. The origin and destination are the
// live portraits, including when the phone switches to a two-column squad.
function sprite(layer, kind, point, color, frames, duration, text, glyph) {
  const el = document.createElement('span');
  el.className = 'fx-' + kind;
  el.style.left = point.x + 'px';
  el.style.top = point.y + 'px';
  el.style.color = color;
  if (text) el.textContent = text;
  if (glyph) el.innerHTML = glyph;
  layer.append(el);
  if (reduced.matches || !el.animate) {
    setTimeout(() => el.remove(), duration);
    return;
  }
  const anim = el.animate(frames, { duration, fill: 'both' });
  anim.onfinish = () => el.remove();
  anim.oncancel = () => el.remove();
}

function projectile(layer, from, to, style, time) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);
  const at = t => `translate(${dx*t}px,${dy*t}px) rotate(${angle}rad)`;
  sprite(layer, 'bolt ' + style, from, colors[style], [
    { transform: at(0) + ' scaleX(.12)', opacity: 0 },
    { transform: at(.12), opacity: 1, offset: .24 },
    { transform: at(1), opacity: 1 },
  ], time);
}

function burst(layer, point, style, time, strong, info) {
  const color = info?.color || colors[style];
  const positive = style === 'restore' || style === 'ward';
  sprite(layer, 'wave', point, color, [
    { scale: '.15', opacity: 1 }, { scale: strong ? '1.55' : '1', opacity: 0 },
  ], time);
  if (info) {
    sprite(layer, 'sigil', point, color, [
      { scale: '.35', opacity: 0 },
      { scale: '1.15', opacity: 1, offset: .22 },
      { scale: '1', opacity: 1, offset: .68 },
      { scale: '.94', opacity: 0, transform: 'translateY(-10px)' },
    ], Math.max(230, time * 1.3), null, info.glyph);
  } else if (style === 'slash' || style === 'arrow') {
    for (const angle of strong ? [-36, 38] : [-36]) {
      sprite(layer, 'cut', point, color, [
        { rotate: angle + 'deg', scale: '0 1', opacity: 1 },
        { rotate: angle + 'deg', scale: '1 1', opacity: 1, offset: .25 },
        { rotate: angle + 'deg', scale: '1.2 0', opacity: 0 },
      ], time * .88);
    }
  } else if (positive) {
    sprite(layer, style === 'ward' ? 'shield' : 'plus', point, color, [
      { scale: '.25', opacity: 0 }, { scale: '1.2', opacity: 1, offset: .28 },
      { scale: '1', opacity: 1, offset: .7 }, { scale: '1', opacity: 0 },
    ], time);
  }
  if (style === 'fire' || style === 'venom') {
    for (let i = -3; i <= 3; i++) {
      const origin = { x: point.x + i * 9, y: point.y + 16 };
      const rise = 36 + (i % 3 + 2) * 12;
      sprite(layer, style === 'fire' ? 'ember' : 'bubble', origin, color, [
        { scale: '.4', opacity: 0 },
        { scale: '1', opacity: 1, offset: .2 },
        { transform: `translate(${i * 6}px,-${rise}px)`, scale: '.5', opacity: 0 },
      ], time * (1.6 + .1 * i));
    }
    return;
  }
  const count = strong ? 12 : 7;
  for (let i = 0; i < count; i++) {
    const angle = i * 2 * Math.PI / count + .22;
    const radius = (i % 3 + 3) * (strong ? 15 : 10);
    const ray = `rotate(${angle}rad)`;
    const end = positive ? `translate(${Math.cos(angle) * 36}px,${-radius}px)`
      : `${ray} translateX(${radius}px)`;
    sprite(layer, positive ? 'star' : 'spark', point, i % 3 ? color : '#fff', [
      { transform: positive ? 'scale(1)' : ray, opacity: 1 },
      { transform: end + ' scale(.15)', opacity: 0 },
    ], time * (1 + .12 * (i % 3)));
  }
}

function impact(layer, target, event, style, duration) {
  const { type, value, hp, skill, statusEffects } = event;
  const info = actionStatus(event);
  const positive = ['ward','restore'].includes(style);
  const dodge = type === 'dodge';
  const color = info?.color || colors[style];
  const pos = center(target);
  const side = target.closest('.ally') ? 1 : -1;
  if (hp != null) {
    const max = +target.dataset.max;
    const bar = $('.health i', target);
    bar.style.width = Math.min(100, hp * 100 / max) + '%';
    $('.hp', target).textContent = fmt(hp) + ' / ' + fmt(max);
    target.classList.toggle('out', hp <= 0);
  }
  if (statusEffects || hp <= 0) updateStatuses(target, hp <= 0 ? [] : statusEffects);
  if (!reduced.matches) {
    const offset = positive ? 0 : -side * (dodge ? 15 : 5);
    target.animate([
      { translate: '0', filter: 'brightness(1)' },
      { translate: offset + 'px', filter: 'brightness(1.65)', boxShadow: 'inset 0 0 25px ' + color, offset: .19 },
      { translate: -offset * .4 + 'px', filter: 'brightness(1.12)', offset: .46 },
      { translate: '0', filter: 'brightness(1)' },
    ], duration);
    if (!dodge) burst(layer, pos, style, duration, !!skill || type === 'revive', info);
  }
  const label = value ? (positive ? '+' : '−') + fmt(value)
    : actionLabel(event);
  const x = pos.x + side * Math.min(128, target.offsetWidth * .32);
  sprite(layer, 'number', { x, y: pos.y - Math.min(12, target.offsetHeight * .14) }, positive || type !== 'hit' ? color : skill ? '#ffe26c' : '#fff6da', [
    { transform: 'scale(.55)', opacity: 0 },
    { transform: 'translateY(-5px) scale(1.2)', opacity: 1, offset: .17 },
    { transform: 'translateY(-18px)', opacity: 1, offset: .62 },
    { transform: 'translateY(-34px) scale(.87)', opacity: 0 },
  ], Math.max(280, duration * 1.48), label);
}

export const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function playAction(layer, nodes, events, speed, onImpact) {
  const first = events[0];
  const source = nodes.get(first.attackerId);
  const info = actionStatus(first);
  const style = info?.style || styleFor(first.type, source?.dataset.role);
  const color = info?.color || colors[style];
  const windup = (first.skill ? 164 : 106) / speed;
  const duration = (first.skill ? 275 : 196) / speed;
  const heading = $('#battle-call');
  const actor = source || nodes.get(first.targetId);
  const name = actor ? $('b', actor).textContent + ' · ' : '';
  heading.textContent = name + (first.skill ? '' : actionLabel(first));
  if (first.skill) heading.insertAdjacentHTML('beforeend', skillIcon(first.skill, 0, true));
  heading.style.color = color;
  if (source && !reduced.matches) {
    const dir = source.closest('.ally') ? 1 : -1;
    const from = center(source);
    source.animate([
      { translate: '0' },
      { translate: (-3 * dir) + 'px', offset: .13 },
      { translate: (dir * (style === 'slash' ? 13 : 5)) + 'px',
        boxShadow: '0 0 12px ' + color + ', inset 0 0 15px ' + color, borderColor: color, offset: .4 },
      { translate: '0' },
    ], windup + duration * .8);
    for (const event of events) {
      const target = nodes.get(event.targetId);
      if (target && source !== target) projectile(layer, from, center(target), style, windup);
    }
  }
  await delay(windup);
  if (!layer.isConnected) return;
  sound(first.type === 'heal' ? 'heal' : first.skill ? 'skill' : 'hit');
  onImpact();
  for (const event of events) {
    const target = nodes.get(event.targetId);
    if (target) impact(layer, target, event, style, duration);
  }
  await delay(duration * .83);
}
