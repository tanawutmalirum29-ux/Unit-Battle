import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { build, transform } from 'esbuild';

// The data tables also run under CommonJS in the engine. Preserve their
// browser declarations in one classic script, before the scoped UI modules.
const scripts = [
  'js/core/net-guard.js',
  'js/core/pwa-register.js',
  'js/core/updates.js',
  'js/core/ui-popup.js',
  'js/core/api.js',
  'js/core/auth-ui.js',
  'js/core/team-store.js',
  'js/shared/battle-math.js',
  'js/shared/starter.js',
  'js/shared/inf-data.js',
  'js/shared/summon-rules.js',
  'js/data/character-data.js',
  'js/data/art.js',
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
// Inline the two small viewport guards so even a stalled first request for
// game.css or game.js cannot leave a zoomable window during navigation.
async function gameDocument() {
  const [source, css, js] = await Promise.all([
    readFile('public/pages/game.html', 'utf8'),
    readFile('public/css/viewport-start.css', 'utf8').then((text) =>
      transform(text, { ...options, loader: 'css' }),
    ),
    readFile('public/js/core/viewport.js', 'utf8').then((text) => transform(text, options)),
  ]);
  const marker = '<!-- viewport-start -->';
  if (!source.includes(marker)) throw new Error('Missing viewport-start marker in game.html');
  return source.replace(marker, () => `<style>${css.code}</style><script>${js.code}</script>`);
}

const [html, classic, ui] = await Promise.all([
  gameDocument(),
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
await Promise.all([
  writeFile('public/dist/game.html', html),
  writeFile('public/dist/game.js', classic.code + ';' + ui.outputFiles[0].text),
]);
