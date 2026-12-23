// Sprite order is part of the artwork, independent of inventory/pool order.
const GameArt = (() => {
  const avatars = {
    shield: 'โล่นักรบ', sword: 'ดาบคู่', dragon: 'มังกร', wolf: 'หมาป่า', eagle: 'อินทรี',
    fire: 'เปลวเพลิง', ice: 'น้ำแข็ง', lightning: 'สายฟ้า', star: 'ดวงดาว', moon: 'จันทรา',
    crown: 'มงกุฎ', skull: 'กะโหลก', ghost: 'วิญญาณ', demon: 'ปีศาจ', angel: 'เทวทูต',
    robot: 'จักรกล', alien: 'เอเลี่ยน', ninja: 'นินจา', wizard: 'จอมเวท', genie: 'ยักษ์จินนี่',
  };
  const emblems = ['shield', 'sword', 'dragon', 'fire', 'ice', 'star', 'moon', 'crown', 'skull', 'eagle', 'wolf', 'lightning'];
  const symbols = Object.keys(avatars);

  // [ring design, hue rotation]. All surfaces use the same variant for a reward.
  const frames = {
    frame_stage_30: [0, 0], frame_stage_80: [1, 0], frame_stage_200: [2, 32],
    frame_stage_350: [3, 80], frame_stage_500: [5, 205],
    frame_inf_100: [1, -42], frame_inf_500: [3, -62], frame_inf_1000: [4, 156],
    frame_guild_20: [0, 95], frame_guild_40: [1, -108],
    frame_boss_1m: [1, 102], frame_boss_5m: [3, 0],
    frame_leaderboard_top10: [2, 0],
    frame_login_30: [0, 165], frame_login_100: [1, 42], frame_login_365: [2, -58],
    frame_playtime_1d: [3, -128], frame_playtime_30d: [4, -67], frame_playtime_365d: [5, 32],
    frame_guild_shop_dragon: [4, 0], frame_guild_shop_phoenix: [5, 0],
  };

  function position(index, cols, rows) {
    return (index % cols) * 100 / (cols - 1) + '% ' + Math.floor(index / cols) * 100 / (rows - 1) + '%';
  }

  function symbol(key, cls = 'emblem-art') {
    if (!Object.hasOwn(avatars, key)) key = 'shield';
    return `<span role="img" aria-label="${avatars[key]}" class="symbol-art ${cls}" style="background-position:${position(symbols.indexOf(key), 5, 4)}"></span>`;
  }

  function frame(key) {
    if (!Object.hasOwn(frames, key)) return '';
    const [slot, hue] = frames[key];
    return `<span aria-hidden="true" class="frame-art" style="background-position:${position(slot, 3, 2)};filter:hue-rotate(${hue}deg)"></span>`;
  }

  // See scripts/pack-art.mjs. A single decoded image covers all summon pools.
  function tile(code) {
    if (!/^[ehg][1-9]\d*$/.test(code)) return [];
    const type = code[0], n = Number(code.slice(1));
    if (type === 'e') return n <= 400 ? ['enemy-art', position(n - 1, 20, 20)] : [];
    if (n > (type === 'g' ? 158 : 64)) return [];
    const index = (type === 'g' ? 64 : 0) + n - 1;
    return ['preview-art', position(index, 15, 15)];
  }

  function preview(code, cls) {
    const [sheet, pos] = tile(code);
    return sheet ? `<span aria-hidden="true" class="${cls} ${sheet}" style="background-position:${pos}"></span>` : '';
  }

  // Opaque full-size art covers its preview as soon as the browser decodes it.
  function full(code, cls, src, alt = '') {
    const [sheet, pos] = tile(code);
    const style = sheet ? ` style="background-position:${pos}"` : '';
    return `<img class="${cls} ${sheet || ''}"${style} src="${src}" alt="${alt}" decoding="sync">`;
  }

  // Legacy mail, battle history and player-provided display text.
  function text(value) {
    return String(value ?? '').replace(/[#*0-9]\uFE0F?\u20E3|[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D]/gu, '');
  }

  function badge(key) {
    return `<span aria-hidden="true" class="gicon-${/^[a-z-]+$/.test(key) ? key : 'medal'}"></span>`;
  }

  return { avatars, emblems, frames, symbol, frame, preview, full, badge, text };
})();
if (typeof module !== 'undefined') module.exports = GameArt;
