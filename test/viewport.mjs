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

async function swipeUp(cdp, x, y) {
  const touch = (type, dy) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: y - dy, id: 1 }],
  });
  await touch('touchStart', 0);
  for (const dy of [20, 45, 75, 110]) await touch('touchMove', dy);
  await touch('touchEnd');
}

// A real touch fling can consume the next tap while scrolling is still active.
// Wait for native scrolling to settle before testing a separate control.
async function settleScroll(locator) {
  await locator.evaluate(el => new Promise((resolve, reject) => {
    const start = performance.now();
    let last = el.scrollTop, stable = start;
    function tick(now) {
      if (el.scrollTop !== last) { last = el.scrollTop; stable = now; }
      if (now - stable >= 220) return resolve();
      if (now - start > 5000) return reject(new Error('Native scrolling did not settle'));
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }));
}

async function checkScreen(page) {
  const issues = await page.evaluate(() => {
    const errors = [];
    const doc = document.scrollingElement;
    if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth || scrollX || scrollY ||
        visualViewport.scale !== 1) errors.push('viewport moved or scaled');
    // List items can extend past the viewport, but each list itself must fit.
    for (const el of document.querySelectorAll('button:not([data-do="catalog-item"], #dailyFabBody button), input, select, a[href], .combatant, .pager, .codex-list, #dailyFabBody, .popup-scroll')) {
      const r = el.getBoundingClientRect();
      if (!el.offsetWidth || getComputedStyle(el).visibility === 'hidden') continue;
      const name = el.id || el.dataset.do || el.getAttribute('href') || el.className || el.tagName;
      // Children may move vertically in their scroll region, never sideways.
      const list = el.parentElement.closest('.popup-scroll');
      if (list && list.scrollHeight > list.clientHeight) {
        if (list.scrollWidth > list.clientWidth + 1) errors.push(name + ' overflows horizontally');
        continue;
      }
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
        errors.push(name + ' off screen ' + JSON.stringify({ x: r.x, y: r.y, width: r.width, height: r.height }));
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
  // Keep the browser navigation timeout separate from UI interaction checks.
  page.setDefaultNavigationTimeout(30000);
  const errors = [];
  page.on('dialog', async (dialog) => {
    errors.push('native ' + dialog.type());
    await dialog.dismiss();
  });
  page.on('pageerror', e => errors.push(e.message));
  await t.test('zoom and callout guards work while both game bundles are stalled', async () => {
    const bundles = /\/dist\/game\.(css|js)$/;
    const { promise, resolve } = Promise.withResolvers();
    await page.route(bundles, async route => {
      await promise;
      await route.continue();
    });
    try {
      await Promise.all([
        page.waitForRequest('**/dist/game.js', { timeout: 30000 }),
        page.waitForRequest('**/dist/game.css', { timeout: 30000 }),
        page.goto(worker.root, { waitUntil: 'commit' }),
      ]);
      await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--visible-height'),
        null, { polling: 30 });
      const blocked = await page.evaluate(() => {
        const root = document.documentElement;
        const options = { bubbles: true, cancelable: true };
        const pinch = Object.assign(new Event('touchstart', options), { touches: [{}, {}] });
        const events = [pinch, new WheelEvent('wheel', { ...options, ctrlKey: true }),
          new KeyboardEvent('keydown', { ...options, ctrlKey: true, key: '+' }),
          ...['gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart', 'copy']
            .map(type => new Event(type, options))];
        return typeof GameAPI === 'undefined' && visualViewport.scale === 1 &&
          events.every(event => !root.dispatchEvent(event));
      });
      assert.equal(blocked, true);
    } finally {
      resolve();
      await page.waitForLoadState('domcontentloaded');
      await page.unroute(bundles);
    }
  });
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

  await t.test('home and stage picker', async (sub) => {
    sub.after(async () => {
      const close = page.locator('#shade [data-close]');
      if (await close.count()) await close.click();
    });
    for (const size of sizes) {
      await frame(page, size);
      await checkScreen(page);
    }
    await page.locator('[data-do="map"]').tap();
    const dialog = page.locator('#shade .adventure-map');
    const list = dialog.locator('.stages');
    const cdp = await page.context().newCDPSession(page);
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    for (const size of [...sizes, [768, 1024], [1024, 768], [1280, 740]]) {
      await frame(page, size);
      const fixed = () => Promise.all([dialog.locator('header'), dialog.locator('.dialog-body > .line'),
        dialog.locator('.chapters'), list].map(el => el.boundingBox()));
      const initial = await fixed();
      for (let chapter = 1; chapter <= 5; chapter++) {
        await settleScroll(list);
        await dialog.locator('[data-do=chapter][data-id="' + chapter + '"]').tap();
        await page.waitForFunction(chapter => document.querySelector('#shade .stages')?.dataset.entry === 'chapter-' + chapter, chapter);
        assert.equal(await dialog.locator('.pager, [data-off-page]').count(), 0);
        assert.equal(await list.locator('[data-do=stage]').count(), 100);
        assert.equal(await list.evaluate(el => el.scrollTop), 0);
        const area = await list.boundingBox();
        await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
        await page.mouse.wheel(0, 20000);
        await page.waitForFunction(() => {
          const el = document.querySelector('#shade .stages');
          return el.scrollTop > 0 && el.scrollHeight - el.clientHeight - el.scrollTop <= 1;
        });
        const last = list.locator('[data-do=stage]').last();
        assert.equal(await last.getAttribute('data-id'), String(chapter * 100));
        const rect = await last.boundingBox();
        assert.ok(rect.y >= area.y && rect.y + rect.height <= area.y + area.height + 1);
        assert.deepEqual(await fixed(), initial);
        await checkScreen(page);
      }
      await settleScroll(list);
      await dialog.locator('[data-do=chapter][data-id="1"]').tap();
      const area = await list.boundingBox();
      await swipeUp(cdp, area.x + area.width / 2, area.y + area.height * .85);
      await page.waitForFunction(() => document.querySelector('#shade .stages').scrollTop > 0);
      assert.equal(await dialog.count(), 1);
    }
    await settleScroll(list);
    await page.locator('#shade [data-close]').tap();
  });

  await t.test('PIN form and guest registration', async () => {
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

  await t.test('shop handles clock skew and stops retrying mismatched cycles', async () => {
    // A full shelf makes the swipe and wheel checks independent of random stock.
    await page.evaluate(() => {
      const cards = Object.keys(CHARACTER_DB).filter(name => CHARACTER_DB[name].rarity !== 'Common')
        .slice(0, 20).map((name, slotIndex) => buildCard({ name, slotIndex, price: 1800 }));
      const serverNow = Date.now() - 3600000;
      window.shopLoads = 0;
      GameAPI.shopGetCurrent = async () => {
        if (++window.shopLoads > 3) return null;
        return { cycle: window.shopLoads < 3 ? 1 : 2, cards, serverNow, nextRefreshAt: serverNow + 180000 };
      };
      GameAPI.shopMyStatus = async () => ({ cycle: 2, lockedRarities: [] });
    });
    await page.locator('#navigation [data-nav=shop]').tap();
    const retry = page.locator('[data-do=refresh]');
    await retry.waitFor();
    assert.equal(await page.evaluate(() => window.shopLoads), 2);
    await retry.tap();
    await page.locator('#app .shelf').waitFor();
    assert.equal(await page.evaluate(() => window.shopLoads), 3);
    assert.match(await page.locator('#clock').textContent(), /^(3:00|2:5[0-9])$/);
  });

  await t.test('shop scrolls by touch and wheel without moving the frame or losing the last offer', async (sub) => {
    sub.after(async () => {
      await page.goto(worker.root);
      await page.waitForSelector('.preparation');
    });
    const shelf = page.locator('#app .shelf');
    const offers = shelf.locator('[data-do=offer]');
    assert.equal(await offers.count(), 20);
    assert.equal(await page.locator('#app .bazaar h1, #app .box:has(.shelf) h2, #app .box:has(.shelf) > p').count(), 0);
    const fixed = () => Promise.all([shelf, page.locator('#app .bazaar'),
      page.locator('#app [data-do=inventory]'), page.locator('#mast')].map(el => el.boundingBox()));
    const cdp = await page.context().newCDPSession(page);
    for (const size of [...sizes, [768, 1024], [1024, 768]]) {
      await frame(page, size);
      assert.equal(await page.locator('#app .pager, #app .shelf [data-off-page]').count(), 0);
      assert.ok(await shelf.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await shelf.evaluate(el => { el.scrollTop = 0; });
      const initial = await fixed();
      const area = initial[0];
      if (size[0] === 320 || size[0] === 667) {
        await swipeUp(cdp, area.x + area.width / 2, area.y + area.height * .85);
        await page.waitForFunction(() => document.querySelector('#app .shelf').scrollTop > 0);
        await settleScroll(shelf);
        assert.equal(await page.locator('#shade').count(), 0);
        assert.deepEqual(await fixed(), initial);
        await shelf.evaluate(el => { el.scrollTop = 0; });
      }
      if (await shelf.evaluate(el => el.scrollHeight > el.clientHeight + 1)) {
        await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
        await page.mouse.wheel(0, 20000);
        await page.waitForFunction(() => {
          const el = document.querySelector('#app .shelf');
          return el.scrollTop > 0 && el.scrollHeight - el.clientHeight - el.scrollTop <= 1;
        });
        const last = await offers.last().boundingBox();
        assert.ok(last.y + last.height <= area.y + area.height + 1 && last.y + last.height >= area.y);
      }
      assert.deepEqual(await fixed(), initial);
      await checkScreen(page);
      if (size[0] === 320 || size[0] === 667) {
        await settleScroll(shelf);
        const position = await shelf.evaluate(el => el.scrollTop);
        const last = offers.last();
        await last.tap();
        assert.equal(await page.locator('#shade h3').textContent(), await last.locator('strong').textContent());
        await page.locator('#shade [data-close]').tap();
        assert.equal(await shelf.evaluate(el => el.scrollTop), position);
      }
    }
  });

  await t.test('backdrops cover the whole game even when the visual viewport is shorter', async () => {
    await frame(page, [1280, 740]);
    const visibleArea = (top, height) => page.evaluate(([top, height]) => {
      const style = document.documentElement.style;
      style.setProperty('--visible-top', top + 'px');
      style.setProperty('--visible-height', height + 'px');
    }, [top, height]);
    const fullScreen = { x: 0, y: 0, width: 1280, height: 740 };
    try {
      // A stale toolbar measurement must not expose the bottom of the board.
      await visibleArea(0, 649);
      for (const [action, overlay, close] of [
        ['social', '#shade', '[data-close]'],
        ['account', '#acctpOverlay.open', '#acctpCloseBtn'],
      ]) {
        await page.locator(`[data-do=${action}]`).tap();
        const backdrop = page.locator(overlay);
        await backdrop.waitFor();
        assert.deepEqual(await backdrop.boundingBox(), fullScreen);
        assert.equal(await backdrop.evaluate(el => el.contains(document.elementFromPoint(4, innerHeight - 1))), true);
        await backdrop.locator(close).tap();
      }

      // A panned keyboard moves the form inside its full-screen backdrop.
      await page.evaluate(() => { void window.uiPrompt('ชื่อทีม', ''); });
      await page.locator('.ui-popup-input').focus();
      await visibleArea(42, 340);
      assert.deepEqual(await page.locator('.ui-popup-overlay.open').boundingBox(), fullScreen);
      const form = await page.locator('.ui-popup-prompt').boundingBox();
      assert.ok(form.y >= 42 && form.y + form.height <= 382);
      await page.keyboard.press('Escape');
    } finally {
      await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    }
  });

  await t.test('the map centers the selected row after the opening animation', async (sub) => {
    const player = await browser.newPage({
      isMobile: true, hasTouch: true, serviceWorkers: 'block', storageState: await page.context().storageState(),
    });
    sub.after(() => player.close());
    await player.route('**/api/progress/normal/*', route => route.fulfill({ json: { maxStage: 253 } }));
    await player.goto(worker.root);
    await player.waitForSelector('.trail .current[data-id="254"]');
    const dialog = player.locator('#shade .adventure-map');
    for (const size of [[320, 510], [667, 320], [1024, 768]]) {
      await frame(player, size);
      await player.locator('[data-do=map]').tap();
      await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
      const list = dialog.locator('.stages');
      const selected = list.locator('.here .gold');
      assert.equal(await selected.getAttribute('data-id'), '254');
      const area = await list.boundingBox();
      const row = await list.locator('.here').boundingBox();
      const delta = row.y + row.height / 2 - (area.y + area.height / 2);
      assert.ok(Math.abs(delta) <= 2, size.join('x') + ' row offset: ' + delta);
      await selected.tap();
      await dialog.waitFor({ state: 'detached' });
    }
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

  await t.test('the character frame stays fixed and portrait and text reject long-press actions', async () => {
    await frame(page, [1180, 680]);
    await page.locator('.party [data-do=hero]').last().tap();
    const dialog = page.locator('#shade .character');
    const portrait = await dialog.locator('.bio .portrait').elementHandle();
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    assert.ok(await dialog.evaluate(el => {
      const img = el.querySelector('.portrait');
      const blocked = node => ['contextmenu', 'selectstart', 'dragstart', 'copy', 'cut'].every(type =>
        !node.dispatchEvent(new Event(type, { bubbles: true, cancelable: true })));
      return getComputedStyle(img).pointerEvents === 'none' && getComputedStyle(el).userSelect === 'none' &&
        blocked(img) && blocked(el.querySelector('h3'));
    }));
    const fixed = () => Promise.all([dialog, portrait, dialog.locator('[data-close]'),
      dialog.locator('.subnav'), dialog.locator('#character-panel')].map(el => el.boundingBox()));
    for (const size of [...sizes, [1280, 740]]) {
      await frame(page, size);
      const initial = await fixed();
      for (const tab of ['upgrade', 'upgradeskills', 'equip', 'info']) {
        await dialog.locator(`[data-do=section][data-id="${tab}"]`).tap();
        const panel = dialog.locator(`#character-panel[data-entry="${tab}"]`);
        assert.ok(await panel.evaluate(el => el.scrollTop === 0 && el.scrollWidth <= el.clientWidth + 1));
        assert.deepEqual(await fixed(), initial);
        await checkScreen(page);
      }
    }
    await dialog.locator('[data-close]').tap();
  });

  await t.test('rankings keep their frame across long, empty and late responses', async (sub) => {
    sub.after(async () => {
      const close = page.locator('#shade [data-close]');
      if (await close.count()) await close.click();
    });
    await frame(page, sizes[0]);
    await page.evaluate(() => {
      const entries = Array.from({ length: 50 }, (_, i) => ({
        username: 'นักรบ' + i, max_stage: 100 - i, time_ms: 5000,
      }));
      let first = true;
      GameAPI.rankings = async mode => {
        if (mode === 'inf') return [];
        if (first) { first = false; return entries; }
        return new Promise(resolve => { window.replyLate = () => resolve(entries); });
      };
    });
    await page.locator('[data-do=social]').tap();
    await page.locator('#shade [data-do=ranking]').tap();
    const dialog = page.locator('#shade .standings');
    const list = dialog.locator('#rankings');
    await list.locator('tbody').waitFor();
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    const fixed = () => Promise.all([dialog, dialog.locator('.subnav'), list].map(el => el.boundingBox()));
    const initial = await fixed();
    const rect = initial.at(-1);
    const cdp = await page.context().newCDPSession(page);
    await swipeUp(cdp, rect.x + 90, rect.y + rect.height * .8);
    await page.waitForFunction(() => document.querySelector('#rankings').scrollTop > 0);
    assert.deepEqual(await fixed(), initial);
    for (const mode of ['inf', 'normal', 'inf']) {
      await settleScroll(list);
      await dialog.locator(`[data-id="${mode}"]`).tap();
      await page.waitForFunction(mode => document.querySelector('#rankings')?.dataset.entry === mode, mode);
      assert.deepEqual(await fixed(), initial);
      assert.equal(await list.evaluate(el => el.scrollTop), 0);
    }
    await page.evaluate(() => window.replyLate());
    await frame(page, sizes[0]);
    assert.match(await list.textContent(), /ยังไม่มี/);
    await dialog.locator('[data-close]').tap();
  });

  await t.test('a long letter scrolls inside the same mailbox frame', async () => {
    await page.evaluate(() => {
      const mail = { subject: 'ข่าวสาร', id: 1, createdAt: Date.now(), read: true };
      GameAPI.fetchMailbox = async () => [mail];
      GameAPI.fetchMailDetail = async () => ({ ...mail, body: 'ข่าวสารประจำวัน\n'.repeat(50) });
    });
    await page.locator('[data-do=mail]').tap();
    const modal = page.locator('.mail-fab-modal');
    await modal.locator('.mail-fab-card-main').waitFor();
    await modal.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    const fixed = () => Promise.all([modal, modal.locator('#mailFabCloseBtn')].map(el => el.boundingBox()));
    const initial = await fixed();
    await modal.locator('.mail-fab-card-main').tap();
    await modal.locator('#mailFabBackBtn').waitFor();
    assert.ok(await modal.locator('#mailFabDetailView').evaluate(el => {
      el.scrollTop = el.scrollHeight;
      return el.scrollTop > 0 && el.scrollWidth === el.clientWidth;
    }));
    assert.deepEqual(await fixed(), initial);
    await modal.locator('#mailFabBackBtn').tap();
    assert.deepEqual(await fixed(), initial);
    await modal.locator('#mailFabCloseBtn').tap();
  });

  await t.test('all player screens fit and share one document, header and inventory', async () => {
    await frame(page, sizes[0]);
    await page.goto(worker.root + '/pages/deck.html');
    await page.waitForSelector('#collection');
    const header = await page.locator('#mast').elementHandle();
    const loads = [];
    const track = request => {
      if (['document', 'stylesheet', 'script'].includes(request.resourceType()) ||
          request.url().endsWith('/economy/state')) loads.push(request.url());
    };
    page.on('request', track);
    const checkSizes = async () => {
      for (const size of sizes) {
        await frame(page, size);
        await checkScreen(page);
      }
      await frame(page, sizes[0]);
    };
    const visit = async (path, selector) => {
      await page.locator(`a[href="${path}.html"]:visible`).first().tap();
      await page.waitForURL('**/pages/' + path + '.html');
      await page.waitForSelector(selector);
      await checkSizes();
    };
    try {
      await checkSizes();
      const portrait = await page.locator('#collection .portrait').first().elementHandle();
      for (const tab of ['upgrade', 'upgradeskills', 'equip', 'deck']) {
        await visit(tab, '#collection');
        assert.ok(await portrait.evaluate(el => el === document.querySelector('#collection .portrait')));
        assert.equal(await page.locator('#collection .unit').first().getAttribute('data-do'),
          tab === 'deck' ? 'pick' : 'hero');
      }
      await visit('GACHA', '.banners');
      await visit('GACHAE', '.banners');
      await visit('shop', '.bazaar');
      await page.locator('#app .shelf').waitFor();
      await page.locator('[data-do=social]').tap();
      await visit('friends', '#friendsList');
      await visit('guild', '#guildNoneView');
      await visit('pvp', '#seasonTitle');
      await page.goBack();
      await page.waitForSelector('#guildNoneView');
      await page.goForward();
      await page.waitForSelector('#seasonTitle');
      await visit('game', '.preparation');
      for (const [mode, art] of [['boss', 'boss'], ['inf', 'tower'], ['normal', 'valley']]) {
        await page.locator(`a[href="game.html?mode=${mode}"]`).tap();
        await page.waitForSelector('.scene.' + art);
      }
      await page.locator('[data-do=account]').tap();
      await page.waitForSelector('#acctpOverlay.open');
      assert.equal(await page.locator('#acctMoney').textContent(), await page.locator('#balance').textContent());
      assert.equal(await page.locator('#acctTeamGrid .acct-team-chip').count(), 4);
      assert.equal(await page.locator('#acctAvatarGrid .acct-avatar-option').count(), 0);
      await page.locator('#acctAvatarRing').tap();
      await page.waitForSelector('#acctAvatarGrid .acct-avatar-option');
      assert.equal(await page.locator('#acctAvatarGrid .symbol-art').count(), 20);
      assert.equal(await page.locator('#acctFrameGrid .frame-art').count(), 21);
      const cosmetics = page.locator('#acctCosmeticsOverlay .acctp-sheet');
      await cosmetics.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
      const fixed = () => Promise.all([cosmetics, cosmetics.locator('.acctp-tabs'),
        cosmetics.locator('.popup-scroll')].map(el => el.boundingBox()));
      for (const size of [sizes[0], [390, 844], [667, 320]]) {
        await frame(page, size);
        const initial = await fixed();
        await page.locator('#acctTabFrame').tap();
        await page.waitForSelector('#acctCosTabFrame:visible');
        assert.deepEqual(await fixed(), initial);
        await page.locator('#acctTabAvatar').tap();
        assert.deepEqual(await fixed(), initial);
      }
      await frame(page, sizes[0]);
      await page.locator('#acctCosmeticsCloseBtn').tap();
      await page.locator('#acctpCloseBtn').tap();
      await visit('pvp', '#seasonTitle');
      await visit('codex', '.codex-list');
      assert.ok(await header.evaluate(el => el === document.getElementById('mast')));
      assert.deepEqual(loads, []);
    } finally {
      page.off('request', track);
    }
  });

  await t.test('rapid navigation keeps the latest page, supports back and honors reduced motion', async () => {
    await frame(page, sizes[0]);
    const direction = await page.evaluate(() => {
      for (const key of ['GACHA', 'deck', 'GACHA']) document.querySelector(`#navigation [data-nav="${key}"]`).click();
      return document.documentElement.style.getPropertyValue('--slide-from');
    });
    assert.equal(direction, '-100%');
    await page.locator('.scene.summon').waitFor();
    await page.waitForFunction(() => !document.documentElement.dataset.slide);
    await page.goBack();
    await page.locator('.vault').waitFor();
    await page.waitForFunction(() => !document.documentElement.dataset.slide);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    try {
      assert.ok(await page.evaluate(() => {
        document.querySelector('#navigation [data-nav=GACHA]').click();
        return !document.documentElement.dataset.slide && !!document.querySelector('.scene.summon');
      }));
    } finally {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
  });

  await t.test('summon filters scroll, update locally and write once on close only when changed', async () => {
    const cdp = await page.context().newCDPSession(page);
    const open = page.locator('.samples .text-link[data-do=rates]');
    const dialog = page.locator('#shade .rates');
    const list = dialog.locator('.rate-list');
    const close = dialog.locator('[data-close]');
    const fixed = () => Promise.all([dialog, close, list, dialog.locator('footer')].map(el => el.boundingBox()));
    for (const mode of ['GACHA', 'GACHAE']) {
      await frame(page, sizes[0]);
      await page.goto(worker.root + '/pages/' + mode + '.html');
      await open.waitFor();
      const endpoint = '/api/economy/' + (mode === 'GACHAE' ? 'equip-gacha' : 'gacha') + '/blacklist';
      const requests = [];
      const record = req => {
        if (/\/economy\/(state|(?:equip-)?gacha\/blacklist)$/.test(req.url())) {
          requests.push([req.method(), new URL(req.url()).pathname, req.postDataJSON()?.blacklist]);
        }
      };
      page.on('request', record);
      // Exercise every pool, including banners on subsequent pages of the picker.
      const pools = await page.evaluate(() => {
        const banners = document.querySelectorAll('.banners [data-do=banner]');
        const pools = Object.values(location.pathname.includes('GACHAE') ? EQUIP_GACHA_POOLS : GACHA_POOLS);
        if (banners.length !== pools.length) return false;
        const firstSample = document.querySelector('.samples .preview-art');
        const matches = pools.every(({ pool }, i) => {
          banners[i].click();
          const current = document.querySelector('.samples .preview-art');
          if (!current || firstSample !== current ||
              current.style.backgroundPosition !== banners[i].querySelector('.preview-art').style.backgroundPosition) return false;
          document.querySelector('.samples .text-link').click();
          const list = document.querySelector('#shade .rate-list');
          list.scrollTop = list.scrollHeight;
          const valid = !document.querySelector('#shade .pager, #shade [data-off-page]') &&
            list.children.length === pool.length && list.scrollWidth === list.clientWidth &&
            list.querySelectorAll('.rate-art .preview-art').length === pool.length &&
            list.lastElementChild.querySelector('input').value === pool.at(-1).name &&
            list.lastElementChild.getBoundingClientRect().bottom <= list.getBoundingClientRect().bottom + 1;
          document.querySelector('#shade [data-close]').click();
          return valid;
        });
        // Reloading returns to the first banner. Save and verify the same pool.
        banners[0].click();
        return matches;
      });
      assert.equal(pools, true);
      await open.tap();
      assert.equal(await dialog.locator('[data-do=filters]').count(), 0);
      const firstRow = list.locator('.rate-option').first();
      const first = firstRow.locator('.rate-check');
      await firstRow.locator('.rate-info').tap();
      assert.equal(await page.locator('#filter-total').textContent(), '0');
      await firstRow.locator('.rate-art').tap();
      assert.equal(await dialog.locator('.rate-detail h3').textContent(), await first.locator('input').inputValue());
      await dialog.locator(mode === 'GACHA' ? '.rate-detail .ability' : '.rate-detail .item-art').waitFor();
      await page.keyboard.press('Escape');
      assert.ok(await firstRow.locator('.rate-art').evaluate(el => el === document.activeElement));
      assert.equal(await dialog.locator('output').textContent(), '0');
      await first.tap();
      assert.equal(await page.locator('#filter-total').textContent(), '1');
      await first.tap();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'detached' });
      assert.deepEqual(requests, []);
      await page.locator('.btn[data-do=rates]').tap();
      await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
      for (const size of [[1180, 680], [320, 510], [667, 320]]) {
        await frame(page, size);
        await checkScreen(page);
        const initial = await fixed();
        const area = initial[2];
        assert.ok(initial[3].y >= area.y + area.height - 1);
        await swipeUp(cdp, area.x + 80, area.y + area.height * .85);
        await page.waitForFunction(() => document.querySelector('.rate-list').scrollTop > 0);
        assert.deepEqual(await fixed(), initial);
        await list.evaluate(el => { el.scrollTop = 0; });
      }
      await list.evaluate(el => { el.scrollTop = el.scrollHeight; });
      const lastRow = list.locator('.rate-option').last();
      const last = lastRow.locator('.rate-check');
      const name = await last.locator('input').inputValue();
      await last.tap();
      assert.equal(await dialog.locator('output').textContent(), '1');
      assert.ok(await lastRow.evaluate(row => {
        const input = row.querySelector('input');
        return input.checked && getComputedStyle(row.querySelector('.rarity')).textDecorationLine === 'line-through' &&
          getComputedStyle(input, '::before').transform !== getComputedStyle(input, '::after').transform;
      }));
      const scrollTop = await list.evaluate(el => el.scrollTop);
      await lastRow.locator('.rate-art').tap();
      assert.equal(await dialog.locator('.rate-detail h3').textContent(), name);
      assert.ok(await dialog.locator('.rate-detail').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await dialog.locator('[data-back]').tap();
      assert.equal(await list.evaluate(el => el.scrollTop), scrollTop);
      assert.ok(await last.locator('input').isChecked());
      assert.deepEqual(requests, []);
      // Multiple edits are local until the final selection is committed.
      await last.tap();
      await last.tap();
      assert.deepEqual(requests, []);
      const [saved] = await Promise.all([page.waitForResponse(r => r.url().endsWith(endpoint)), close.tap()]);
      assert.ok(saved.ok());
      await dialog.waitFor({ state: 'detached' });
      assert.deepEqual(requests, [['POST', endpoint, [name]]]);
      page.off('request', record);
      await page.reload();
      await open.tap();
      requests.length = 0;
      page.on('request', record);
      assert.deepEqual(await list.locator('input:checked').evaluateAll(nodes => nodes.map(n => n.value)), [name]);
      await last.locator('input').tap();
      assert.equal(await dialog.locator('output').textContent(), '0');
      assert.equal(await lastRow.locator('.rarity').evaluate(el => getComputedStyle(el).textDecorationLine), 'none');
      assert.deepEqual(requests, []);
      const [cleared] = await Promise.all([
        page.waitForResponse(r => r.url().endsWith(endpoint)), page.mouse.click(2, 2),
      ]);
      assert.ok(cleared.ok());
      await dialog.waitFor({ state: 'detached' });
      assert.deepEqual(requests, [['POST', endpoint, []]]);
      page.off('request', record);
    }
  });

  await t.test('all codex tabs scroll vertically while the page and filters stay fixed', async () => {
    await frame(page, [944, 545]);
    await page.goto(worker.root + '/pages/codex.html');
    const list = page.locator('.codex-list');
    const cdp = await page.context().newCDPSession(page);
    for (const category of ['gear', 'foes', 'heroes']) {
      await page.locator(`[data-do=catalog][data-id="${category}"]`).tap();
      await list.locator('.unit').first().waitFor();
      await frame(page, [944, 545]);
      assert.equal(await page.locator('#app > .tabs:first-child [data-do=catalog]').count(), 3);
      assert.equal(await page.locator('#app .heading, #app .pager, #collection [data-off-page]').count(), 0);
      assert.ok(await page.locator('#app').evaluate(app =>
        Math.abs(app.firstElementChild.getBoundingClientRect().top - app.getBoundingClientRect().top) < 2));
      assert.equal(await list.evaluate(el => el.scrollTop === 0 && el.scrollWidth === el.clientWidth), true);
      const filters = await page.locator('.filters').boundingBox();
      const area = await list.boundingBox();
      const x = area.x + area.width * .4, y = area.y + area.height * .75;
      await swipeUp(cdp, x, y);
      await page.waitForFunction(() => document.querySelector('.codex-list').scrollTop > 0);
      assert.equal(await page.locator('#shade').count(), 0);
      assert.deepEqual(await page.locator('.filters').boundingBox(), filters);
      await list.evaluate(el => { el.scrollTop = el.scrollHeight; });
      await page.mouse.move(x, y);
      await page.mouse.wheel(0, 1000);
      await checkScreen(page);
      const last = list.locator('.unit').last();
      const rect = await last.boundingBox();
      assert.ok(rect.height > 100 && rect.y + rect.height <= area.y + area.height + 1);
      const bottom = await list.evaluate(el => el.scrollTop);
      await last.tap();
      await page.locator('#shade [data-close]').tap();
      assert.equal(await list.evaluate(el => el.scrollTop), bottom);
      await page.mouse.move(x, y);
      await page.mouse.wheel(0, -160);
      await page.waitForFunction(top => document.querySelector('.codex-list').scrollTop < top, bottom);
      assert.equal(await list.evaluate(el => el.dispatchEvent(
        new WheelEvent('wheel', { bubbles: true, cancelable: true, ctrlKey: true, deltaY: -120 }))), false);
    }
    await page.locator('#find').fill('อัศวิน');
    await page.waitForSelector('#collection .unit:visible');
    assert.equal(await list.evaluate(el => el.scrollTop), 0);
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

  await t.test('claim updates the label and balance without refetching or losing the catalog scroll position', async () => {
    await frame(page, [944, 545]);
    await page.goto(worker.root + '/pages/codex.html');
    const list = page.locator('.codex-list');
    await list.locator('.unit').first().waitFor();
    const position = await list.evaluate(el => { el.scrollTop = 450; return el.scrollTop; });
    assert.ok(position > 0);
    const first = await list.locator('.unit').first().elementHandle();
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
    assert.equal(await first.evaluate(el => el.isConnected), true);
    assert.equal(await list.evaluate(el => el.scrollTop), position);
    await checkScreen(page);
  });

  await t.test('all four reward tabs share one frame with a scrollable quest list and fixed controls', async () => {
    await frame(page, sizes[0]);
    // Complete the summon mission in this disposable player's account.
    assert.ok(await page.evaluate(async () => (await GameAPI.gachaRoll(Object.keys(GACHA_POOLS)[0], 1, [])).ok));
    await page.goto(worker.root + '/pages/GACHA.html');
    await page.locator('[data-do=quests]').tap();
    await page.waitForSelector('.daily-fab-login-box');
    const modal = page.locator('.daily-fab-modal');
    const list = page.locator('#dailyFabBody');
    const close = page.locator('#dailyFabCloseBtn');
    const tabs = page.locator('.daily-fab-tabs');
    const timer = page.locator('.daily-fab-countdown');
    await modal.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    const cdp = await page.context().newCDPSession(page);
    for (const size of sizes) {
      await frame(page, size);
      const fixed = () => Promise.all([modal, close, tabs, timer, list].map(el => el.boundingBox()));
      await page.locator('[data-scope-tab=login]').tap();
      const initial = await fixed();
      const area = initial.at(-1);
      const x = area.x + area.width / 2, y = area.y + area.height * .8;
      await checkScreen(page);
      for (const scope of ['daily', 'weekly', 'monthly']) {
        await page.locator(`[data-scope-tab="${scope}"]`).tap();
        await list.locator('.daily-fab-bonus').waitFor();
        assert.equal(await modal.locator('.pager, [data-off-page]').count(), 0);
        assert.ok(await list.evaluate(el => el.scrollTop === 0 && el.scrollWidth === el.clientWidth));
        assert.deepEqual(await fixed(), initial);
        if (size[0] === 944) {
          await swipeUp(cdp, x, y);
          await page.waitForFunction(() => document.getElementById('dailyFabBody').scrollTop > 0);
        }
        await page.mouse.move(x, y);
        await page.mouse.wheel(0, 2000);
        await page.waitForFunction(() => {
          const el = document.getElementById('dailyFabBody');
          return el.scrollHeight - el.clientHeight - el.scrollTop <= 1;
        });
        const bonus = await list.locator('.daily-fab-bonus').boundingBox();
        assert.ok(bonus.y >= area.y && bonus.y + bonus.height <= area.y + area.height + 1);
        if (size[0] === 944 && scope === 'daily') {
          const position = await list.evaluate(el => el.scrollTop);
          const last = await list.locator('.daily-fab-mission').last().elementHandle();
          await list.locator('[data-key=gacha_roll_1]').tap();
          await list.locator('.daily-fab-mission .daily-fab-claimed-label').waitFor();
          assert.equal(await list.evaluate(el => el.scrollTop), position);
          assert.ok(await last.evaluate(el => el.isConnected));
        }
        assert.deepEqual(await fixed(), initial);
        await checkScreen(page);
      }
    }
    await close.tap();
    await frame(page, sizes[0]);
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
  await t.test('tower portraits stay fixed through replay, status changes and results', async () => {
    await frame(page, [390, 844]);
    await page.goto(worker.root + '/pages/inf.html');
    await page.waitForSelector('.scene.tower');
    await page.evaluate(() => {
      const player = { name: 'อัศวิน', instanceId: 'hero', hp: 100, maxHp: 100, class: 'Tank' };
      const foe = { ...player, name: 'Mage Lv1', class: 'Mage', instanceId: 'mage', isEnemy: true };
      const burn = { type: 'Burn', turns: 2 };
      const poison = { type: 'Poison', turns: 1 };
      const ward = { type: 'DefenseBuff', turns: 2 };
      const start = { battleId: 'test', playerTeam: [player], enemyTeam: [foe] };
      GameAPI.battleStart = async () => start;
      // Reconcile a real card between rounds, then leave the second response
      // pending while we inspect badges and change the viewport.
      let round = 0;
      GameAPI.battleTurn = async () => {
        if (++round === 1) return {
          ...start, round,
          playerTeam: [{ ...player, hp: 89, statusEffects: [burn, poison, ward] }],
          actions: [
            { type: 'debuff', targetId: 'hero', status: 'Burn', statusEffects: [burn] },
            { type: 'burn', targetId: 'hero', hp: 89, value: 11 },
          ],
        };
        return new Promise(resolve => {
          window.finishReplay = () => resolve({
            ...start, round, finished: true, win: false,
            actions: [{ type: 'buff', status: 'Cleanse', statusEffects: [ward], targetId: 'hero' }],
            damageStats: { mage: { name: foe.name, isEnemy: true, dealt: 11, taken: 0 } },
          });
        });
      };
    });
    await page.locator('[data-do=fight]').tap();
    const image = page.locator('.rival .portrait');
    const src = await image.getAttribute('src');
    assert.match(src, /\/(?:e200|moon-mage|dusk-mage)\.webp$/);
    await page.waitForFunction(() => !!window.finishReplay);
    assert.equal(await image.getAttribute('src'), src);
    assert.equal(await page.locator('.ally .condition').count(), 3);
    assert.equal(await page.locator('.ally :is(.aura-fire,.aura-venom,.aura-ward)').count(), 3);
    assert.equal(await page.locator('.ally .hp').textContent(), '89 / 100');
    await frame(page, [667, 320]);
    await checkScreen(page);
    await page.evaluate(() => window.finishReplay());
    await page.waitForSelector('.result .bad .portrait');
    assert.equal(await page.locator('.result .bad .portrait').getAttribute('src'), src);
  });
  assert.deepEqual(errors, []);
});

test('player progress, skill art, sound controls and battle recovery across devices', async t => {
  const worker = await startLocalWorker({ DATABASE_URL: '' }, { test: true });
  t.after(() => worker.stop());
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  });
  t.after(() => browser.close());
  const errors = [];
  async function device(storageState) {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', storageState,
    });
    p.setDefaultTimeout(12000);
    p.on('pageerror', err => errors.push(err.message));
    await p.goto(worker.root);
    await p.waitForSelector('.preparation');
    return p;
  }
  const page = await device();
  await page.locator('.guide-invite').tap();
  await page.locator('[data-do=sound][data-id=music]').tap();
  assert.equal(await page.locator('[data-id=music]').getAttribute('aria-pressed'), 'true');
  await page.locator('[data-do=sound][data-id=effects]').tap();
  await page.locator('[data-do=step][data-id="1"]').tap();
  const skills = page.locator('.guide-page .skill-art');
  await skills.nth(2).tap();
  assert.match(await page.locator('#notice').innerText(), /แช่แข็ง/);
  assert.ok(await skills.evaluateAll(items => new Set(items.map(el => getComputedStyle(el).backgroundPosition)).size === 4));
  for (const size of sizes) {
    await frame(page, size);
    await checkScreen(page);
  }
  await page.locator('#shade [data-close]').tap();
  assert.ok(await page.evaluate(async () => (await GameAPI.loginAsGuest()).playerId));
  await frame(page, [390, 844]);
  await Promise.all([page.waitForResponse('**/api/economy/teams'), page.reload()]);
  await page.waitForSelector('.preparation');
  assert.equal(await page.locator('.guide-invite').count(), 0);
  assert.deepEqual(await page.evaluate(() => [localStorage['audio:effects'], localStorage['audio:music']]), ['off', 'on']);
  await page.locator('#navigation [data-nav="deck"]').tap();
  // View transitions mount the destination after the tap. evaluateAll does not wait.
  await page.locator('.manage .squad').waitFor();
  const priorOrder = await page.locator('.squad [data-do="remove"]').evaluateAll(els => els.map(el => el.dataset.id));
  assert.equal(priorOrder.length, 4);
  const [saved] = await Promise.all([
    page.waitForResponse('**/api/economy/teams'), page.locator('[data-do=later]').first().tap(),
  ]);
  assert.ok(saved.ok());
  const storage = await page.context().storageState();
  for (const origin of storage.origins)
    origin.localStorage = origin.localStorage.filter(({ name }) => ['playerId', 'authToken', 'isGuest'].includes(name));
  const other = await device(storage);
  const order = await other.locator('.squad [data-do=hero]').evaluateAll(els => els.map(el => el.dataset.id));
  assert.deepEqual(order, [priorOrder[1], priorOrder[0], ...priorOrder.slice(2)]);
  await other.locator('.squad [data-do=hero]').first().tap();
  const art = other.locator('.ability .skill-art');
  await art.tap();
  assert.match(await other.locator('#notice').innerText(), /ฟันหนัก/);
  await other.locator('#shade [data-close]').tap();
  await other.evaluate(() => localStorage.setItem('speedMul', '4'));
  const session = await other.evaluate(async ids => {
    const start = await GameAPI.battleStart('normal', ids, { stage: 1 });
    return GameAPI.battleTurn(start.battleId, 0);
  }, order);
  await other.reload();
  await other.waitForSelector('[data-do=resume]');
  await checkScreen(other);
  const starts = [];
  other.on('request', r => { if (r.url().endsWith('/battle/start')) starts.push(r.url()); });
  // Server commits round two but its response is lost. No extra start or duplicate turn.
  let lost = false;
  await other.route('**/battle/*/turn', async route => {
    if (lost) return route.continue();
    const result = await route.fetch();
    assert.equal((await result.json()).round, 2);
    lost = true;
    await route.abort();
  });
  await other.locator('[data-do=resume]').tap();
  await other.waitForSelector('.ally .skill-art');
  await other.waitForSelector('.result', { timeout: 40000 });
  assert.ok(lost);
  assert.deepEqual(starts, []);
  assert.equal((await other.evaluate(id => GameAPI.battleResume(id), session.battleId)).battle.finished, true);

  // A real ten-pull, including late-loaded gear icons, must keep its actions in view.
  await other.evaluate(() => GameAPI.dailyClaimLogin());
  await other.goto(worker.root + '/pages/GACHAE.html');
  await other.locator('[data-do=pull][data-id="10"]').tap();
  await other.locator('.ui-popup-btn-primary').tap();
  const list = other.locator('.reveals');
  await list.waitFor();
  assert.equal(await list.locator('.prize').count(), 10);
  await other.locator('.summon-results').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  // Portraits load lazily inside the native scroller.
  for (const size of sizes) {
    await frame(other, size);
    const footer = other.locator('.summon-results .actions');
    const position = await footer.boundingBox();
    await list.evaluate(el => { el.scrollTop = el.scrollHeight; });
    await settleScroll(list);
    await other.waitForFunction(() => document.querySelector('.reveals .prize:last-child > img')?.naturalWidth > 0);
    const last = await list.locator('.prize').last().boundingBox();
    assert.ok(last.y + last.height <= position.y + 1);
    assert.deepEqual(await footer.boundingBox(), position);
    await checkScreen(other);
  }
  const meter = await other.locator('#pity').textContent();
  await other.reload();
  await other.waitForSelector('#pity');
  assert.equal(await other.locator('#pity').textContent(), meter);
  assert.deepEqual(errors, []);
});

test('One-row team tools and recovery of a demo coin order after a lost response', async t => {
  const worker = await startLocalWorker({ DATABASE_URL:'', DEMO_STORE:'unit-battle-test', PLAY_MODE:'demo' }, { test:true });
  t.after(() => worker.stop());
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  });
  t.after(() => browser.close());
  const p = await browser.newPage({isMobile:true, hasTouch:true, serviceWorkers:'block'});
  p.setDefaultTimeout(12000);
  await p.goto(worker.root + '/pages/deck.html');
  await p.waitForSelector('.quick .btn');
  for (const size of [...sizes, [820, 790], [768, 540]]) {
    await frame(p, size);
    const coords = await p.locator('.quick .btn').evaluateAll(buttons => buttons.map(el => el.getBoundingClientRect().top));
    assert.equal(coords.length, 4);
    assert.equal(new Set(coords).size, 1);
    assert.equal(await p.locator('.quick p, .manage + section > p').count(), 0);
    if (size[0] === 944) assert.ok((await p.locator('#collection .image').first().boundingBox()).height > 100);
  }
  await frame(p, [390, 844]);
  await p.evaluate(async () => { await GameAPI.loginAsGuest(); });
  await p.reload();
  const account = p.locator('#mast .identity');
  await account.tap();
  await p.locator('#acctpOverlay [data-shop-coins]').tap();
  await p.locator('[data-order=coins_1000]').tap();
  await p.locator('[data-cancel]').tap();
  assert.equal(await p.locator('#balance').textContent(), '400');
  const paid = '**/api/billing/claim';
  await p.route(paid, async route => { await route.fetch(); await route.abort(); }, {times:1});
  await p.locator('[data-order=coins_1000]').tap();
  await p.locator('[data-confirm]').tap();
  await p.getByText('ยังยืนยันรายการไม่ได้', {exact:false}).waitFor();
  await p.reload();
  await p.locator('#mast .balance').tap();
  await p.locator('#shade [data-shop-coins]').tap();
  await p.locator('[data-retry]').tap();
  await p.getByText('รับเหรียญรายการนี้แล้ว').waitFor();
  assert.equal(await p.locator('#balance').textContent(), '1,400');
  await checkScreen(p);
});
