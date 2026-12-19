'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const { createPlan } = require('../apps/web/central-estudos-core.js');
const code = readFileSync(new URL('../apps/web/central-estudos-modelos.js', 'file://' + __filename), 'utf8');
const window = {};
vm.runInNewContext(code, { window }, { filename: 'central-estudos-modelos.js', timeout: 1000 });
const all = window.VozCentralModelos;
assert.ok(Array.isArray(all));
assert.equal(all.length, 8);
assert.equal(new Set(all.map(x => x.id)).size, all.length);
for (const mode of ['faculdade', 'escola', 'concurso', 'enem']) {
  assert.equal(all.filter(x => x.mode === mode).length, 2, mode + ' precisa de 2 modelos');
}
for (const item of all) {
  assert.match(item.id, /^[a-z0-9-]{3,72}$/);
  for (const key of ['title','subject','goal','overview','example','exercise','answer']) {
    assert.equal(typeof item[key], 'string', item.id + ' ' + key);
    assert.ok(item[key].trim().length > 10, item.id + ' ' + key);
  }
  assert.ok(item.title.length <= 100 && item.subject.length <= 120 && item.goal.length <= 160);
  for (const key of ['points','checklist']) {
    assert.ok(Array.isArray(item[key]) && item[key].length >= 2 && item[key].every(t => typeof t === 'string' && t.trim()));
  }
  assert.notEqual(item.exercise, item.answer);
  assert.ok(item.source.label.trim() && new URL(item.source.url).protocol === 'https:');
  assert.equal(createPlan({goal: item.goal, category: item.mode, minutes: item.minutes}, Date.UTC(2026,11,19)).minutes, item.minutes);
}
console.log('OK • 8 modelos, 2 por modalidade, campos úteis e referências HTTPS; prefill compatível com o planejamento.');
