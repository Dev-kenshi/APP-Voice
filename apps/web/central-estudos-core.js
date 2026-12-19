/* Vozilha: local study planning and portable exports. No I/O. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VozCentral = api;
}(globalThis, function () {
  'use strict';
  const TOPICS = Object.freeze({
    ingles: ['Estude um diálogo curto; destaque até três expressões.', 'Repita em voz alta ou escreva uma frase de memória.', 'Use uma expressão numa situação diferente.'],
    faculdade: ['Escolha um conceito da aula e leia um único exemplo.', 'Explique o conceito sem consultar o material.', 'Resolva uma questão nova e registre o erro mais útil.'],
    escola: ['Releia um tópico e faça um exemplo do caderno.', 'Explique o tema sem olhar a anotação.', 'Resolva um exercício parecido sem copiar.'],
    concurso: ['Revise uma regra do edital ou uma questão comentada.', 'Responda uma questão similar sem consultar.', 'Compare com o gabarito e anote por que errou.'],
    enem: ['Leia uma questão e descubra qual habilidade ela pede.', 'Resolva sem consultar o gabarito e justifique a escolha.', 'Aplique a mesma ideia a outra questão.'],
    trabalho: ['Escolha uma tarefa pequena e observe um exemplo sintético.', 'Reconstrua os passos sem copiar o exemplo.', 'Aplique os passos a outro caso sintético.'],
    programacao: ['Leia um exemplo pequeno e preveja sua saída.', 'Reescreva a solução sem copiar.', 'Rode um segundo caso e explique o resultado.'],
    outro: ['Escolha um recurso curto e extraia uma ideia.', 'Explique a ideia com suas palavras sem consultar.', 'Aplique a ideia em um exemplo novo.']
  });
  const LABELS = Object.freeze({ingles:'Inglês', faculdade:'Faculdade', escola:'Escola', concurso:'Concurso', enem:'Enem', trabalho:'Trabalho', programacao:'Programação', outro:'Outro'});
  const LIMIT = 180;
  const DAY = 86400000;
  const MAX_DATE = Date.UTC(9999, 11, 31, 23, 59, 59);
  const MIN_DATE = Date.UTC(1970, 0, 1);

  function assertDate(value) {
    if (!Number.isSafeInteger(value) || value < MIN_DATE || value > MAX_DATE) {
      throw new Error('A data é inválida.');
    }
    return value;
  }

  function createPlan(input, now = Date.now()) {
    assertDate(now);
    if (!input || typeof input !== 'object' || Array.isArray(input) || typeof input.goal !== 'string') {
      throw new Error('Informe seu objetivo de estudo.');
    }
    const goal = input.goal.trim().normalize('NFC');
    if (!goal || [...goal].length > LIMIT || input.goal.length > LIMIT * 2 ||
        /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069\ud800-\udfff]/u.test(input.goal)) {
      throw new Error('Escreva um objetivo de até 180 caracteres, em uma linha.');
    }
    const {category, minutes} = input;
    if (typeof category !== 'string' || !Object.prototype.hasOwnProperty.call(TOPICS, category)) {
      throw new Error('Selecione uma categoria de estudo.');
    }
    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 120) {
      throw new Error('Escolha um tempo de 5 a 120 minutos.');
    }
    const reminderAt = input.reminderAt ?? null;
    if (reminderAt !== null &&
        (assertDate(reminderAt) <= now || reminderAt > now + 366 * DAY || reminderAt + minutes * 60000 > MAX_DATE)) {
      throw new Error('Escolha uma data futura para os próximos 12 meses.');
    }
    const first = Math.floor(minutes * 0.4);
    const second = Math.floor(minutes * 0.4);
    const remainder = minutes - first - second;
    const checklist = TOPICS[category].map((text, i) => {
      const time = [first, second, remainder][i];
      return `${time} min: ${text}${i === 0 ? ' Use este objetivo para limitar o recorte: ' + goal : ''}`;
    });
    return {goal, category, minutes, createdAt: now, reminderAt, checklist};
  }

  function normalized(plan) {
    if (!plan || typeof plan !== 'object') throw new Error('Crie um bloco de estudo antes de exportar.');
    return createPlan(plan, assertDate(plan.createdAt));
  }

  function isDue(plan, now = Date.now()) {
    try {
      const {reminderAt} = normalized(plan);
      return reminderAt !== null && reminderAt <= assertDate(now);
    } catch (_) { return false; }
  }

  function markdownText(s) {
    return s.replace(/[!-/:-@\[-`{-~]/g, '\\$&');
  }

  function toMarkdown(plan) {
    const {goal, category, minutes, checklist, reminderAt} = normalized(plan);
    return [
      '# Primeiro bloco de estudo', '',
      `**Objetivo:** ${markdownText(goal)}`,
      `**Categoria:** ${LABELS[category]}`,
      `**Duração:** ${minutes} min`,
      ...(reminderAt === null ? [] : [`**Horário (UTC):** ${new Date(reminderAt).toISOString()}`]),
      '', '## Checklist', '', ...checklist.map(step => '- [ ] ' + markdownText(step)), ''
    ].join('\n');
  }

  function utc(ms) {
    return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  function icalText(text) {
    return text.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/([;,])/g, '\\$1');
  }

  function fold(line) {
    let out = '', bytes = 0;
    for (const ch of line) {
      const point = ch.codePointAt(0);
      const length = point < 128 ? 1 : point < 2048 ? 2 : point < 65536 ? 3 : 4;
      if (bytes + length > 75) { out += '\r\n '; bytes = 1; }
      out += ch;
      bytes += length;
    }
    return out;
  }

  function uid(plan) {
    let h = 0x811c9dc5;
    for (const c of plan.goal + '|' + plan.category + '|' + plan.minutes + '|' + plan.reminderAt) {
      h = Math.imul(h ^ c.codePointAt(0), 0x01000193);
    }
    return `study-${plan.createdAt}-${(h >>> 0).toString(16)}@vozilha.local`;
  }

  function toICalendar(input) {
    const plan = normalized(input);
    if (plan.reminderAt === null) throw new Error('Escolha um dia e horário para exportar ao calendário.');
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vozilha//Bloco de estudo//PT-BR',
      'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + uid(plan),
      'DTSTAMP:' + utc(plan.createdAt), 'DTSTART:' + utc(plan.reminderAt),
      'DTEND:' + utc(plan.reminderAt + plan.minutes * 60000),
      'SUMMARY:' + icalText('Estudo: ' + plan.goal),
      'DESCRIPTION:' + icalText(plan.checklist.join('\n')),
      'BEGIN:VALARM', 'TRIGGER:-PT5M', 'ACTION:DISPLAY',
      'DESCRIPTION:Bloco de estudo Vozilha', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].map(fold).join('\r\n') + '\r\n';
  }

  return Object.freeze({createPlan, isDue, toMarkdown, toICalendar});
}));
