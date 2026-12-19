// VOZ_STUDY_HUB=1 VOZ_STUDY_OCR=1 VOZ_WORK_ENGLISH=1 python -m uvicorn app:app --port 8384
// CHROMIUM_EXECUTABLE=/path/to/chrome node tests/study_ocr_browser.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const base = new URL(process.env.VOZ_TEST_URL || 'http://127.0.0.1:8384');
const key = 'vozilha-central-estudos:v1';
const entry = '/?entrada=central-estudos';
const asset = '/_study-ocr/';
const manual = 'Meu resumo manual antes da leitura.';
const amended = 'Revisado: A revisão exige atenção.';
const timeout = 90_000;

async function image(page) {
  const data = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1100;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111';
    ctx.font = '48px sans-serif';
    ['A revisão exige atenção.', 'A lição é sobre memória.', 'Estude com organização.']
      .forEach((line, index) => ctx.fillText(line, 55, 88 + index * 92));
    return canvas.toDataURL('image/png').split(',')[1];
  });
  return { name: 'roteiro-sintetico.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') };
}

async function run() {
  const executablePath = process.env.CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
      serviceWorkers: 'block',
    });
    const calls = [], denied = [], errors = [];
    let failAsset = false, pauseAsset = null;
    await context.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (!/^https?:$/.test(url.protocol)) return route.continue();
      const call = { path: url.pathname, method: req.method(), phase: url.pathname.startsWith(asset), body: req.postData() };
      calls.push(call);
      if (url.origin !== base.origin || call.method !== 'GET' || call.body !== null) {
        denied.push({ origin: url.origin, path: url.pathname, method: req.method() });
        return route.abort();
      }
      if (call.phase && failAsset) return route.fulfill({ status: 503, contentType: 'text/plain', body: 'falha de teste' });
      if (call.phase && pauseAsset) await pauseAsset;
      try { await route.continue(); } catch (err) {
        if (!call.phase) throw err; // Worker can terminate while request is in flight.
      }
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('/pilotos.html', base).href);
    const work = page.getByRole('link', { name: 'Abrir Inglês no Trabalho' });
    assert.equal(await work.getAttribute('href'), '/?entrada=trabalho');
    await work.click();
    assert.equal(new URL(page.url()).pathname, '/work-english.html');
    await page.locator('#we-mission').waitFor();
    assert.equal(await page.locator('#we-questions fieldset').count(), 3);
    await page.goto(new URL('/pilotos.html', base).href);
    const locator = name => page.locator('#ce-' + name);
    const memory = locator('memory');
    const review = locator('ocr-text');
    const saved = () => page.evaluate(storageKey => localStorage.getItem(storageKey), key);
    const clear = async () => {
      assert.equal(await locator('photo').evaluate(field => field.files.length), 0);
      assert.equal(await locator('preview').isVisible(), false);
    };
    assert.equal(await page.getByRole('link', { name: 'Abrir Central de Estudos' }).getAttribute('href'), entry);
    await page.getByRole('link', { name: 'Abrir Central de Estudos' }).click();
    assert.equal(new URL(page.url()).pathname, '/central-estudos.html');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await locator('title').fill('Sessão sintética OCR');
    await locator('subject').fill('Métodos de estudo');
    await locator('goal').fill('Revisar o rascunho');
    await memory.fill(manual);
    const fixture = await image(page);
    const select = () => locator('photo').setInputFiles(fixture);
    await select();
    await locator('preview').waitFor();
    assert.equal(await memory.inputValue(), manual);
    assert.equal(await saved(), null);
    assert.equal(calls.filter(call => call.phase).length, 0, 'no engine/model load before explicit click');

    await locator('ocr-extract').click();
    await review.waitFor({ timeout });
    const raw = (await review.inputValue()).normalize('NFC');
    for (const word of ['revisão', 'atenção', 'lição', 'memória', 'organização']) {
      assert.match(raw, new RegExp(word, 'iu'), raw);
    }
    assert.equal(await memory.inputValue(), manual, 'raw OCR is not the manual text');
    assert.equal(await saved(), null, 'raw OCR is not stored in agenda');
    assert.equal(await page.locator('.ce-card').count(), 0);
    await clear();
    await locator('submit').click();
    await page.waitForFunction(() => /Adicione ou descarte/.test(document.querySelector('#ce-ocr-error').textContent));
    assert.equal(await saved(), null, 'premature save with unresolved review is blocked');
    await review.fill(amended);
    await locator('ocr-apply').click();
    assert.equal(await memory.inputValue(), manual + '\n\n' + amended);
    assert.equal(await saved(), null, 'applying review still does not save');
    await locator('submit').click();
    const records = JSON.parse(await saved());
    assert.equal(records.length, 1);
    assert.equal(records[0].memory, manual + '\n\n' + amended);
    assert.equal(await page.locator('.ce-card').count(), 1);
    await page.reload();
    assert.match(await page.locator('.ce-card').innerText(), /Revisado: A revisão exige atenção/);
    const ocr = calls.filter(call => call.phase);
    assert(ocr.some(call => /worker.*\.js$/i.test(call.path)), JSON.stringify(ocr));
    assert(ocr.some(call => /\.wasm(?:\.js)?$/i.test(call.path)), JSON.stringify(ocr));
    assert(ocr.some(call => /por\.traineddata/i.test(call.path)), JSON.stringify(ocr));

    failAsset = true;
    await memory.fill(manual);
    await select();
    await locator('ocr-extract').click();
    await page.waitForFunction(() => Boolean(document.querySelector('#ce-ocr-error').textContent.trim()), { }, { timeout });
    assert.equal(await review.isVisible(), false);
    assert.equal(await memory.inputValue(), manual);
    await clear();
    assert.equal(JSON.parse(await saved()).length, 1);
    failAsset = false;

    let release;
    const beforeCancel = calls.filter(call => call.phase).length;
    pauseAsset = new Promise(resolve => { release = resolve; });
    try {
      await select();
      await locator('ocr-extract').click();
      // Wait until the worker starts a same-origin asset request before cancelling.
      const deadline = Date.now() + 5_000;
      while (calls.filter(call => call.phase).length === beforeCancel && Date.now() < deadline) {
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      assert(calls.filter(call => call.phase).length > beforeCancel, 'worker must be running before the cancel click');
      await locator('ocr-cancel').click();
      await locator('ocr-cancel').waitFor({ state: 'hidden' });
    } finally {
      pauseAsset = null;
      release();
    }
    assert.match(await locator('ocr-status').textContent(), /cancelada/i);
    assert.equal(await review.isVisible(), false);
    assert.equal(await memory.inputValue(), manual);
    await clear();
    assert.equal(JSON.parse(await saved()).length, 1);
    assert.deepEqual(errors, []);
    assert.deepEqual(denied, [], 'no uploaded data, non-GET, or external HTTP requests');
    console.log('OK • OCR português real em imagem sintética, apenas GET same-origin, revisão e salvamento explícitos, fallback manual, falha/cancelamento induzidos, piloto acessível.');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
