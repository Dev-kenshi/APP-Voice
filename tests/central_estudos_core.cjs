'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const corePath = path.join(__dirname, '../apps/web/central-estudos-core.js');
const {createPlan, isDue, toMarkdown, toICalendar} = require(corePath);

const now = Date.UTC(2027, 0, 1, 0);
const goal = 'Explicar <HTML> e **escopo**; trecho, barra \\';
const base = {goal, category:'escola', minutes:7, reminderAt:now + 9 * 60000};
const plan = createPlan(base, now);

test('goal, category and duration shape a deterministic first block', () => {
  assert.deepEqual(createPlan(base, now), plan);
  assert.equal(plan.checklist.length, 3);
  assert.ok(plan.checklist[0].endsWith(goal));
  assert.equal(plan.checklist.reduce((n, line) => n + parseInt(line, 10), 0), 7);
  for (const category of ['faculdade', 'concurso', 'enem']) {
    assert.notEqual(createPlan({...base, category}, now).checklist[0], plan.checklist[0]);
  }
  assert.notEqual(createPlan({...base, goal:'Estudar outro tema'}, now).checklist[0], plan.checklist[0]);
});

test('strict limits and invalid inputs', () => {
  for (const patch of [
    {goal:' '}, {goal:'x'.repeat(181)}, {goal:'a\nBEGIN:VEVENT'}, {goal:'a\u202e'}, {goal:'a\ud800'},
    {minutes:'7'}, {minutes:7.1}, {minutes:4}, {minutes:121}, {category:'__proto__'}, {category:'constructor'},
    {reminderAt:now}, {reminderAt:now - 1}, {reminderAt:now + 367 * 86400000}, {reminderAt:'2027-01-02'},
    {reminderAt:NaN}
  ]) assert.throws(() => createPlan({...base, ...patch}, now), Error);
  assert.doesNotThrow(() => createPlan({...base, goal:'🎓'.repeat(180)}, now));
});

test('due only at or after scheduled time and absent when unset', () => {
  assert.equal(isDue(plan, plan.reminderAt - 1), false);
  assert.equal(isDue(plan, plan.reminderAt), true);
  assert.equal(isDue(plan, plan.reminderAt + 1), true);
  assert.equal(isDue(createPlan({...base, reminderAt:null}, now), plan.reminderAt), false);
  assert.equal(isDue({createdAt:now, reminderAt:now+5}, now+5), false);
});

test('portable Markdown escapes raw formatting and recreates trusted checklist', () => {
  const text = toMarkdown({...plan, checklist:['<script>']});
  assert.ok(text.includes('\\<HTML\\>'));
  assert.ok(text.includes('\\*\\*escopo\\*\\*'));
  assert.equal((text.match(/^- \[ \]/gm) || []).length, 3);
  assert.ok(!text.includes('<script>'));
});

test('iCalendar UTC, one event, correct end time, ALARM, escaping and byte folding', () => {
  const text = toICalendar(createPlan({...base, goal: 'ç😀'.repeat(75) + ',;\\'}, now));
  for (const line of text.trimEnd().split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  const unfolded = text.replace(/\r\n /g, '');
  assert.match(unfolded, /\r\nDTSTAMP:20270101T000000Z\r\nDTSTART:20270101T000900Z\r\nDTEND:20270101T001600Z\r\n/);
  assert.equal((text.match(/BEGIN:VEVENT/g) || []).length, 1);
  assert.match(text, /BEGIN:VALARM\r\nTRIGGER:-PT5M\r\nACTION:DISPLAY/);
  assert.ok(unfolded.includes('\\,\\;\\\\'));
  assert.ok(text.endsWith('END:VCALENDAR\r\n'));
  assert.throws(() => toICalendar(createPlan({...base, reminderAt:null}, now)), /dia e horário/);
});

test('core exposes browser global without library, filesystem or network', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(corePath, 'utf8'), context);
  const browser = context.VozCentral;
  assert.equal(browser.toMarkdown(browser.createPlan(base, now)), toMarkdown(plan));
});
