(() => {
  'use strict';

  const API = '/api/v1/work-english';
  const STORAGE_KEY = 'vozilha-work-english-pilot:v1';
  const WAIT = 7 * 24 * 60 * 60 * 1000;
  const phases = ['base', 'practice', 'transfer'];
  const labels = ['Primeira missão', 'Missão de prática', 'Desafio novo'];
  const keys = ['number', 'explanation', 'next_step'];
  const criteriaLabels = ['Número', 'Explicação', 'Próximo passo'];
  const $ = (id) => document.getElementById('we-' + id);
  const state = { missions: [], index: 0, attempts: new Map(), completed: {}, pending: false, loading: false };
  let timer;

  function element(tag, content, className) {
    const node = document.createElement(tag);
    if (content != null) node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function bilingual(node, value, delimiter, separator = '') {
    const split = value.indexOf(delimiter);
    const english = element('span', split < 0 ? value : value.slice(0, split));
    english.lang = 'en';
    node.replaceChildren(english);
    if (split >= 0) node.append(separator + value.slice(split + delimiter.length));
  }

  function storageWarning() {
    $('storage').textContent = 'O navegador bloqueou o armazenamento. O progresso vale enquanto esta página estiver aberta; o desafio de sete dias pode não ficar disponível numa próxima visita. Não conta como XP nem certificação.';
  }

  function restore() {
    try {
      const probe = STORAGE_KEY + ':probe';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return;
      for (const phase of phases) {
        const time = saved[phase];
        if (Number.isSafeInteger(time) && time > 0 && time <= Date.now()) state.completed[phase] = time;
      }
      if (!state.completed.base) delete state.completed.practice;
      if (!state.completed.practice || state.completed.transfer < state.completed.practice + WAIT) delete state.completed.transfer;
    } catch {
      storageWarning();
    }
  }

  function saveCompleted(phase) {
    if (state.completed[phase]) return;
    state.completed[phase] = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.completed));
    } catch {
      storageWarning();
    }
  }

  function unlockTime() {
    return state.completed.practice ? state.completed.practice + WAIT : Infinity;
  }

  function available(index) {
    if (index === 0) return true;
    if (index === 1) return Boolean(state.completed.base);
    return unlockTime() <= Date.now();
  }

  function phaseHint(index) {
    if (state.completed[phases[index]]) return 'Concluída';
    if (available(index)) return index === state.index ? 'Em andamento' : 'Disponível';
    if (index === 1) return 'Depois da primeira missão';
    if (!state.completed.practice) return 'Sete dias após a prática';
    return 'Disponível em ' + new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(unlockTime());
  }

  function renderPhases() {
    const list = $('phase-list');
    const phaseFocus = list.contains(document.activeElement) ? document.activeElement.dataset.index : null;
    const current = document.createDocumentFragment();
    phases.forEach((phase, index) => {
      const li = element('li');
      const button = element('button', null, 'we-phase');
      button.type = 'button';
      button.dataset.index = String(index);
      button.dataset.state = index === state.index ? 'current' : state.completed[phase] ? 'complete' : available(index) ? 'available' : 'locked';
      button.disabled = !available(index) || state.pending;
      if (index === state.index) button.setAttribute('aria-current', 'step');
      const number = element('span', '0' + (index + 1), 'we-phase__number');
      number.setAttribute('aria-hidden', 'true');
      const title = element('span');
      title.append(element('strong', labels[index]), element('small', phaseHint(index)));
      button.append(number, title);
      button.addEventListener('click', () => showMission(index));
      li.append(button);
      current.append(li);
    });
    list.replaceChildren(current);
    if (phaseFocus != null) list.querySelector('button[data-index="' + phaseFocus + '"]')?.focus();
    clearTimeout(timer);
    if (state.completed.practice && !available(2)) {
      timer = setTimeout(() => {
        renderPhases();
        if (available(2) && state.index === 1 && !$('result').hidden) {
          $('status').textContent = 'O desafio novo está disponível.';
          $('next').hidden = false;
        }
      }, Math.max(1, unlockTime() - Date.now()));
    }
  }

  function validCatalog(data) {
    if (!Array.isArray(data?.missions) || data.missions.length !== phases.length) return false;
    if (new Set(data.missions.map((m) => m?.id)).size !== phases.length) return false;
    return phases.every((phase) => {
      const mission = data.missions.find((m) => m?.phase === phase);
      return typeof mission?.id === 'string' && typeof mission.title === 'string' &&
        typeof mission.brief === 'string' && mission.questions?.length === keys.length &&
        keys.every((key) => {
          const q = mission.questions.find((candidate) => candidate?.key === key);
          return typeof q?.label === 'string' && Array.isArray(q.options) && q.options.length >= 2 &&
            q.options.every((o) => typeof o?.id === 'string' && typeof o.label === 'string') &&
            new Set(q.options.map((o) => o.id)).size === q.options.length;
        });
    });
  }

  async function request(path, options = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(API + path, {
        cache: 'no-store',
        credentials: 'omit',
        ...options,
        signal: controller.signal
      });
      if (!res.ok) throw new Error('Request failed');
      return await res.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function load() {
    if (state.loading) return;
    const retrying = document.activeElement === $('retry');
    state.loading = true;
    $('retry').hidden = true;
    $('error').textContent = '';
    $('status').textContent = 'Carregando missões…';
    try {
      const data = await request('/missions');
      if (!validCatalog(data)) throw new Error('Invalid catalog');
      state.missions = phases.map((p) => data.missions.find((m) => m.phase === p));
      const next = phases.findIndex((phase, index) => !state.completed[phase] && available(index));
      $('phases').hidden = false;
      showMission(next === -1 ? (state.completed.practice ? (available(2) ? 2 : 1) : 0) : next, retrying);
    } catch {
      $('status').textContent = '';
      $('error').textContent = 'Não foi possível carregar as missões. Confira a conexão e tente de novo.';
      $('retry').hidden = false;
      if (retrying) $('retry').focus();
    } finally {
      state.loading = false;
    }
  }

  function showMission(index, focus = true) {
    if (state.pending || !available(index)) return;
    const mission = state.missions[index];
    state.index = index;
    $('mission').hidden = false;
    $('phase-label').textContent = labels[index] + ' · ' + (index + 1) + ' de ' + phases.length;
    $('mission-title').textContent = mission.title;
    bilingual($('brief'), mission.brief, '\n', '\n');
    $('status').textContent = '';
    $('error').textContent = '';
    const fields = mission.questions.map((q) => {
      const field = element('fieldset', null, 'we-question');
      const legend = element('legend');
      bilingual(legend, q.label, ' / ', ' / ');
      field.append(legend);
      const options = element('div', null, 'we-options');
      for (const option of q.options) {
        const label = element('label', null, 'we-option');
        const input = element('input');
        input.type = 'radio';
        input.name = q.key;
        input.value = option.id;
        input.required = true;
        const caption = element('span', option.label);
        caption.lang = 'en';
        label.append(input, caption);
        options.append(label);
      }
      field.append(options);
      return field;
    });
    $('questions').replaceChildren(...fields);
    $('result').hidden = true;
    $('form').hidden = false;
    renderPhases();
    const result = state.attempts.get(mission.id);
    if (result) showFeedback(result, focus);
    else if (focus) $('mission-title').focus();
  }

  function validFeedback(data) {
    return data?.total === keys.length && Number.isInteger(data.correct_count) &&
      data.correct_count >= 0 && data.correct_count <= data.total &&
      Array.isArray(data.criteria) && data.criteria.length === data.total &&
      keys.every((key) => data.criteria.some((c) => c?.key === key && typeof c.correct === 'boolean' && typeof c.feedback === 'string')) &&
      data.criteria.filter((c) => c.correct).length === data.correct_count;
  }

  function showFeedback(data, focus = true) {
    $('form').hidden = true;
    $('result').hidden = false;
    $('score').textContent = data.correct_count + ' de ' + data.total + ' critérios corretos';
    const entries = keys.map((key, index) => {
      const result = data.criteria.find((c) => c.key === key);
      const item = element('li');
      item.dataset.correct = String(result.correct);
      item.append(
        element('strong', criteriaLabels[index] + ': ' + (result.correct ? 'correto' : 'a revisar')),
        element('p', result.feedback)
      );
      return item;
    });
    $('feedback').replaceChildren(...entries);
    const nextIndex = state.index + 1;
    $('next').hidden = nextIndex >= phases.length || !available(nextIndex);
    $('next').textContent = nextIndex < phases.length ? 'Ir para: ' + labels[nextIndex].toLowerCase() : '';
    if (state.index === 1 && !available(2)) $('status').textContent = 'Desafio novo: ' + phaseHint(2).toLowerCase() + '.';
    if (focus) $('result-title').focus();
  }

  $('retry').addEventListener('click', load);
  $('next').addEventListener('click', () => showMission(state.index + 1));
  $('redo').addEventListener('click', () => {
    state.attempts.delete(state.missions[state.index].id);
    showMission(state.index);
  });
  $('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (state.pending) return;
    const selected = new FormData(event.currentTarget);
    const answers = Object.fromEntries(keys.map((key) => [key, selected.get(key)]));
    if (keys.some((key) => typeof answers[key] !== 'string')) return;
    const mission = state.missions[state.index];
    state.pending = true;
    $('submit').disabled = true;
    $('form').setAttribute('aria-busy', 'true');
    $('questions').querySelectorAll('fieldset').forEach((field) => { field.disabled = true; });
    $('status').textContent = 'Corrigindo suas escolhas…';
    $('error').textContent = '';
    renderPhases();
    let result;
    try {
      const data = await request('/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mission_id: mission.id, answers })
      });
      if (!validFeedback(data)) throw new Error('Invalid feedback');
      result = data;
      state.attempts.set(mission.id, data);
      saveCompleted(mission.phase);
    } catch {
      $('error').textContent = 'Não foi possível corrigir agora. Suas escolhas continuam marcadas. Tente enviar de novo.';
    } finally {
      state.pending = false;
      $('submit').disabled = false;
      $('form').removeAttribute('aria-busy');
      $('questions').querySelectorAll('fieldset').forEach((field) => { field.disabled = false; });
      $('status').textContent = '';
      renderPhases();
      if (result) showFeedback(result);
      else $('submit').focus();
    }
  });

  restore();
  load();
})();
