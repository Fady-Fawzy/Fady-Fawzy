// The logo opening, the network's response to mouse and touch, the reading trace, and the live sketches.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const url = (process.env.PORTFOLIO_URL || 'http://127.0.0.1:5505').replace(/\/$/, '') + '/';
const out = '.qa/interaction'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ headless: true, args: require('./support/webgl.cjs').webgl });
  const errors = [];
  const open = async options => {
    const context = await browser.newContext(options);
    await context.route('**/*', r => /firebase.*compat|firestore.googleapis|formspree|script.google/.test(r.request().url()) ? r.abort() : r.continue());
    const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && /hydrat|React/i.test(m.text())) errors.push(m.text()); });
    return page;
  };
  const intro = page => page.evaluate(() => document.documentElement.dataset.intro || null);
  async function opening() {
    const page = await open({ viewport: { width: 1440, height: 900 } });
    await page.goto(url, { waitUntil: 'commit' });
    await page.locator('#intro .intro-mark').waitFor();
    assert.equal(await page.locator('#intro').evaluate(el => getComputedStyle(el).pointerEvents), 'none', 'The opening never catches a click');
    await page.waitForFunction(() => !document.documentElement.dataset.intro && !document.getElementById('intro'), {}, { timeout: 6000 });
    assert.equal(await page.locator('.nav-mark').evaluate(el => getComputedStyle(el).opacity), '1');
    assert.equal(await page.locator('.neural-opening').evaluate(el => getComputedStyle(el).opacity), '1');
    await page.reload(); assert.equal(await intro(page), null, 'Plays once per visit');
    const eager = await open({ viewport: { width: 1440, height: 900 } });
    await eager.goto(url); await eager.locator('#root[data-ready="true"]').waitFor();
    await eager.keyboard.press('Tab'); await eager.waitForFunction(() => !document.getElementById('intro'), {}, { timeout: 400 });
    const deep = await open({ viewport: { width: 1440, height: 900 } });
    await deep.goto(url + '#contact'); assert.equal(await intro(deep), null, 'Deep links open directly');
    const calm = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await calm.goto(url); assert.equal(await intro(calm), null, 'Reduced motion skips it');
    await Promise.all([page, eager, deep, calm].map(p => p.context().close()));
    console.log('PASS logo opening: lands in the navigation, once per visit, ends on any input, skipped for deep links and reduced motion');
  }
  async function network() {
    const page = await open({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => localStorage.setItem('neural-graphics-quality', 'balanced'));
    await page.goto(url); await page.locator('#neuralWorld[data-renderer="webgl"]').waitFor({ timeout: 20000 });
    await page.waitForTimeout(1800);
    const world = page.locator('#neuralWorld'), camera = async () => (await world.getAttribute('data-camera')).split(',').map(Number);
    let found = null;
    for (let y = 300; y < 700 && !found; y += 34) for (let x = 640; x < 1340 && !found; x += 34) {
      await page.mouse.move(x, y); await page.waitForTimeout(24);
      if (await world.getAttribute('data-hot') && await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName === 'CANVAS', [x, y])) found = [x, y];
    }
    assert.ok(found, 'A cell answers the mouse');
    await page.locator('.neural-hot-marker').waitFor({ state: 'attached' });
    await page.screenshot({ path: out + '/hover.png' });
    const before = await camera();
    const spot = await page.evaluate(() => { for (let y = 640; y > 300; y -= 20) for (let x = 760; x < 1200; x += 20) if (document.elementFromPoint(x, y)?.tagName === 'CANVAS') return [x, y]; });
    await page.mouse.move(...spot); await page.mouse.down(); await page.mouse.move(spot[0] + 260, spot[1], { steps: 12 }); await page.waitForTimeout(350);
    const turned = await camera(); await page.mouse.up();
    assert.ok(Math.hypot(turned[0] - before[0], turned[2] - before[2]) > 8, 'A drag turns the network');
    assert.equal(await world.getAttribute('data-exploring'), 'false', 'A drag is not a click');
    await page.context().close();
    console.log('PASS opening network: cells answer the mouse, a drag turns the view and never opens a station');
  }
  async function reading() {
    const page = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(url); await page.locator('#root[data-ready="true"]').waitFor();
    const rail = page.locator('.signal-rail'), progress = () => rail.evaluate(el => Number(el.style.getPropertyValue('--progress')));
    assert.equal(await rail.isVisible(), false, 'The opening stays clear');
    let last = 0;
    for (const id of ['projects', 'about', 'experience', 'skills', 'credentials', 'contact']) {
      await page.evaluate(id => document.getElementById(id).scrollIntoView({ block: 'start' }), id); await page.waitForTimeout(60);
      const now = await progress(); assert.ok(now > last, id + ' moves the trace forward'); last = now;
      assert.equal(await page.locator('.signal-rail a[data-current="true"]').getAttribute('href'), '#' + id);
    }
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(80); assert.equal(await progress(), 1);
    for (const theme of ['light', 'dark']) {
      await page.evaluate(t => { document.documentElement.dataset.theme = t; document.getElementById('experience').scrollIntoView(); }, theme); await page.waitForTimeout(120);
      await page.screenshot({ path: `${out}/rail-${theme}.png` });
      const clear = await page.evaluate(() => document.querySelector('.signal-rail').getBoundingClientRect().right < document.querySelector('#experienceList').getBoundingClientRect().left);
      assert.ok(clear, 'The trace stays in the margin');
    }
    const label = name => page.locator(name).getAttribute('aria-label');
    for (const id of ['waste', 'inventory', 'flowchart']) {
      const sketch = `#project-${id} .flow-art`, first = await label(sketch);
      await page.locator(sketch).click(); assert.notEqual(await label(sketch), first, id + ' shows its next run');
    }
    const orders = () => page.locator('#project-restaurant .queue-lane').nth(1).locator('[data-order="true"]').count();
    const start = await orders(); await page.getByRole('button', { name: 'Add a takeaway order' }).click(); assert.equal(await orders(), start + 1);
    await page.waitForFunction(n => document.querySelectorAll('#project-restaurant .queue-lane')[1].querySelectorAll('[data-order="true"]').length === n, start, { timeout: 4000 });
    const sensor = page.getByRole('button', { name: 'Send the IV and pressure reading to the display' });
    await sensor.focus(); await page.keyboard.press('Enter');
    assert.equal(await sensor.evaluate(el => el === document.activeElement && !!el.dataset.live), true, 'Running a sketch keeps keyboard focus');
    assert.ok(await page.locator('.mcu-block[data-live]').count());
    await page.locator('#project-waste').scrollIntoViewIfNeeded(); await page.screenshot({ path: out + '/sketches.png' });
    await page.context().close();
    console.log('PASS reading trace follows every section in both themes; sketches run, serve orders and keep focus');
  }
  async function phone() {
    const page = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.addInitScript(() => localStorage.setItem('neural-graphics-quality', 'balanced'));
    await page.goto(url); await page.locator('#neuralWorld[data-renderer="webgl"]').waitFor({ timeout: 20000 }); await page.waitForTimeout(1500);
    const cdp = await page.context().newCDPSession(page), touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    const world = page.locator('#neuralWorld'), camera = async () => (await world.getAttribute('data-camera')).split(',').map(Number);
    const before = await camera();
    await touch('touchStart', [[300, 690]]); for (let x = 290; x > 110; x -= 15) { await touch('touchMove', [[x, 690]]); await page.waitForTimeout(16); }
    await page.waitForTimeout(260); const turned = await camera(); await touch('touchEnd', []);
    assert.ok(Math.hypot(turned[0] - before[0], turned[2] - before[2]) > 6, 'A swipe turns the network');
    await page.screenshot({ path: out + '/phone-opening.png' });
    await page.locator('#enterNetwork').tap(); await page.locator('#neuralWorld[data-exploring="true"]').waitFor(); await page.waitForTimeout(1600);
    const reach = async () => { const c = await camera(), p = (await world.getAttribute('data-position')).split(',').map(Number); return Math.hypot(...c.map((v, i) => v - p[i])); };
    const far = await reach();
    await touch('touchStart', [[170, 420], [220, 420]]); for (let i = 1; i <= 10; i++) { await touch('touchMove', [[170 - i * 8, 420], [220 + i * 8, 420]]); await page.waitForTimeout(16); }
    await touch('touchEnd', []); await page.waitForTimeout(1200);
    assert.ok(await reach() < far - 3, 'Pinching out moves closer');
    await page.getByRole('button', { name: 'Exit network' }).tap();
    const shelf = page.locator('#credentialShelf'); await shelf.scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
    const edges = await page.evaluate(() => [document.querySelector('.signal-rail').getBoundingClientRect().top, document.getElementById('navbar').getBoundingClientRect().bottom]);
    assert.ok(Math.abs(edges[0] - edges[1]) <= 1, 'The trace sits on the edge of the navigation');
    const box = await shelf.boundingBox(); assert.ok(box.height < 520, 'Certificates share one row');
    await touch('touchStart', [[320, box.y + 120]]); for (let x = 300; x > 40; x -= 20) { await touch('touchMove', [[x, box.y + 120]]); await page.waitForTimeout(16); } await touch('touchEnd', []);
    await page.waitForTimeout(900); assert.ok(await shelf.evaluate(el => el.scrollLeft) > 200, 'Certificates swipe sideways');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'The page itself never moves sideways');
    await page.screenshot({ path: out + '/phone-certificates.png' });
    for (const width of [320, 280]) {
      await page.setViewportSize({ width, height: 700 }); await page.waitForTimeout(150);
      const wide = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => !el.closest('.credential-shelf,.neural-canvas-wrap,dialog,svg') && el.getClientRects().length && el.getBoundingClientRect().right > document.documentElement.clientWidth + 1).map(el => el.tagName + '.' + el.className + ' ' + Math.round(el.getBoundingClientRect().right)));
      assert.deepEqual(wide, [], 'Everything fits at ' + width);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'No sideways page at ' + width);
    }
    await page.context().close();
    console.log('PASS phone: swipe turns the network, pinch zooms, certificates swipe in one row');
  }
  try { await Promise.all([opening(), network(), reading(), phone()]); assert.deepEqual(errors, []); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
