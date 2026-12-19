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
  let ocrJob = null;
  let verifiedPhoto = null;
  let photoSelection = 0;
  const ocr = window.VozilhaOCR;
  const ocrEnabled = document.body.dataset.ocrAvailable === 'on' && typeof ocr?.recognize === 'function';
  const ocrTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const ocrMaxBytes = 10 * 1024 * 1024;
  let dueTimer;
  const models = Array.isArray(window.VozCentralModelos) ? window.VozCentralModelos : [];
  const modelIndex = new Map(models.map((model) => [model.id, model]));
  let previewModel = null;
  let formModelId = null;

  function tag(name, text, className) {
    const node = document.createElement(name);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function findModel(id) { return modelIndex.get(id) || null; }

  function sourceURL(model) {
    try {
      const url = new URL(model.source.url);
      return url.protocol === 'https:' ? url.href : null;
    } catch { return null; }
  }

  function modelDetails(model, preview = false) {
    const body = tag('div', null, 'ce-model-detail');
    const title = tag(preview ? 'h3' : 'h4', model.title);
    if (preview) {
      title.id = 'ce-model-title';
      title.tabIndex = -1;
    }
    const topics = tag('ul');
    topics.append(...model.points.map((point) => tag('li', point)));
    const checklist = tag('ol');
    checklist.append(...model.checklist.map((step) => tag('li', step)));
    const answer = tag('details', null, 'ce-model-answer');
    answer.append(tag('summary', 'Ver resposta comentada'), tag('p', model.answer));
    body.append(title, tag('p', model.subject + ' · ' + model.minutes + ' min', 'ce-meta'),
      tag('p', model.overview), tag('h4', 'O que revisar'), topics,
      tag('h4', 'Exemplo resolvido'), tag('p', model.example),
      tag('h4', 'Sua vez'), tag('p', model.exercise), answer, tag('h4', 'Roteiro pronto'), checklist);
    const href = sourceURL(model);
    if (href) {
      const link = tag('a', model.source.label + ' (nova aba)');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const reference = tag('p');
      reference.append('Fonte para aprofundar: ', link);
      body.append(reference);
    }
    return body;
  }

  function chooseModel(model, focus = false) {
    previewModel = model;
    $('model-preview').hidden = !model;
    $('model-content').replaceChildren(...(model ? [modelDetails(model, true)] : []));
    for (const button of $('model-cards').querySelectorAll('[data-model-id]')) {
      button.setAttribute('aria-pressed', String(button.dataset.modelId === model?.id));
    }
    if (focus && model) $('model-title').focus();
  }

  function renderModels() {
    const items = models.filter((model) => model.mode === $('model-mode').value);
    $('model-cards').replaceChildren(...items.map((model) => {
      const row = tag('li');
      const button = tag('button', model.title, 'ce-button ce-button--secondary');
      button.type = 'button';
      button.dataset.modelId = model.id;
      button.setAttribute('aria-controls', $('model-preview').id);
      button.addEventListener('click', () => chooseModel(model, true));
      row.append(button);
      return row;
    }));
    chooseModel(items[0] || null);
  }

  function setFormModel(id) {
    const model = findModel(id);
    formModelId = model?.id ?? null;
    $('plan-base').hidden = !model;
    $('plan-base-text').textContent = model ? 'Base pronta: ' + model.title + '. Os campos abaixo continuam editáveis.' : '';
  }

  function applyPreview() {
    const model = previewModel;
    if (!model) return;
    if (editId) {
      tell('Salve ou cancele a edição da agenda antes de começar por uma base.', true);
      $('form-title').focus();
      return;
    }
    const fields = {title: model.title, mode: model.mode, subject: model.subject, goal: model.goal, minutes: String(model.minutes)};
    const changed = ['title', 'subject', 'goal'].some((key) => $(key).value.trim() && $(key).value.trim() !== fields[key]) ||
      ($('mode').value !== 'faculdade' && $('mode').value !== fields.mode) ||
      ($('minutes').value !== $('minutes').defaultValue && $('minutes').value !== fields.minutes);
    if (changed && !window.confirm('Substituir título, modalidade, disciplina, objetivo e duração pelos dados desta base? Data, anotações, foto e resumo serão mantidos.')) return;
    for (const [key, value] of Object.entries(fields)) $(key).value = value;
    setFormModel(model.id);
    $('suggestion').hidden = true;
    tell('Base carregada no formulário. Nada foi salvo ainda.');
    $('form-title').focus();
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
    if (typeof item.modelId === 'string' && /^[a-z0-9-]{1,100}$/.test(item.modelId)) clean.modelId = item.modelId;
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

  function ocrTell(message = '', problem = false) {
    $(problem ? 'ocr-status' : 'ocr-error').textContent = '';
    $(problem ? 'ocr-error' : 'ocr-status').textContent = message;
  }

  function ocrPhotoIssue(file) {
    if (!ocrTypes.has(file.type)) return 'Use JPEG, PNG ou WebP para extrair texto.';
    if (file.size > ocrMaxBytes) return 'Use uma foto de até 10 MiB para extrair texto.';
    return '';
  }

  function syncOCR() {
    const busy = Boolean(ocrJob);
    $('photo').disabled = busy || !$('ocr-review').hidden;
    $('clear-photo').disabled = busy;
    $('ocr-extract').disabled = !ocrEnabled || busy || !$('ocr-review').hidden || !verifiedPhoto;
    $('ocr-progress').hidden = !busy;
    $('ocr-cancel').hidden = !busy;
  }

  function releasePreview() {
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageURL = null;
    $('preview').removeAttribute('src');
    $('preview').hidden = true;
    $('clear-photo').hidden = true;
  }

  function clearPhoto() {
    ++photoSelection;
    verifiedPhoto = null;
    releasePreview();
    $('photo').value = '';
    syncOCR();
  }

  function stopOCR() {
    const job = ocrJob;
    ocrJob = null;
    job?.abort();
    clearPhoto();
  }

  function hideReview() {
    $('ocr-text').value = '';
    $('ocr-review').hidden = true;
    syncOCR();
  }

  function resetOCR() {
    stopOCR();
    hideReview();
    ocrTell();
  }

  if (!ocrEnabled) {
    $('ocr-note').textContent = 'A extração não está disponível nesta versão. Digite ou cole o texto no campo abaixo.';
  }

  function ocrErrorText(error, fallback) {
    const messages = {
      format: 'Use uma foto em JPEG, PNG ou WebP.',
      size: 'Use uma foto de até 10 MiB.',
      dimensions: 'A imagem é grande demais. Recorte a área com texto ou reduza a resolução.',
      decode: 'Não consegui abrir a foto. Tente outra imagem.',
      unavailable: 'O leitor não está disponível agora. Confira a conexão ou digite o texto abaixo.',
      timeout: 'A leitura demorou demais. Tente uma foto menor ou digite o texto abaixo.',
      recognition: 'Não consegui ler a foto. Tente uma imagem mais nítida ou digite o texto abaixo.'
    };
    return error?.name === 'VozilhaOCRError' && Object.hasOwn(messages, error.code) ? messages[error.code] : fallback;
  }

  $('photo').addEventListener('change', async () => {
    if (ocrJob) return;
    const file = $('photo').files?.[0];
    const selected = ++photoSelection;
    verifiedPhoto = null;
    releasePreview();
    ocrTell();
    syncOCR();
    if (!file) return;
    const problem = ocrPhotoIssue(file);
    if (problem || typeof ocr?.validate !== 'function') {
      clearPhoto();
      ocrTell(problem || 'A prévia está indisponível. Você ainda pode digitar ou colar o texto abaixo.', true);
      return;
    }
    try {
      await ocr.validate(file);
      if (selected !== photoSelection) return;
    } catch (error) {
      if (selected !== photoSelection) return;
      clearPhoto();
      ocrTell(ocrErrorText(error, 'Não consegui abrir a imagem selecionada.'), true);
      return;
    }
    verifiedPhoto = file;
    imageURL = URL.createObjectURL(file);
    $('preview').src = imageURL;
    $('preview').hidden = false;
    $('clear-photo').hidden = false;
    syncOCR();
    ocrTell('Prévia disponível nesta tela. A foto não será salva.');
  });
  $('preview').addEventListener('error', () => {
    if (!imageURL || ocrJob) return;
    clearPhoto();
    ocrTell('Não consegui abrir a imagem selecionada.', true);
  });
  $('clear-photo').addEventListener('click', () => {
    clearPhoto();
    ocrTell('Foto removida.');
    $('photo').focus();
  });

  $('ocr-extract').addEventListener('click', async () => {
    const file = verifiedPhoto;
    if (!ocrEnabled || !file || ocrJob || !$('ocr-review').hidden) return;
    const job = new AbortController();
    const progress = $('ocr-progress');
    ocrJob = job;
    progress.removeAttribute('value');
    syncOCR();
    $('ocr-cancel').focus();
    ocrTell('Preparando a leitura. Isso pode levar alguns instantes.');
    try {
      const text = await ocr.recognize(file, {
        signal: job.signal,
        onProgress: (fraction) => {
          if (ocrJob !== job || !Number.isFinite(fraction) || fraction <= 0) return;
          const value = Math.min(1, Math.floor(fraction * 100) / 100);
          if (value > progress.value) progress.value = value;
        }
      });
      if (ocrJob !== job) return;
      const needsFocus = document.activeElement === $('ocr-cancel');
      ocrJob = null;
      clearPhoto();
      if (typeof text !== 'string' || !text.trim()) {
        ocrTell('Não encontrei texto legível. Tente outra foto, com luz e foco, ou digite o texto abaixo.', true);
        if (needsFocus) $('photo').focus();
        return;
      }
      $('ocr-text').value = text.trim();
      $('ocr-review').hidden = false;
      ocrTell('Texto extraído. Revise antes de adicionar à sessão.');
      if (needsFocus) $('ocr-text').focus();
    } catch (error) {
      if (ocrJob !== job) return;
      const needsFocus = document.activeElement === $('ocr-cancel');
      ocrJob = null;
      clearPhoto();
      if (error?.name === 'AbortError') ocrTell('Extração cancelada. Nada foi adicionado.');
      else ocrTell(ocrErrorText(error, 'Não consegui extrair o texto. Tente outra foto ou digite o texto abaixo.'), true);
      if (needsFocus) $('photo').focus();
    }
  });

  $('ocr-cancel').addEventListener('click', () => {
    stopOCR();
    ocrTell('Extração cancelada. Nada foi adicionado.');
    $('photo').focus();
  });
  $('ocr-text').addEventListener('input', () => ocrTell());
  $('ocr-apply').addEventListener('click', () => {
    if ($('ocr-review').hidden) return;
    const text = $('ocr-text').value.trim();
    if (!text) {
      ocrTell('Digite o texto que deseja adicionar ou descarte a extração.', true);
      $('ocr-text').focus();
      return;
    }
    const memory = $('memory');
    const separator = memory.value.trim() ? '\n\n' : '';
    const existing = separator ? memory.value : '';
    if (existing.length + separator.length + text.length > memory.maxLength) {
      const remaining = Math.max(0, memory.maxLength - existing.length - separator.length);
      ocrTell(remaining ? 'Reduza o texto extraído a ' + remaining + ' caracteres para adicioná-lo sem apagar o que você já escreveu.' :
        'O campo da sessão já está cheio. Edite seu texto manualmente ou descarte a extração.', true);
      $('ocr-text').focus();
      return;
    }
    memory.value = existing + separator + text;
    memory.dispatchEvent(new Event('input', { bubbles: true }));
    hideReview();
    ocrTell('Texto adicionado ao formulário. Salve a sessão quando estiver pronta.');
    memory.focus();
  });
  $('ocr-discard').addEventListener('click', () => {
    hideReview();
    ocrTell('Texto extraído descartado. Seu texto da sessão foi mantido.');
    $('memory').focus();
  });
  addEventListener('pagehide', () => {
    if (ocrJob) ocrTell('Extração interrompida. Nada foi adicionado.');
    stopOCR();
  });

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
    if (formModelId) field.modelId = formModelId;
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
    const model = findModel(record.modelId);
    const steps = model?.mode === record.mode ? model.checklist : current.checklist;
    $('checklist').replaceChildren(...steps.map((task) => tag('li', task)));
    $('suggestion').hidden = false;
    if (focus) $('suggestion-title').focus();
  }

  function fieldReset() {
    resetOCR();
    editId = null;
    $('form').reset();
    setFormModel(null);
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
      const base = findModel(record.modelId);
      if (base?.mode === record.mode) {
        const details = tag('details', null, 'ce-session-base');
        details.append(tag('summary', 'Base pronta: ' + base.title), modelDetails(base));
        card.append(details);
      }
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
    resetOCR();
    editId = record.id;
    names.forEach((key) => { $(key).value = key === 'date' ? localInput(record.date) : record[key]; });
    setFormModel(record.modelId);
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
    const base = findModel(record.modelId);
    if (base?.mode === record.mode) {
      result.push('## Base pronta: ' + marked(base.title), '', marked(base.overview), '',
        ...base.points.map((point) => '- ' + marked(point)), '',
        '### Exemplo resolvido', '', marked(base.example), '',
        '### Exercício', '', marked(base.exercise), '',
        '### Resposta comentada', '', marked(base.answer), '',
        '### Roteiro pronto', '', ...base.checklist.map((step) => '- [ ] ' + marked(step)), '');
      const href = sourceURL(base);
      if (href) result.push('Fonte: ' + marked(base.source.label) + ' — <' + href + '>', '');
    }
    if (record.notes) result.push('## Suas anotações', '', marked(record.notes), '');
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

  $('model-mode').addEventListener('change', renderModels);
  $('model-use').addEventListener('click', applyPreview);
  $('plan-base-remove').addEventListener('click', () => {
    setFormModel(null);
    $('suggestion').hidden = true;
    tell('A base foi desvinculada. Os campos foram mantidos.');
    $('title').focus();
  });
  $('mode').addEventListener('change', () => {
    const current = findModel(formModelId);
    if (current && current.mode !== $('mode').value) setFormModel(null);
  });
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
    if (ocrJob) {
      ocrTell('Aguarde a leitura ou cancele a extração antes de salvar.', true);
      $('ocr-cancel').focus();
      return;
    }
    if (!$('ocr-review').hidden) {
      ocrTell('Adicione ou descarte o texto extraído antes de salvar.', true);
      $('ocr-text').focus();
      return;
    }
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
  if (models.length) {
    $('model-library').hidden = false;
    renderModels();
  }
})();
