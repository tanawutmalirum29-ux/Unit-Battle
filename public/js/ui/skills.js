// Row-major positions in the 6 × 6 skill atlas. Only labels from this closed
// table enter HTML. Engine skill keys stay intact for saves, logs and search.
const skills = [
  ['Power Strike', 'ฟันหนัก', 'โจมตีเป้าหมายเดียวด้วยพลังที่เพิ่มขึ้น'],
  ['AOE Attack', 'คลื่นพลัง', 'สร้างความเสียหายแก่ศัตรูทุกตัว'],
  ['Bomb', 'ระเบิด', 'โจมตีทั้งแถวและทะลวงเกราะบางส่วน'],
  ['Critical', 'จุดตาย', 'โจมตีคริติคอลใส่เป้าหมายเดียว'],
  ['Double Strike', 'ดาบคู่', 'ฟันซ้ำสองครั้ง หากเป้าหมายยังมีชีวิต'],
  ['Piercing Shot', 'ศรเจาะเกราะ', 'ยิงทะลุพลังป้องกันบางส่วน'],
  ['3 hit target', 'สามคม', 'โจมตีสามครั้ง ความแรงลดลงทุกครั้ง'],
  ['Heal', 'รักษา', 'ฟื้นพลังให้เพื่อนที่เหลือสัดส่วนชีวิตน้อยที่สุด'],
  ['AOE Heal', 'พรแห่งชีวิต', 'รักษาเพื่อนร่วมทีมทุกคนที่บาดเจ็บ'],
  ['Revive', 'ชุบชีวิต', 'คืนชีพเพื่อนร่วมทีมที่ล้มลง'],
  ['Charm', 'เสน่ห์', 'ทำให้ศัตรูหันไปโจมตีพวกเดียวกัน'],
  ['Blood Tribute', 'บูชาโลหิต', 'ดูดเลือดศัตรูทั้งทีมมารักษาเพื่อน'],
  ['Lifesteal', 'ดูดเลือด', 'สร้างความเสียหายแล้วฟื้นพลังชีวิตตนเอง'],
  ['Berserk Mode', 'คลั่ง', 'เมื่อชีวิตเหลือไม่เกิน 40% เพิ่มพลังโจมตีและฟันได้สองเป้าหมาย'],
  ['Burn', 'เผาไหม้', 'สร้างความเสียหายต่อเนื่อง 3 เทิร์น'],
  ['Poison', 'พิษ', 'สร้างความเสียหาย 3 เทิร์น พิษอ่อนลงทุกครั้ง'],
  ['Defense Buff', 'ตั้งโล่', 'เพิ่มพลังป้องกันให้แนวหน้า'],
  ['AOE Defense Buff', 'กำแพงโล่', 'เพิ่มพลังป้องกันให้ทั้งทีม'],
  ['Energy Boost', 'เติมพลัง', 'ลดเวลารอใช้สกิลของเพื่อนร่วมทีม'],
  ['Silence', 'ผนึก', 'ลดโอกาสที่เป้าหมายจะใช้สกิล'],
  ['AOE Silence', 'เขตผนึก', 'ลดโอกาสใช้สกิลของศัตรูทั้งทีม'],
  ['Skill Boost', 'เสริมเวท', 'เพิ่มโอกาสใช้สกิลให้เพื่อนร่วมทีม'],
  ['Cleanse', 'ชำระล้าง', 'ล้างสถานะผิดปกติของทีม'],
  ['Time Stop', 'หยุดเวลา', 'ทำให้ศัตรูข้ามเทิร์นถัดไป'],
  ['AOE Time Stop', 'หยุดกาล', 'ทำให้ศัตรูทั้งทีมข้ามเทิร์นถัดไป'],
  ['Mirror', 'กระจกสะท้อน', 'สวนกลับหนึ่งครั้งเมื่อถูกโจมตี'],
  ['Stun', 'มึนงง', 'ทำความเสียหายและหยุดศัตรู 1 เทิร์น'],
  ['AOE Stun', 'พายุสายฟ้า', 'โจมตีและหยุดศัตรูทั้งทีม 1 เทิร์น'],
  ['Summon', 'อัญเชิญ', 'เรียกโกเลมออกมาช่วยต่อสู้'],
  ['Freeze', 'แช่แข็ง', 'โจมตีด้วยน้ำแข็งและหยุดเป้าหมาย 1 เทิร์น'],
  ['เพลิงมังกร', 'เพลิงมังกร', 'พ่นไฟโจมตีศัตรูทุกตัว'],
  ['AOE Attack Boss', 'ดาวตก', 'โจมตีหมู่ด้วยพลังของบอส'],
  ['Piercing', 'แทงทะลุ', 'แทงทะลวงเกราะเป้าหมาย'],
  ['None', 'โจมตีปกติ', 'ใช้การโจมตีพื้นฐาน'],
  ['SummonMinions', 'เรียกบริวาร', 'เรียกลูกสมุนออกมาช่วยสู้'],
];
const aliases = new Map([
  ['Aoe Defense Buff', 'AOE Defense Buff'], ['Berserk', 'Berserk Mode'],
  ['Berserk Guardian', 'Berserk Mode'], ['Piercing Shot Mage', 'Piercing Shot'],
  ['Lifesteal Lord', 'Lifesteal'],
]);
export function skillIcon(skill = '', cooldown = 0, decorative = false) {
  const key = (skill || '').replace(/ L[123]$/, '');
  const level = skill?.match(/ L([123])$/)?.[1];
  const i = skills.findIndex(([id]) => id === (aliases.get(key) || key));
  const index = i < 0 ? 33 : i;
  const [, name, text] = skills[index];
  const wait = cooldown > 0 ? ` · รอ ${Number(cooldown)} เทิร์น` : '';
  const label = name + (level ? ' ระดับ ' + level : '') + ' · ' + text + wait;
  const attrs = decorative ? 'aria-hidden="true"' : `type="button" title="${label}" aria-label="${label}" data-skill`;
  const tag = decorative ? 'span' : 'button';
  return `<${tag} class="skill-art${wait ? ' cooling' : ''}" ${attrs} style="--sx:${index % 6 * 20}%;--sy:${Math.floor(index / 6) * 20}%">
    ${wait ? `<span>${Number(cooldown)}</span>` : level && !decorative ? `<i>${level}</i>` : ''}</${tag}>`;
}
