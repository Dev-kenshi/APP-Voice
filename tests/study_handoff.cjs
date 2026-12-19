'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const handoff = require('../apps/web/study-handoff');

test('creates an ephemeral rehearsal draft from explicitly supplied text and date', () => {
  const result = handoff.createStudyDraft({ subject: ' Relatório\n de vendas ', body: '  Entrega\r\n na sexta. ', deadline: '2028-02-29' });
  assert.equal(result.ok, true);
  assert.deepEqual(result.draft, {
    subject: 'Relatório de vendas', excerpt: 'Entrega\n na sexta.', deadline: '2028-02-29', checklist: [
      'Identificar o que precisa ser entregue.',
      'Explicar a tarefa com minhas palavras, sem consultar o trecho.',
      'Conferir a data escolhida com a fonte original.',
      'Registrar a próxima ação e o que ainda falta esclarecer.',
    ],
  });
});

test('never infers a date from pasted text', () => {
  const result = handoff.createStudyDraft({ body: 'Entregar na sexta-feira, 21/12.' });
  assert.equal(result.draft.deadline, null);
  assert.equal(result.draft.subject, 'Treino a partir de um trecho');
});

test('rejects empty, oversized, non-string and invalid dates', () => {
  assert.deepEqual(handoff.createStudyDraft({ body: '  ' }), { ok: false, error: 'empty' });
  assert.equal(handoff.createStudyDraft().error, 'input');
  assert.equal(handoff.createStudyDraft({ subject: 'x'.repeat(181) }).error, 'subject');
  assert.equal(handoff.createStudyDraft({ body: 'x'.repeat(2001) }).error, 'body');
  assert.equal(handoff.createStudyDraft({ body: {} }).error, 'body');
  for (const deadline of [0, null, '2027-02-29', '1900-02-29', '0000-01-01', '2027-04-31', '2027-13-01', '2027-04-1', ' 2027-04-01']) {
    assert.equal(handoff.createStudyDraft({ subject: 'Revisar', deadline }).error, 'deadline');
  }
});

test('Spotify handoff accepts canonical URLs and strips query and fragment', () => {
  const id = '0123456789abcdefghijkl';
  for (const kind of ['track', 'album', 'playlist', 'episode', 'show']) {
    const url = 'https://open.spotify.com/' + kind + '/' + id;
    assert.deepEqual(handoff.validateSpotifyLink(' ' + url + '/?si=secret#campaign '), { ok: true, url, kind });
  }
});

test('Spotify handoff refuses misleading domains, URL forms and traversal', () => {
  const path = '/track/0123456789abcdefghijkl';
  for (const url of [
    'https://open.spotify.com.evil.example' + path, 'https://open.spotify.com@evil.example' + path,
    'https://user@open.spotify.com' + path, 'http://open.spotify.com' + path,
    'https://open.spotify.com:443' + path, 'https://open.spotify.com/foo/..' + path,
    'https://open.spotify.com/%2e%2e' + path, 'https://open.spotify.com\\' + path,
    '//open.spotify.com' + path, 'https://spotify.link/short', 'javascript:alert(1)',
  ]) assert.deepEqual(handoff.validateSpotifyLink(url), { ok: false, error: 'link' });
});

test('browser export works without network or storage and preserves text for safe rendering', () => {
  const sandbox = {};
  for (const capability of ['fetch', 'XMLHttpRequest', 'localStorage', 'sessionStorage', 'navigator']) {
    Object.defineProperty(sandbox, capability, { get() { throw new Error('unexpected ' + capability); } });
  }
  vm.runInNewContext(fs.readFileSync(require.resolve('../apps/web/study-handoff'), 'utf8'), sandbox);
  const html = '<img src=x onerror=alert(1)>';
  assert.equal(sandbox.VozilhaStudyHandoff.createStudyDraft({ body: html }).draft.excerpt, html);
  assert.equal(sandbox.VozilhaStudyHandoff.validateSpotifyLink('https://open.spotify.com/track/0123456789abcdefghijkl').ok, true);
});

test('standalone form controller prevents navigation and exposes only plain manual-copy text', () => {
  const fields = new Map();
  for (const key of ['form', 'subject', 'body', 'deadline', 'error', 'result', 'output', 'panel']) {
    fields.set('handoff-' + key, {
      value: '', textContent: '', hidden: true, validity: { valid: true }, focused: false,
      handlers: {}, attributes: {},
      addEventListener(type, fn) { this.handlers[type] = fn; },
      removeAttribute(name) { delete this.attributes[name]; },
      setAttribute(name, value) { this.attributes[name] = value; },
      focus() { this.focused = true; },
    });
  }
  const field = name => fields.get('handoff-' + name);
  vm.runInNewContext(fs.readFileSync(require.resolve('../apps/web/study-handoff-ui'), 'utf8'), {
    VozilhaStudyHandoff: handoff,
    document: { getElementById: id => fields.get(id) },
  });
  assert.equal(field('panel').hidden, false);
  let prevented = false;
  const submit = () => field('form').handlers.submit({ preventDefault() { prevented = true; } });
  submit();
  assert.equal(prevented, true);
  assert.equal(field('body').attributes['aria-invalid'], 'true');
  assert.equal(field('body').focused, true);
  field('body').value = '<img src=x onerror=alert(1)>';
  field('deadline').value = '2027-01-22';
  submit();
  assert.equal(field('result').hidden, false);
  assert.equal(field('output').focused, true);
  assert.match(field('output').value, /22\/01\/2027/);
  assert.ok(field('output').value.includes(field('body').value));
  field('form').handlers.input();
  assert.equal(field('output').value, '');
  assert.equal(field('result').hidden, true);
  field('deadline').validity.valid = false;
  submit();
  assert.equal(field('deadline').attributes['aria-invalid'], 'true');
});
