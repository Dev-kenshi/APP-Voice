/* Vozilha local study handoffs: no network, account access, or persistence. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root) root.VozilhaStudyHandoff = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function invalid(error) {
    return { ok: false, error };
  }

  function isCalendarDate(value) {
    if (value.length !== 10 || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
  }

  // Return plain text only. Render with textContent, never as markup.
  function createStudyDraft(input) {
    if (!input || typeof input !== 'object') return invalid('input');
    const { subject = '', body = '', deadline = '' } = input;
    if (typeof subject !== 'string' || subject.length > 180) return invalid('subject');
    if (typeof body !== 'string' || body.length > 2000) return invalid('body');
    if (typeof deadline !== 'string' || (deadline && !isCalendarDate(deadline))) return invalid('deadline');

    const label = subject.replace(/\s+/g, ' ').trim();
    const excerpt = body.replace(/\r\n?/g, '\n').trim();
    if (!label && !excerpt) return invalid('empty');

    const checklist = [
      'Identificar o que precisa ser entregue.',
      'Explicar a tarefa com minhas palavras, sem consultar o trecho.',
      deadline ? 'Conferir a data escolhida com a fonte original.' : 'Confirmar o prazo com a fonte original, se houver.',
      'Registrar a próxima ação e o que ainda falta esclarecer.',
    ];
    return { ok: true, draft: { subject: label || 'Treino a partir de um trecho', excerpt, deadline: deadline || null, checklist } };
  }

  function validateSpotifyLink(value) {
    if (typeof value !== 'string' || value.length > 1024) return invalid('link');
    const link = value.trim();
    // Require canonical authority and path before URL normalization can hide traversal.
    const match = /^https:\/\/open\.spotify\.com\/(track|album|playlist|episode|show)\/([a-zA-Z0-9]{22})\/?(?:[?#][^\s\\]*)?$/.exec(link);
    if (!match) return invalid('link');
    const [, kind, id] = match;
    return { ok: true, url: 'https://open.spotify.com/' + kind + '/' + id, kind };
  }

  return Object.freeze({ createStudyDraft, validateSpotifyLink });
}));
