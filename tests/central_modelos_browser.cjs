// VOZ_STUDY_HUB=1 python -m uvicorn app:app --port 8384
// CHROMIUM_EXECUTABLE=/tmp/chromium node tests/central_modelos_browser.cjs
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { chromium } = require('playwright-core');

const origin = 'http://127.0.0.1:8384';
const storageKey = 'vozilha-central-estudos:v1';
const modes = ['faculdade', 'escola', 'concurso', 'enem'];

async function main() {
  const executablePath = process.env.CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 750 }, deviceScaleFactor: 2,
      hasTouch: true, isMobile: true, serviceWorkers: 'block', acceptDownloads: true
    });
    const errors = [], external = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', request => {
      if (!request.url().startsWith(origin + '/')) external.push(request.url());
    });
    await page.goto(origin + '/?entrada=central-estudos');
    const catalog = () => page.evaluate(() => window.VozCentralModelos);
    const all = await catalog();
    const read = () => page.evaluate(key => localStorage.getItem(key), storageKey);
    const modeSelector = page.locator('#ce-model-mode');
    const modelButton = id => page.locator('#ce-model-cards').getByRole('button').and(page.locator('[data-model-id="' + id + '"]'));
    const preview = page.locator('#ce-model-preview');
    for (const mode of modes) {
      await modeSelector.selectOption(mode);
      const matching = all.filter(item => item.mode === mode);
      assert.equal(await page.locator('#ce-model-cards [data-model-id]').count(), matching.length);
      for (const model of matching) {
        await modelButton(model.id).click();
        const body = await preview.innerText();
        for (const part of [model.title,model.example,model.exercise]) assert.ok(body.includes(part), model.id);
        const answer = preview.locator('details').filter({ hasText: model.answer });
        assert.equal(await answer.getAttribute('open'), null);
        await answer.locator('summary').click();
        assert.equal(await answer.getAttribute('open'), '');
      }
    }
    assert.equal(await read(), null, 'abrir e resolver prévia não grava sessão');
    const selected = all.find(item => item.mode === 'enem');
    await modelButton(selected.id).click();
    await page.locator('#ce-title').fill('Título pessoal ainda não salvo');
    const rejected = page.waitForEvent('dialog').then(dialog => dialog.dismiss());
    await Promise.all([rejected, page.locator('#ce-model-use').click()]);
    assert.equal(await page.locator('#ce-title').inputValue(), 'Título pessoal ainda não salvo');
    await page.locator('#ce-notes').fill('Minha observação de teste.');
    const accepted = page.waitForEvent('dialog').then(dialog => dialog.accept());
    await Promise.all([accepted, page.locator('#ce-model-use').click()]);
    assert.equal(await page.locator('#ce-title').inputValue(), selected.title);
    assert.equal(await page.locator('#ce-subject').inputValue(), selected.subject);
    assert.equal(await page.locator('#ce-goal').inputValue(), selected.goal);
    assert.equal(await page.locator('#ce-minutes').inputValue(), String(selected.minutes));
    assert.equal(await read(), null, 'prefill só prepara o formulário');
    assert.equal(await page.locator('#ce-notes').inputValue(), 'Minha observação de teste.');
    await page.locator('#ce-submit').click();
    const records = JSON.parse(await read());
    assert.equal(records.length, 1);
    assert.equal(records[0].modelId, selected.id);
    assert.equal(records[0].notes, 'Minha observação de teste.');
    assert.equal(records[0].date, null);
    await page.reload();
    const card = page.locator('.ce-card').filter({ hasText: selected.title });
    await card.waitFor();
    assert.match(await card.innerText(), /Minha observação de teste/);
    const [file] = await Promise.all([page.waitForEvent('download'), card.locator('[data-action="markdown"]').click()]);
    const md = await readFile(await file.path(), 'utf8');
    assert.match(md, /Minha observação de teste/);
    assert.ok(md.includes(selected.source.url), 'a referência do modelo deve sair junto');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log('OK • 8 prévias e respostas opt-in, formulário editável sem auto-save, notas + base persistidas, exportação e 320 px sem tráfego externo.');
  } finally {
    await browser.close();
  }
}
main().catch(err => { console.error(err); process.exitCode = 1; });
