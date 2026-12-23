// Rebuild the small, shared inventory/summon previews with ImageMagick.
// Fixed slots keep the resulting sheet independent of pool and sort order.
import { execFileSync } from 'node:child_process';
import { UNIT_ART } from '../public/js/data/portraits.js';
import equipment from '../public/js/data/equipment-art.js';

const heroes = Object.values(UNIT_ART).filter(key => /^h\d+$/.test(key));
const gear = Object.values(equipment);
const slots = (keys, prefix, count, folder) => Array.from({ length: count }, (_, i) => {
  const key = prefix + (i + 1);
  if (!keys.includes(key)) throw new Error('Missing artwork for ' + key);
  return 'public/img/' + folder + '/' + key + '.webp';
});
const files = [...slots(heroes, 'h', 64, 'units'), ...slots(gear, 'g', 158, 'gear')];
execFileSync('montage', [...files, '-background', '#101a33', '-tile', '15x15',
  '-geometry', '96x96+0+0', '-quality', '83', 'public/img/ui/previews.webp']);

// Keep the bestiary separate so the initial screen needn't fetch 400 enemies.
const enemies = Array.from({ length: 400 }, (_, i) => 'public/img/units/e' + (i + 1) + '.webp');
execFileSync('montage', [...enemies, '-background', '#101a33', '-tile', '20x20',
  '-geometry', '96x96+0+0', '-quality', '81', 'public/img/ui/bestiary.webp']);
