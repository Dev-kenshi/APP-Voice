(function () {
  'use strict';
  const api = globalThis.VozilhaStudyHandoff;
  if (!api) return;
  const byId = id => document.getElementById('handoff-' + id);
  const form = byId('form');
  const subject = byId('subject');
  const body = byId('body');
  const deadline = byId('deadline');
  const error = byId('error');
  const result = byId('result');
  const output = byId('output');
  const messages = {
    subject: 'O assunto deve ter até 180 caracteres.',
    body: 'O trecho deve ter até 2.000 caracteres.',
    deadline: 'Informe um prazo válido ou deixe a data em branco.',
    empty: 'Informe o assunto ou cole um trecho.',
  };
  const fields = { subject, body, deadline, empty: body };

  function clearResult() {
    result.hidden = true;
    output.value = '';
    error.textContent = '';
    for (const field of [subject, body, deadline]) field.removeAttribute('aria-invalid');
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    clearResult();
    const response = deadline.validity.valid
      ? api.createStudyDraft({ subject: subject.value, body: body.value, deadline: deadline.value })
      : { ok: false, error: 'deadline' };
    if (!response.ok) {
      error.textContent = messages[response.error] || 'Não foi possível montar o rascunho.';
      const field = fields[response.error];
      if (field) {
        field.setAttribute('aria-invalid', 'true');
        field.focus();
      }
      return;
    }
    const { draft } = response;
    const date = draft.deadline ? draft.deadline.split('-').reverse().join('/') : 'Não informado';
    output.value = [
      draft.subject, 'Prazo: ' + date,
      ...(draft.excerpt ? ['', 'Trecho:', draft.excerpt] : []),
      '', 'Checklist de estudo:', ...draft.checklist.map(line => '☐ ' + line),
    ].join('\n');
    result.hidden = false;
    output.focus();
  });

  form.addEventListener('reset', clearResult);
  // A result belongs to the precise inputs used to generate it.
  form.addEventListener('input', clearResult);
  byId('panel').hidden = false;
}());
