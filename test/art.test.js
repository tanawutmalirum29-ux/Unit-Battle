const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const art = require('../public/js/data/art');
const { UNIT_ART } = require('../public/js/data/portraits');
const gear = require('../public/js/data/equipment-art');
const { AVATAR_CATALOG, FRAME_CATALOG } = require('../game-data/cosmetics-data');
const { GUILD_EMBLEMS, guildEmblem } = require('../game-data/guild-data');
const { BADGE_CATALOG } = require('../game-data/badges-data');
const { PVP_TIERS } = require('../game-data/pvp-data');

test('the game bundle and player catalogs contain no emoji', () => {
  const emoji = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3]/u;
  for (const ext of ['html', 'js', 'css']) {
    const body = readFileSync('public/dist/game.' + ext, 'utf8');
    assert.equal(body.match(emoji)?.[0], undefined, 'game.' + ext);
  }
  assert.doesNotMatch(JSON.stringify([AVATAR_CATALOG, FRAME_CATALOG, GUILD_EMBLEMS, BADGE_CATALOG, PVP_TIERS]), emoji);
  assert.equal(art.text('ด่าน 9\u{1f6e1}\ufe0f\u{1f44d}\u{1f3fb}2\ufe0f\u20e3\u{1f1f9}\u{1f1ed}'), 'ด่าน 9');
});

test('saved guild emblems, player covers and frames resolve to distinct game art', () => {
  assert.equal(guildEmblem('\u2694\ufe0f'), 'sword');
  assert.equal(guildEmblem('\u{1f409}'), 'dragon');
  assert.equal(guildEmblem('unknown'), 'shield');
  for (const key of GUILD_EMBLEMS) {
    assert.equal(guildEmblem(key), key);
    assert.ok(Object.hasOwn(art.avatars, key));
  }
  const symbols = AVATAR_CATALOG.filter(a => !/^h\d+$/.test(a.key));
  assert.deepEqual(symbols.map(a => a.key), Object.keys(art.avatars));
  assert.equal(new Set(symbols.map(a => art.symbol(a.key))).size, 20);
  const frames = FRAME_CATALOG.map(f => art.frame(f.key));
  assert.ok(frames.every(Boolean));
  assert.equal(new Set(frames).size, FRAME_CATALOG.length);
  assert.equal(art.frame(null), '');
});

test('each hero and item has a separate slot on the shared preview sheet', () => {
  const codes = [...Object.values(UNIT_ART).filter(c => c.startsWith('h')), ...Object.values(gear)];
  const tiles = codes.map(c => art.preview(c, 'unit-thumb'));
  assert.ok(tiles.every(tile => tile.includes('preview-art')));
  assert.equal(new Set(tiles).size, codes.length);
  assert.ok(art.preview('e400', 'portrait').includes('enemy-art'));
  assert.equal(art.preview('unknown', 'portrait'), '');
});
