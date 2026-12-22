// Browser checks run entirely against disposable local Workers storage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { startLocalWorker } from '../db/local-worker.mjs';

const sizes = [[944, 545], [1180, 680], [390, 844], [320, 510], [844, 390], [667, 320]];
async function frame(page, [width, height]) {
  await page.setViewportSize({ width, height });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function checkScreen(page) {
  const issues = await page.evaluate(() => {
    const errors = [];
    const doc = document.scrollingElement;
    if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth || scrollX || scrollY ||
        visualViewport.scale !== 1) errors.push('viewport moved or scaled');
    for (const el of document.querySelectorAll('button, input, select, a[href], .combatant, .pager')) {
      const r = el.getBoundingClientRect();
      if (!el.offsetWidth || getComputedStyle(el).visibility === 'hidden') continue;
      const name = el.id || el.dataset.do || el.className || el.tagName;
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
        errors.push(name + ' off screen');
      }
      for (let parent = el.parentElement; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        const box = parent.getBoundingClientRect();
        if ((style.overflowY !== 'visible' && (r.bottom > box.bottom + 2 || r.top < box.top - 2)) ||
            (style.overflowX !== 'visible' && (r.right > box.right + 2 || r.left < box.left - 2))) {
          errors.push(name + ' clipped by ' + (parent.id || parent.className));
          break;
        }
        if (style.position === 'fixed') break;
      }
    }
    return errors;
  });
  assert.deepEqual(issues, [], page.url() + ' ' + JSON.stringify(page.viewportSize()) + ' ' + issues.join(', '));
}

test('player screens fit, reject scroll and pinch, and page through long lists', async (t) => {
  const worker = await startLocalWorker({ DATABASE_URL: '' }, { test: true });
  t.after(() => worker.stop());
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('dialog', async (dialog) => {
    errors.push('native ' + dialog.type());
    await dialog.dismiss();
  });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(worker.root);
  await page.waitForSelector('.preparation');

  await t.test('wheel, keys, drag and two-finger pinch', async () => {
    await frame(page, [390, 844]);
    await page.mouse.wheel(800, 2000);
    await page.keyboard.press('PageDown');
    await page.keyboard.press('Control+=');
    await page.evaluate(() => scrollTo(2000, 2000));
    const cdp = await page.context().newCDPSession(page);
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    for (const fingers of [1, 2]) {
      const points = d => [{ x: 180 - d, y: 400 - 2 * d, id: 1 }, { x: 210 + d, y: 400 + 2 * d, id: 2 }].slice(0, fingers);
      await send('touchStart', points(0));
      for (const d of [10, 40, 80, 120, 160]) await send('touchMove', points(d));
      await send('touchEnd', []);
    }
    await checkScreen(page);
    assert.equal(await page.evaluate(() =>
      ['wheel', 'gesturestart', 'dblclick'].every(type =>
        !document.body.dispatchEvent(new Event(type, { bubbles: true, cancelable: true })))), true);
  });

  await t.test('home, stage picker and PIN form', async () => {
    for (const size of sizes) {
      await frame(page, size);
      await checkScreen(page);
    }
    await page.locator('[data-do="map"]').tap();
    await page.waitForSelector('#shade .pager:visible');
    await checkScreen(page);
    const stages = page.locator('#shade .stage-row:visible');
    const first = await stages.first().innerText();
    await page.locator('#shade .pager button:last-child').tap();
    assert.notEqual(await stages.first().innerText(), first);
    await page.locator('#shade [data-close]').tap();
    await page.locator('[data-do="account"]').tap();
    await page.locator('#authui-submit').tap();
    await page.waitForSelector('#authui-error:visible');
    for (const size of sizes) {
      await frame(page, size);
      await checkScreen(page);
    }
    await page.locator('#authui-toggle').tap();
    await page.locator('#authui-username').fill('ViewportTest');
    await page.locator('#authui-pin').fill('7012');
    await Promise.all([page.waitForEvent('load'), page.locator('#authui-submit').tap()]);
    await page.waitForSelector('.preparation');
    assert.equal(await page.evaluate(() => localStorage.username), 'ViewportTest');
  });

  await t.test('the bag shows each memory tier using the shared artwork', async () => {
    await frame(page, [944, 545]);
    await page.locator('[data-do="inventory"]').tap();
    const pieces = page.locator('#shade .memory-piece:visible');
    await pieces.first().waitFor();
    const positions = await pieces.evaluateAll(async (nodes) => {
      const sprite = new Image();
      sprite.src = '/img/ui/memory.webp';
      await sprite.decode();
      return nodes.filter((node) => getComputedStyle(node).backgroundImage.includes(sprite.src))
        .map((node) => getComputedStyle(node).backgroundPositionX);
    });
    assert.equal(new Set(positions).size, 5);
    await checkScreen(page);
    await page.locator('#shade [data-close]').tap();
  });

  await t.test('roster, summons, shop, catalog and social pages', async () => {
    for (const path of ['deck', 'upgrade', 'equip', 'GACHA', 'GACHAE', 'shop', 'friends', 'guild', 'pvp', 'codex']) {
      await page.goto(worker.root + '/pages/' + path + '.html');
      await page.waitForSelector('.collection, .banners, #social .tabs');
      for (const size of sizes) {
        await frame(page, size);
        await checkScreen(page);
      }
    }
    const first = page.locator('#collection .unit:visible').first();
    const before = await first.getAttribute('data-id');
    await page.locator('#app .pager button:last-child').tap();
    assert.notEqual(await first.getAttribute('data-id'), before);
    await page.locator('#find').fill('อัศวิน');
    await page.waitForSelector('#collection .unit:visible');
    await checkScreen(page);
  });

  await t.test('CSS choices, confirmation and prompt keep team controls mounted', async () => {
    await page.goto(worker.root + '/pages/deck.html');
    await page.waitForSelector('#teams');
    assert.equal(await page.locator('select').count(), 0);
    const team = await page.locator('#teams').elementHandle();
    await team.tap();
    await page.waitForSelector('.ui-popup-choice .choice-option[aria-pressed=true]');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('#teams').value === '1');
    assert.equal(await team.evaluate(el => el.isConnected), true);
    await team.tap();
    await page.locator('.choice-option').first().tap();
    await page.locator('#role').tap();
    for (const size of sizes) {
      await frame(page, size);
      await checkScreen(page);
    }
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#role').getAttribute('value'), 'Summoner');
    await page.locator('[data-do=clear]').tap();
    await page.waitForSelector('.ui-popup-confirm');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.member').count(), 4);
    await page.locator('[data-do=rename]').tap();
    await page.locator('.ui-popup-input').fill('กองหน้า');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('#teams').textContent === 'กองหน้า');
    assert.equal(await team.evaluate(el => el.isConnected), true);
  });

  await t.test('claim updates the label and balance without refetching or losing the catalog page', async () => {
    await frame(page, [944, 545]);
    await page.goto(worker.root + '/pages/codex.html');
    await page.locator('#collection + .pager button:last-child').tap();
    const first = await page.locator('#collection .unit:visible').first().elementHandle();
    const balance = await page.locator('#balance').elementHandle();
    const before = await balance.innerText();
    await page.locator('[data-do=quests]').tap();
    await page.waitForSelector('#dailyFabLoginClaimBtn');
    const streak = await page.locator('.daily-fab-streak-row').elementHandle();
    const loads = [];
    const record = req => {
      if (/\/api\/(economy|daily)\//.test(req.url())) loads.push(new URL(req.url()).pathname);
    };
    page.on('request', record);
    const [res] = await Promise.all([
      page.waitForResponse(r => r.url().endsWith('/daily/login/claim')),
      page.locator('#dailyFabLoginClaimBtn').tap(),
    ]);
    const result = await res.json();
    await page.waitForSelector('.daily-fab-claimed-label');
    await frame(page, [944, 545]);
    page.off('request', record);
    assert.equal(await balance.innerText(), Number(result.money).toLocaleString('en-US'));
    assert.notEqual(await balance.innerText(), before);
    assert.deepEqual(loads, ['/api/daily/login/claim']);
    assert.equal(await streak.evaluate(el => el.isConnected), true);
    await page.locator('#dailyFabCloseBtn').tap();
    assert.equal(await first.evaluate(el => el === document.querySelector('#collection .unit:not([data-off-page])')), true);
    await checkScreen(page);
  });

  await t.test('both teams and battle results', async () => {
    await page.goto(worker.root);
    await page.waitForSelector('.preparation');
    const reply = page.waitForResponse(r => r.url().endsWith('/turn'));
    await page.locator('[data-do="fight"]').tap();
    await page.waitForSelector('#field .rival .combatant');
    const firstBar = await page.locator('#field .health i').first().elementHandle();
    for (const size of sizes) {
      await frame(page, size);
      await checkScreen(page);
      const a = await page.locator('#field .ally').boundingBox();
      const b = await page.locator('#field .rival').boundingBox();
      assert.ok(a.x + a.width <= b.x && Math.abs(a.width - b.width) < 2);
    }
    const turn = await (await reply).json();
    assert.ok(turn.actions.some(a => a.targetId && Number.isFinite(a.hp)));
    await page.waitForSelector('.battle-fx .fx-number');
    for (const speed of [2, 3, 4]) {
      await page.locator(`[data-do=speed][data-id="${speed}"]`).tap();
      assert.equal(await page.locator('.speed .gold').getAttribute('data-id'), String(speed));
    }
    await page.waitForFunction(() => document.getElementById('round')?.textContent === 'เทิร์น 2');
    assert.equal(await firstBar.evaluate(el => el.isConnected), true);
    await page.waitForSelector('.result .end-actions', { timeout: 45000 });
    await checkScreen(page);
  });
  assert.deepEqual(errors, []);
});
