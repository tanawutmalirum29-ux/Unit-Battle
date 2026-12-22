import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { build, transform } from 'esbuild';

// The data tables also run under CommonJS in the engine. Preserve their
// browser declarations in one classic script, before the scoped UI modules.
const scripts = [
  'js/core/net-guard.js',
  'js/core/viewport.js',
  'js/core/pwa-register.js',
  'js/core/updates.js',
  'js/core/ui-popup.js',
  'js/core/api.js',
  'js/core/auth-ui.js',
  'js/core/team-store.js',
  'js/shared/battle-math.js',
  'js/shared/starter.js',
  'js/data/character-data.js',
  'js/data/portraits.js',
  'js/data/upgrade-formulas.js',
  'js/data/skill-upgrade-formulas.js',
  'js/data/gacha-data.js',
  'js/data/equipment-art.js',
  'js/data/equip-gacha-pools.js',
  'js/core/drops.js',
  'stages/n-stages.js',
  'js/modes/BOSS/bossmap.js',
  'js/core/mail-fab.js',
  'js/core/daily-fab.js',
  'js/core/account-panel.js',
  'js/core/presence.js',
  'js/core/profile-peek.js',
];
const files = await Promise.all(scripts.map((path) => readFile('public/' + path, 'utf8')));
const options = { minify: true, charset: 'utf8', target: 'es2022' };
const [classic, ui] = await Promise.all([
  transform(files.join('\n;\n'), { ...options, define: { module: 'undefined' } }),
  build({ ...options, entryPoints: ['public/js/ui/app.js'], bundle: true, format: 'iife', write: false }),
  build({
    ...options,
    entryPoints: ['public/css/player.css'],
    bundle: true,
    external: ['/img/*', '/fonts/*'],
    outfile: 'public/dist/game.css',
  }),
]);
await mkdir('public/dist', { recursive: true });
await writeFile('public/dist/game.js', classic.code + ';' + ui.outputFiles[0].text);
