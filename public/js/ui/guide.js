import { $, icon, link, modal, closeModal } from './shared.js';
import { skillIcon } from './skills.js';
import { enabled, toggleSound } from './sound.js';

const pages = [
  ['ตั้งแนวรบ', 'shield', 'แตะการ์ดในคลังเพื่อเพิ่มเข้าทีม แตะ × เพื่อนำออก วางผู้พิทักษ์หน้าและผู้รักษาหลัง เข้าสู่ระบบเพื่อบันทึกอัตโนมัติได้ 5 ทีม', 'deck', 'จัดทีม'],
  ['อ่านสนามรบ', 'battle', 'ตัวละครใช้สกิลเอง แตะภาพเพื่อดูผล ตัวเลขบนภาพที่มืดลงคือเทิร์นที่ต้องรอ ปรับความเร็วได้ถึง ×4 หากหลุดให้แตะสู้ต่อ', 'game', 'ไปต่อสู้'],
  ['ผ่านบอสแรก', 'hammer', 'ก่อนด่าน 5 ลองเพิ่มเลเวลอัศวินหรือนักธนู ผ่านครั้งแรกได้เหรียญมากที่สุด เล่นซ้ำเก็บชาร์ดได้ทุกครั้ง', 'upgrade', 'เพิ่มเลเวล'],
  ['เลือกตู้ก่อนสุ่ม', 'crystal', 'แต่ละตู้นับการันตีแยกกัน เมื่อได้ระดับที่ระบุหรือสูงกว่าจะเริ่มนับใหม่ สุ่ม 3 ครั้งลด 10% และ 10 ครั้งลด 20%', 'GACHA', 'ดูตู้สุ่ม'],
];
let current = 0;
const speaker = (key, label) =>
  `<button class="btn" data-do="sound" data-id="${key}" aria-pressed="${enabled(key)}">${label} · ${enabled(key) ? 'เปิด' : 'ปิด'}</button>`;
function render() {
  const [heading, art, body, target, label] = pages[current];
  modal('วิธีเล่นและเสียง', `<div class="guide-page popup-scroll">
    <div class="line">${speaker('effects','เสียงเอฟเฟกต์')}${speaker('music','เพลง')}</div>
    <div class="guide-heading">${icon(art)}<h3>${heading}</h3><small>${current + 1} / ${pages.length}</small></div>
    ${current === 1 ? `<div class="skill-pair">${['Power Strike L1','Heal L1','Freeze L1','Burn L1'].map(k => skillIcon(k)).join('')}</div>` : ''}
    <p>${body}</p>
    <div class="actions"><button class="btn" data-do="step" data-id="-1">${current ? 'ย้อนกลับ' : 'ข้าม'}</button>
      ${link(target, label, 'btn map')}
      <button class="btn gold" data-do="step" data-id="1">${current === pages.length - 1 ? 'เข้าใจแล้ว' : 'ถัดไป'}</button></div>
    </div>`, { layout: 'guide' });
}
export function guideAction(cmd, id) {
  if (cmd === 'guide') {
    current = 0;
    localStorage.setItem('guideSeen', '1');
    $('#mast .guide-tool')?.classList.remove('unread');
    $('.guide-invite')?.remove();
  } else if (cmd === 'sound') {
    toggleSound(id);
  } else {
    current += Number(id);
    if (!pages[current]) return closeModal();
  }
  render();
}
