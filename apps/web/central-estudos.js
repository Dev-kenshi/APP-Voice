(() => {
  'use strict';
  const $ = (id) => document.getElementById('ce-' + id);
  const STORE = 'vozilha-central-estudos:v1';
  const modeLabel = { faculdade: 'Faculdade', escola: 'Escola', concurso: 'Concurso', enem: 'ENEM' };
  const names = ['title', 'mode', 'subject', 'goal', 'date', 'minutes', 'notes', 'memory'];
  const formatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const core = window.VozCentral;
  let records = [];
  let persistent = true;
  let editId = null;
  let deleteId = null;
  let copyId = null;
  let imageURL = null;
  let dueTimer;

  function tag(name, text, className) {
    const node = document.createElement(name);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function tell(text, error = false) {
    $(error ? 'status' : 'error').textContent = '';
    $(error ? 'error' : 'status').textContent = text;
  }

  function validRecord(item) {
    if (item === null || typeof item !== 'object') return false;
    const limits = { id: 100, title: 100, subject: 120, goal: 160, notes: 5000, memory: 5000 };
    return Object.entries(limits).every(([key, size]) => typeof item[key] === 'string' && item[key].length <= size) &&
      !!(item.id && item.title.trim() && item.subject.trim() && item.goal.trim()) &&
      Object.hasOwn(modeLabel, item.mode) && typeof item.completed === 'boolean' &&
      Number.isSafeInteger(item.createdAt) && item.createdAt >= 0 && item.createdAt < 8.64e15 &&
      Number.isInteger(item.minutes) && item.minutes >= 5 && item.minutes <= 120 &&
      (item.date === null || (Number.isSafeInteger(item.date) && Math.abs(item.date) <= 8.64e15));
  }

  function sanitize(item) {
    const clean = { id: item.id, completed: item.completed, createdAt: item.createdAt };
    names.forEach((name) => { clean[name] = item[name]; });
    return clean;
  }

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || '[]');
      if (!Array.isArray(saved) || saved.length > 200 || !saved.every(validRecord) ||
          new Set(saved.map((item) => item.id)).size !== saved.length) {
        throw new Error('Invalid data');
      }
      records = saved.map(sanitize);
    } catch {
      persistent = false;
      tell('Não consegui ler os dados guardados. Novas alterações ficarão apenas nesta tela; exporte antes de fechar.', true);
    }
  }

  function persist() {
    if (!persistent) return false;
    try {
      localStorage.setItem(STORE, JSON.stringify(records));
      return true;
    } catch {
      return false;
    }
  }

  function reportSave(message) {
    if (persist()) tell(message);
    else tell(message + ' A mudança ficou só nesta tela; exporte antes de fechar.', true);
  }

  function clearPhoto() {
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageURL = null;
    $('photo').value = '';
    $('preview').removeAttribute('src');
    $('preview').hidden = true;
    $('clear-photo').hidden = true;
  }

  $('photo').addEventListener('change', () => {
    const file = $('photo').files?.[0];
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageURL = null;
    $('preview').removeAttribute('src');
    $('preview').hidden = true;
    $('clear-photo').hidden = true;
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'].includes(file.type) || file.size > 12_000_000) {
      clearPhoto();
      tell('Escolha uma imagem PNG, JPEG, WebP, GIF ou AVIF de até 12 MB.', true);
      return;
    }
    imageURL = URL.createObjectURL(file);
    $('preview').src = imageURL;
    $('preview').hidden = false;
    $('clear-photo').hidden = false;
    tell('Prévia disponível nesta tela. A foto não será salva.');
  });
  $('preview').addEventListener('error', () => {
    if (!imageURL) return;
    clearPhoto();
    tell('Não consegui abrir a imagem selecionada.', true);
  });
  $('clear-photo').addEventListener('click', () => { clearPhoto(); $('photo').focus(); });
  addEventListener('pagehide', (event) => { if (!event.persisted && imageURL) URL.revokeObjectURL(imageURL); });

  function localInput(raw) {
    if (raw === null) return '';
    const date = new Date(raw);
    const left = (value) => String(value).padStart(2, '0');
    return date.getFullYear() + '-' + left(date.getMonth() + 1) + '-' + left(date.getDate()) +
      'T' + left(date.getHours()) + ':' + left(date.getMinutes());
  }

  function fromInputs() {
    if (!$('form').reportValidity()) return null;
    const field = Object.fromEntries(names.map((name) => [name, $(name).value.trim()]));
    for (const item of ['title', 'subject', 'goal']) {
      if (!field[item]) {
        tell('Preencha o título, o assunto e o objetivo com texto.', true);
        $(item).focus();
        return null;
      }
    }
    if (field.date) {
      const entered = field.date;
      field.date = new Date(entered).getTime();
      if (!Number.isSafeInteger(field.date) || localInput(field.date) !== entered) {
        tell('Escolha uma data e hora válidas no fuso deste aparelho.', true);
        $('date').focus();
        return null;
      }
    } else field.date = null;
    field.minutes = Number(field.minutes);
    const previous = records.find((record) => record.id === editId);
    field.createdAt = previous?.date === field.date ? previous.createdAt : Date.now();
    return field;
  }

  function plan(record) {
    return core.createPlan({
      goal: record.goal, category: record.mode, minutes: record.minutes, reminderAt: record.date
    }, record.createdAt);
  }

  function suggestion(record, focus = false) {
    const current = plan(record);
    $('checklist').replaceChildren(...current.checklist.map((task) => tag('li', task)));
    $('suggestion').hidden = false;
    if (focus) $('suggestion-title').focus();
  }

  function fieldReset() {
    clearPhoto();
    editId = null;
    $('form').reset();
    $('form-title').textContent = 'Nova sessão';
    $('submit').textContent = 'Salvar sessão';
    $('cancel').hidden = true;
    $('suggestion').hidden = true;
    $('checklist').replaceChildren();
  }

  function action(key, text, record, danger = false) {
    const button = tag('button', text, 'ce-button ' + (danger ? 'ce-button--danger' : 'ce-button--secondary'));
    button.type = 'button';
    button.dataset.action = key;
    button.dataset.id = record.id;
    button.setAttribute('aria-label', text + ': ' + record.title);
    return button;
  }

  function dueLabel(record, now) {
    if (record.completed) return 'Concluída';
    return record.date !== null && record.date <= now ? 'Pendente · horário passou' : 'Pendente';
  }

  function refreshDue() {
    clearTimeout(dueTimer);
    const now = Date.now();
    let next = Infinity;
    const indexed = new Map(records.map((record) => [record.id, record]));
    for (const node of $('list').querySelectorAll('[data-due-id]')) {
      const record = indexed.get(node.dataset.dueId);
      if (!record) continue;
      const label = dueLabel(record, now);
      if (node.textContent !== label) node.textContent = label;
      if (!record.completed && record.date !== null && record.date > now) next = Math.min(next, record.date);
    }
    if (Number.isFinite(next)) dueTimer = setTimeout(refreshDue, Math.min(2147483647, Math.max(1, next - now)));
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDue(); });
  addEventListener('focus', refreshDue);

  function render() {
    $('export-all').disabled = records.length === 0;
    $('empty').hidden = records.length > 0;
    const ordered = [...records].sort((a, b) => Number(a.completed) - Number(b.completed) ||
      (a.date ?? Infinity) - (b.date ?? Infinity));
    $('list').replaceChildren(...ordered.map((record) => {
      const card = tag('li', null, 'ce-card');
      const heading = tag('h3', record.title);
      const mode = tag('span', modeLabel[record.mode], 'ce-badge');
      const status = tag('span', dueLabel(record, Date.now()), 'ce-session-status');
      status.dataset.dueId = record.id;
      const date = record.date === null ? 'Sem data' : formatter.format(record.date);
      const objective = tag('p', 'Objetivo: ' + record.goal, 'ce-objective');
      const meta = tag('p', [record.subject, date, record.minutes + ' min'].join(' · ') + ' · ', 'ce-meta');
      meta.append(status);
      card.append(heading, mode, meta, objective);
      if (record.notes) card.append(tag('p', 'Anotações: ' + record.notes, 'ce-note'));
      if (record.memory) card.append(tag('p', 'Texto ou memória: ' + record.memory, 'ce-note'));
      const buttons = tag('div', null, 'ce-actions');
      buttons.append(
        action('complete', record.completed ? 'Reabrir' : 'Concluir', record),
        action('edit', 'Editar', record),
        action('delete', 'Excluir', record, true),
        action('copy', 'Copiar', record),
        action('markdown', 'Exportar .md', record)
      );
      if (record.date !== null) buttons.append(action('ics', 'Exportar .ics', record));
      card.append(buttons);
      return card;
    }));
    refreshDue();
  }

  function focusCard(id, key) {
    const button = Array.from($('list').querySelectorAll('button')).find((node) =>
      node.dataset.id === id && node.dataset.action === key);
    (button || $('agenda-title')).focus();
  }

  function edit(record) {
    clearPhoto();
    editId = record.id;
    names.forEach((key) => { $(key).value = key === 'date' ? localInput(record.date) : record[key]; });
    $('form-title').textContent = 'Editar sessão';
    $('submit').textContent = 'Salvar alterações';
    $('cancel').hidden = false;
    $('suggestion').hidden = true;
    $('form-title').focus();
  }

  function download(name, content, format) {
    const url = URL.createObjectURL(new Blob([content], { type: format }));
    const link = tag('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function marked(value) {
    return value.replace(/[\\`*_{}\[\]()#+.!<>|~-]/g, '\\$&');
  }

  function markdown(record) {
    const result = [ '# ' + marked(record.title), '', '**Assunto:** ' + marked(record.subject), '',
      core.toMarkdown(plan(record)).replace(/^# Primeiro bloco de estudo\n\n/, '').trim(), '' ];
    if (record.notes) result.push('## Anotações', '', marked(record.notes), '');
    if (record.memory) result.push('## Texto ou memória', '', marked(record.memory), '');
    return result.join('\n');
  }

  function copyText(record) {
    return [ record.title,
      [modeLabel[record.mode], record.subject, record.minutes + ' min', record.date === null ? 'Sem data' : formatter.format(record.date)].join(' · '),
      'Objetivo: ' + record.goal,
      ...(record.notes ? ['Anotações: ' + record.notes] : []),
      ...(record.memory ? ['Texto ou memória: ' + record.memory] : [])
    ].join('\n');
  }

  async function copy(record) {
    const text = copyText(record);
    try {
      await navigator.clipboard.writeText(text);
      tell('Sessão copiada.');
    } catch {
      copyId = record.id;
      $('copy-panel').hidden = false;
      $('copy-text').value = text;
      $('copy-text').focus();
      $('copy-text').select();
      tell('A cópia automática está indisponível. Copie o texto selecionado.');
    }
  }

  $('form').addEventListener('input', () => { $('suggestion').hidden = true; });
  $('suggest').addEventListener('click', () => {
    const input = fromInputs();
    if (!input) return;
    try {
      suggestion(input, true);
      tell('Roteiro pronto para esta sessão.');
    } catch (error) {
      tell(error.message || 'Não consegui criar o roteiro.', true);
    }
  });
  $('cancel').addEventListener('click', () => {
    const previouslyEditing = editId;
    fieldReset();
    if (previouslyEditing) focusCard(previouslyEditing, 'edit');
  });
  $('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = fromInputs();
    if (!input) return;
    try {
      plan(input);
      if (!editId && records.length >= 200) {
        tell('A agenda chegou ao limite de 200 sessões. Exporte uma cópia e exclua uma sessão antes de criar outra.', true);
        return;
      }
      const previous = records.find((record) => record.id === editId);
      const id = previous?.id || (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36));
      const record = { ...input, id, completed: previous?.completed ?? false };
      records = previous ? records.map((item) => item.id === id ? record : item) : [...records, record];
      reportSave(previous ? 'Alterações salvas.' : 'Sessão adicionada à agenda.');
      fieldReset();
      render();
      focusCard(id, 'edit');
    } catch (error) {
      tell(error.message || 'Não consegui salvar a sessão.', true);
    }
  });

  $('list').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const record = records.find((item) => item.id === button.dataset.id);
    if (!record) return;
    switch (button.dataset.action) {
      case 'complete':
        record.completed = !record.completed;
        reportSave(record.completed ? 'Sessão concluída.' : 'Sessão reaberta.');
        render();
        focusCard(record.id, 'complete');
        break;
      case 'edit': edit(record); break;
      case 'delete':
        deleteId = record.id;
        $('delete-desc').textContent = '“' + record.title + '” será removida desta agenda.';
        $('delete-panel').hidden = false;
        $('delete-title').focus();
        break;
      case 'copy': void copy(record); break;
      case 'markdown':
        try { download('vozilha-sessao.md', markdown(record), 'text/markdown;charset=utf-8'); }
        catch (error) { tell(error.message || 'Não consegui exportar o arquivo.', true); }
        break;
      case 'ics':
        try { download('vozilha-sessao.ics', core.toICalendar(plan(record)), 'text/calendar;charset=utf-8'); }
        catch (error) { tell(error.message || 'Não consegui exportar o calendário.', true); }
        break;
    }
  });
  $('delete-panel').addEventListener('click', (event) => {
    const key = event.target.closest('button[data-action]')?.dataset.action;
    const id = deleteId;
    if (!key || !id) return;
    deleteId = null;
    $('delete-panel').hidden = true;
    if (key === 'confirm-delete') {
      records = records.filter((item) => item.id !== id);
      if (editId === id) fieldReset();
      if (copyId === id) $('copy-panel').hidden = true;
      reportSave('Sessão excluída.');
      render();
      $('agenda-title').focus();
    } else {
      focusCard(id, 'delete');
    }
  });
  $('close-copy').addEventListener('click', () => {
    $('copy-panel').hidden = true;
    $('copy-text').value = '';
    focusCard(copyId, 'copy');
    copyId = null;
  });
  $('export-all').addEventListener('click', () => {
    download('vozilha-agenda.json', JSON.stringify({ version: 1, sessions: records.map(sanitize) }, null, 2) + '\n', 'application/json;charset=utf-8');
  });

  if (!core) {
    tell('O módulo de planejamento não carregou. Recarregue a página e tente novamente.', true);
    $('submit').disabled = true;
    $('suggest').disabled = true;
    return;
  }
  restore();
  render();
})();
