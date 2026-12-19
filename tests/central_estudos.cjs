// Start local FastAPI with VOZ_STUDY_HUB=1 python -m uvicorn app:app --port 8380.
// Run: node tests/central_estudos.cjs (optionally set CHROMIUM_EXECUTABLE).
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { chromium } = require('playwright-core');

const origin = 'http://127.0.0.1:8380';
const storageKey = 'vozilha-central-estudos:v1';
const title = 'Jornada contábil de teste';
const subject = 'Contabilidade de custos';
const goal = 'Calcular custos variáveis';
const notes = 'Exercício sintético sem dados pessoais';
const photoName = 'foto-sintetica-nao-persistir.png';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC', 'base64');

async function test() {
  const executablePath = process.env.CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 700 }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true, reducedMotion: 'reduce',
      timezoneId: 'America/Bahia', serviceWorkers: 'block', acceptDownloads: true
    });
    page.setDefaultTimeout(8000);
    const errors = [], external = [], requests = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*', async (route) => {
      const req = route.request(), url = new URL(req.url());
      requests.push([req.method(), url.pathname]);
      if (url.origin !== origin) {
        external.push(url.origin);
        return route.abort();
      }
      return route.continue();
    });
    const byId = (id) => page.locator('#ce-' + id);
    const card = page.locator('.ce-card').filter({ hasText: title });
    const action = (name) => card.locator(`[data-action="${name}"]`);
    const readStorage = () => page.evaluate((key) => localStorage.getItem(key), storageKey);
    async function layout() {
      const dimensions = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      assert.deepEqual(dimensions, [320, 320], 'horizontal overflow at mobile width 320');
    }
    async function download(control, extension) {
      const event = page.waitForEvent('download');
      await control.tap();
      const file = await event;
      assert.ok(file.suggestedFilename().endsWith(extension), 'unexpected filename: ' + file.suggestedFilename());
      return readFile(await file.path(), 'utf8');
    }
    await page.clock.install({ time: new Date('2027-01-08T23:13:00Z') });
    await page.goto(origin + '/?entrada=central-estudos');
    assert.equal(new URL(page.url()).pathname, '/central-estudos.html');
    await byId('title').waitFor({ state: 'visible' });
    await layout();
    const startStorage = await readStorage();
    await byId('title').fill(title);
    await byId('mode').selectOption('faculdade');
    await byId('subject').fill(subject);
    await byId('goal').fill(goal);
    await byId('date').fill('2027-01-08T20:15');
    await byId('minutes').fill('25');
    await byId('notes').fill(notes);
    const beforePhoto = requests.length;
    await byId('photo').setInputFiles({ name: photoName, mimeType: 'image/png', buffer: png });
    await page.waitForFunction(() => {
      const img = document.querySelector('#ce-preview');
      return img && img.src.startsWith('blob:') && img.complete && img.naturalWidth === 1;
    });
    assert.equal(requests.length, beforePhoto, 'photo caused a request');
    assert.equal(await readStorage(), startStorage, 'photo was persisted before submitting');
    await byId('submit').tap();
    await card.waitFor({ state: 'visible' });
    assert.match(await card.innerText(), /Contabilidade de custos/);
    assert.match(await card.innerText(), /Calcular custos variáveis/);
    assert.match(await card.innerText(), /20:15/);
    const saved = await readStorage();
    for (const text of [photoName, 'blob:', 'data:image', png.toString('base64')]) {
      assert.ok(!saved.includes(text), 'photo data stored: ' + text.slice(0, 15));
    }
    assert.equal(requests.length, beforePhoto, 'saving a local study triggered network traffic');
    await layout();
    await page.reload();
    await card.waitFor({ state: 'visible' });
    assert.ok(!(await byId('preview').getAttribute('src')), 'photo restored after reload');
    assert.equal(await byId('photo').inputValue(), '');
    const md = await download(action('markdown'), '.md');
    for (const field of [title, subject, goal, notes]) assert.ok(md.includes(field), 'Markdown missing: ' + field);
    assert.ok(!md.includes(photoName));
    const ics = await download(action('ics'), '.ics');
    for (const line of ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'SUMMARY:', 'END:VEVENT', 'END:VCALENDAR']) {
      assert.ok(ics.includes(line), 'ICS missing: ' + line);
    }
    assert.match(ics, /DTSTART(?:;[^:]+)?:20270108T(?:201500|231500Z)/);
    assert.match(ics, /DTEND(?:;[^:]+)?:20270108T(?:204000|234000Z)/);
    assert.ok(!ics.includes(photoName));
    assert.doesNotMatch(await card.innerText(), /horário passou/);
    await action('complete').focus();
    await page.clock.fastForward('04:00');
    await page.waitForFunction((recordTitle) =>
      [...document.querySelectorAll('.ce-card')].some((item) =>
        item.textContent.includes(recordTitle) && item.textContent.includes('horário passou')), title);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'complete');
    await action('complete').tap();
    assert.match(await card.innerText(), /Concluíd[ao]/i);
    await page.reload();
    await card.waitFor({ state: 'visible' });
    assert.match(await card.innerText(), /Concluíd[ao]/i);
    await action('edit').tap();
    assert.equal(await byId('goal').inputValue(), goal);
    await byId('goal').fill('Comparar custos fixos e variáveis');
    await byId('submit').tap();
    assert.match(await card.innerText(), /Comparar custos fixos e variáveis/);
    assert.equal(await card.count(), 1);
    await action('delete').tap();
    await byId('delete-panel').locator('[data-action="cancel-delete"]').tap();
    assert.equal(await card.count(), 1);
    await action('delete').tap();
    await byId('delete-panel').locator('[data-action="confirm-delete"]').tap();
    await card.waitFor({ state: 'detached' });
    await page.reload();
    await byId('form').waitFor({ state: 'visible' });
    assert.equal(await card.count(), 0);
    await layout();
    assert.ok(requests.every(([method]) => method === 'GET'), 'unexpected non-GET request');
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log('OK • campanha, criação/agendamento, recarga, conclusão, edição, exclusão, ICS/MD, foto local, lembrete aberto preserva foco, 320px.');
  } finally {
    await browser.close();
  }
}
test().catch((error) => { console.error(error); process.exitCode = 1; });
