// Needs local FastAPI: VOZ_WORK_ENGLISH=1 python -m uvicorn app:app --port 8379
// Run with node tests/work_english.cjs (CHROMIUM_EXECUTABLE can override /usr/bin/chromium).
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { chromium } = require('playwright-core');

const keys = ['number', 'explanation', 'next_step'];
const phases = ['closing-baseline', 'closing-practice', 'closing-transfer'];
const storage = 'vozilha-work-english-pilot:v1';
const day = 86400000;
const start = new Date('2027-01-05T12:00:00Z');
const preview = 'http://127.0.0.1:8379';

async function run() {
  const executable = process.env.CHROMIUM_EXECUTABLE || '/usr/bin/chromium';
  const browser = await chromium.launch(existsSync(executable)
    ? { executablePath: executable }
    : { channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 700 }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true, reducedMotion: 'reduce',
      timezoneId: 'America/Bahia', serviceWorkers: 'block'
    });
    page.setDefaultTimeout(8000);
    const errors = [], external = [], submitted = [];
    let failLoad = true, failSubmit = true;
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== preview) {
        external.push(url.origin);
        return route.abort();
      }
      if (url.pathname.endsWith('/api/v1/work-english/missions') && failLoad) {
        failLoad = false;
        return route.fulfill({ status: 503, body: '{}' });
      }
      if (url.pathname.endsWith('/api/v1/work-english/attempts')) {
        submitted.push(request.postDataJSON());
        if (failSubmit) {
          failSubmit = false;
          return route.fulfill({ status: 503, body: '{}' });
        }
      }
      return route.continue();
    });
    await page.clock.setFixedTime(start);
    await page.goto(preview + '/?entrada=trabalho');
    assert.equal(new URL(page.url()).pathname, '/work-english.html');
    const phase = (i) => page.locator(`#we-phase-list button[data-index="${i}"]`);
    const title = page.locator('#we-mission-title');
    const button = (id) => page.locator('#we-' + id);
    const active = () => page.evaluate(() => document.activeElement.id);
    async function layout() {
      const widths = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert.deepEqual(widths, [320, 320], 'mobile horizontal overflow');
      for (const target of await page.locator('.we-option:visible, .we-phase:visible, .we-button:visible').all()) {
        const box = await target.boundingBox();
        assert.ok(box && Math.min(box.width, box.height) >= 44, 'tap target below 44 CSS px');
      }
      assert.equal(await page.locator('input:visible:not([type=radio]), textarea:visible').count(), 0);
    }
    async function choose(values, withKeyboard = false) {
      for (let i = 0; i < keys.length; i++) {
        const answer = page.locator(`input[name="${keys[i]}"][value="${values[i]}"]`);
        if (withKeyboard) {
          await answer.focus();
          await page.keyboard.press('Space');
        } else {
          await answer.locator('..').tap();
        }
        assert.equal(await answer.isChecked(), true);
      }
    }
    async function score(correctCount) {
      await button('result').waitFor({ state: 'visible' });
      assert.match(await button('score').innerText(), new RegExp(`^${correctCount} de 3 `));
      assert.equal(await active(), 'we-result-title');
      await layout();
    }
    await button('retry').waitFor({ state: 'visible' });
    assert.match(await button('error').innerText(), /carregar/);
    await button('retry').focus();
    await page.keyboard.press('Enter');
    await title.waitFor({ state: 'visible' });
    assert.match(await title.innerText(), /Baseline/i);
    assert.equal(await active(), 'we-mission-title');
    assert.equal(await phase(1).isDisabled(), true);
    assert.equal(await phase(2).isDisabled(), true);
    await layout();
    await choose(['b','a','a'], true);
    await button('submit').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => /continuam marcadas/.test(document.querySelector('#we-error').textContent));
    assert.equal(await page.locator('input:checked').count(), 3);
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), storage), null);
    assert.equal(await active(), 'we-submit');
    await page.keyboard.press('Enter');
    await score(2);
    assert.deepEqual(submitted[0], submitted[1], 'retry should send unchanged choices');
    await button('next').tap();
    assert.match(await title.innerText(), /Practice|Prática/i);
    await choose(['c','b','a']);
    await button('submit').tap();
    await score(3);
    assert.equal(await phase(2).isDisabled(), true);
    await page.clock.setFixedTime(new Date(+start + 7 * day - 1));
    await page.reload();
    await title.waitFor({ state: 'visible' });
    assert.equal(await phase(2).isDisabled(), true);
    await page.clock.setFixedTime(new Date(+start + 7 * day));
    await page.reload();
    await title.waitFor({ state: 'visible' });
    assert.equal(await phase(2).isEnabled(), true);
    assert.equal(await phase(2).getAttribute('aria-current'), 'step');
    await layout();
    await choose(['a','c','b']);
    await button('submit').tap();
    await score(3);
    assert.deepEqual(submitted.map((p) => p.mission_id), [phases[0], ...phases]);
    for (const payload of submitted) {
      assert.deepEqual(Object.keys(payload).sort(), ['answers', 'mission_id']);
      assert.deepEqual(Object.keys(payload.answers).sort(), [...keys].sort());
      assert.ok(Object.values(payload.answers).every((id) => /^[abc]$/.test(id)));
    }
    const ledger = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storage);
    assert.deepEqual(ledger, { base: +start, practice: +start, transfer: +start + 7 * day });
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log('OK • Campaign link, three real scored submissions, failure and retry, D7 boundary, mobile and keyboard.');
  } finally {
    await browser.close();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
