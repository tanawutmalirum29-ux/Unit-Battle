// Keep browser bookmarks, PWA launch URLs and the SPA on the same paths.
const home = '/pages/game.html';
const screens = ['game', 'deck', 'upgrade', 'upgradeskills', 'equip', 'GACHA', 'GACHAE', 'shop', 'codex',
  'friends', 'guild', 'pvp', 'inf', 'boss', 'account'];
const aliases = Object.fromEntries(screens.map((name) => [`/pages/${name}.html`, '/dist/game.html']));
aliases['/admin-251029'] = '/pages/admin-251029.html';

module.exports = { home, aliases };
