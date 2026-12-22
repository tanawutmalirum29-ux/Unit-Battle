const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { CHARACTER_DB, getCharacterStats } = require('../public/js/data/character-data');
const { GACHA_POOLS } = require('../public/js/data/gacha-data');
const { EQUIP_GACHA_POOLS } = require('../public/js/data/equip-gacha-pools');
const { UNIT_ART, ZONES, TOWER_ART } = require('../public/js/data/portraits');
const { STAGES } = require('../public/stages/n-stages');
const { BOSSES } = require('../public/js/modes/BOSS/bossmap');
const { STAGE1_FIXED_STATS } = require('../public/js/shared/inf-data');
const starter = require('../public/js/shared/starter');
const { findAvatar } = require('../game-data/cosmetics-data');

const asset = (file) => path.resolve(__dirname, '../public', file);
test('Each art key points to its own readable WebP', () => {
  const codes = Object.values(UNIT_ART);
  assert.equal(new Set(codes).size, codes.length);
  for (const id of codes) {
    const buf = readFileSync(asset('img/units/' + id + '.webp'));
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF', id);
    assert.equal(buf.toString('ascii', 8, 12), 'WEBP', id);
    assert.equal(buf.readUInt32LE(4) + 8, buf.length, id);
  }
});

test('Every hero has a portrait and an avatar, including all summon pools', () => {
  assert.equal(Object.keys(CHARACTER_DB).length, 61);
  for (const name of Object.keys(CHARACTER_DB)) {
    assert.equal(findAvatar(UNIT_ART[name])?.name, name);
  }
  for (const pool of Object.values(GACHA_POOLS)) {
    for (const card of [pool.featuredCard, ...pool.pool]) assert.ok(UNIT_ART[card.name], card.name);
  }
  assert.equal(Object.keys(GACHA_POOLS).length + Object.keys(EQUIP_GACHA_POOLS).length, 17);
});

test('All 500 stages, tower roles and four bosses resolve to artwork', () => {
  assert.equal(ZONES.length, 20);
  assert.equal(Object.keys(STAGES).length, 500);
  const names = new Set();
  for (let stage = 1; stage <= 500; stage++) {
    for (const foe of STAGES[stage]) {
      names.add(foe.name);
      assert.ok(UNIT_ART[foe.name], foe.name);
    }
  }
  assert.equal(names.size, 380);
  for (const role of Object.keys(STAGE1_FIXED_STATS)) assert.ok(UNIT_ART[role], role);
  assert.equal(Object.keys(BOSSES).length, 4);
  for (const boss of Object.values(BOSSES)) {
    assert.ok(UNIT_ART[boss.name === 'Dragon' ? 'Dragon (boss)' : boss.name], boss.name);
  }
  assert.notEqual(UNIT_ART['Dragon (boss)'], UNIT_ART.Dragon);
});

test('Each tower role and its summon have the original portrait and two exclusive variants', () => {
  const variants = new Set();
  for (const role of [...Object.keys(STAGE1_FIXED_STATS), 'Summoned Golem']) {
    const [original, ...extra] = TOWER_ART[role];
    assert.equal(original, UNIT_ART[role]);
    assert.equal(extra.length, 2);
    for (const code of extra) {
      assert.ok(!variants.has(code));
      variants.add(code);
      const buf = readFileSync(asset('img/units/' + code + '.webp'));
      assert.equal(buf.toString('ascii', 8, 12), 'WEBP', code);
      assert.equal(buf.readUInt32LE(4) + 8, buf.length, code);
    }
  }
});

test('The welcome team contains four distinct valid level-one units', () => {
  assert.equal(starter.length, 4);
  assert.equal(new Set(starter).size, 4);
  const units = starter.map(getCharacterStats);
  assert.ok(units.every((c) => c.hp > 0 && c.atk > 0 && c.def >= 0 && c.skill));
  assert.ok(units.some((c) => c.class === 'Healer'));
  assert.ok(units.some((c) => c.class === 'Tank'));
});

test('Legacy team migration and account-specific team slots survive signing back in', () => {
  const data = new Map([
    ['playerId', 'A'],
    ['deck', '[{"id":"x"},{"id":"y"}]'],
    ['selectedIndexes', '[1,0]'],
  ]);
  const scope = {
    localStorage: { getItem: (key) => data.get(key) ?? null, setItem: (key, v) => data.set(key, v) },
  };
  vm.runInNewContext(readFileSync(asset('js/core/team-store.js'), 'utf8'), scope);
  const teams = scope.loadTeamDecks();
  assert.equal(teams.length, 5);
  assert.deepEqual([...teams[0].indexes], ['y', 'x']);
  scope.setActiveDeckSlot('inf', 3);
  for (const id of ['B', 'A']) {
    for (const key of ['selectedIndexes', 'teamDecks', 'activeDeckSlot:inf']) data.delete(key);
    data.set('playerId', id);
    assert.deepEqual([...scope.loadTeamDecks()[0].indexes], id === 'A' ? ['y', 'x'] : []);
    assert.equal(scope.getActiveDeckSlot('inf'), id === 'A' ? 3 : 0);
    assert.equal(scope.getActiveDeckSlot('normal'), 0);
  }
});

test('One player shell loads one script and one stylesheet plus the install manifest', () => {
  const html = readFileSync(asset('pages/game.html'), 'utf8');
  assert.doesNotMatch(html, /<style\b|\s(?:onclick|style)=|<script(?![^>]* src=)/);
  assert.equal(html.match(/<script\b/g).length, 1);
  assert.equal(html.match(/rel="stylesheet"/g).length, 1);
  for (const screen of ['friends', 'guild', 'pvp']) {
    assert.ok(html.includes(`<template id="${screen}-view">`));
  }
  for (const [, src] of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="(\/[^"]+)"/g)) {
    assert.ok(existsSync(asset(src.slice(1))), src);
  }
  const built = readFileSync(asset('dist/game.html'), 'utf8');
  const head = built.slice(0, built.indexOf('<link'));
  assert.match(head, /name="viewport".+maximum-scale=1.+user-scalable=no/);
  assert.match(head, /<style>[^<]*touch-action:none[^<]*-webkit-touch-callout:none/);
  assert.match(head, /<script>[\s\S]*gesturestart[\s\S]*contextmenu[\s\S]*<\/script>/);
  assert.doesNotMatch(built, /viewport-start/);
  assert.doesNotMatch(readFileSync(asset('dist/game.js'), 'utf8'), /gesturestart/);
  assert.doesNotMatch(readFileSync(asset('dist/game.css'), 'utf8'), /@import/);
  for (const { src } of require('../public/manifest.json').icons)
    assert.ok(existsSync(asset(src.slice(1))), src);
});

test('All 158 equipment names and featured items link to distinct icons', () => {
  const artwork = require('../public/js/data/equipment-art');
  const items = new Set(
    Object.values(EQUIP_GACHA_POOLS)
      .flatMap((p) => [p.featuredCard, ...p.pool])
      .map((c) => c.name),
  );
  assert.equal(items.size, 158);
  const paths = new Set();
  for (const name of items) {
    const file = asset('img/gear/' + artwork[name] + '.webp');
    paths.add(file);
    assert.equal(readFileSync(file).toString('ascii', 8, 12), 'WEBP', name);
  }
  assert.equal(paths.size, items.size);
});

test('battle feedback uses damage after shields, real recovery and poison ticks', async () => {
  const { applyDamage, applyHeal, applyStatusEffects, addStatusEffect } = require('../battle/engine');
  const attacker = { name: 'A', instanceId: 'A' };
  const target = { name: 'B', instanceId: 'B', hp: 100, maxHp: 100 };
  const effects = [];
  const ctx = {
    actor: attacker, log() {},
    effect: (type, source, unit, value) => effects.push([type, value, unit.hp]),
  };
  addStatusEffect(target, { type: 'Shield', turns: 2, value: 15 }, ctx);
  await applyDamage(attacker, target, 10, ctx);
  await applyDamage(attacker, target, 24, ctx);
  applyHeal(target, 80, ctx, target);
  applyHeal(target, 5, ctx, target);
  addStatusEffect(target, { type: 'Poison', turns: 3, damage: 7 }, ctx);
  applyStatusEffects(target, ctx);
  assert.deepEqual(effects, [
    ['buff', 0, 100], ['absorb', 0, 100], ['hit', 19, 81],
    ['heal', 19, 100], ['debuff', 0, 100], ['poison', 7, 93],
  ]);
});

test('Replay reports control triggers, resistance, and a consumed mirror in order', async () => {
  const { addStatusEffect, applyStatusEffects, applyDamage, endRoundAll } = require('../battle/engine');
  const unit = { name: 'A', hp: 100, atk: 12 };
  const attacker = { name: 'B', hp: 100 };
  const events = [];
  const ctx = {
    actor: attacker, log() {},
    effect(type, source, target, value, status) { events.push([type, status]); },
  };
  addStatusEffect(unit, { type: 'TimeStop', turns: 1 }, ctx);
  applyStatusEffects(unit, ctx);
  assert.ok(!unit.skipTurn);
  endRoundAll([unit], ctx);
  applyStatusEffects(unit, ctx);
  assert.ok(unit.skipTurn);
  endRoundAll([unit], ctx);
  addStatusEffect(unit, { type: 'DebuffResist', turns: 2 }, ctx);
  addStatusEffect(unit, { type: 'Burn', turns: 2, damage: 10 }, ctx);
  addStatusEffect(unit, { type: 'Mirror', turns: 2 }, ctx);
  await applyDamage(attacker, unit, 4, ctx);
  assert.deepEqual(events, [
    ['debuff', 'TimeStop'], ['trigger', 'TimeStop'], ['buff', 'DebuffResist'],
    ['resist', undefined], ['buff', 'Mirror'], ['hit', undefined],
    ['trigger', 'Mirror'], ['hit', undefined],
  ]);
  assert.deepEqual(unit.statusEffects.map(e => e.type), ['DebuffResist']);
});
