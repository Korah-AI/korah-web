(function () {
  'use strict';

  const cache = new Map();
  const inFlight = new Map();

  async function requestTranslation(parts) {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parts,
        target: 'es'
      })
    });
    if (!response.ok) throw new Error(`Question translation failed with HTTP ${response.status}`);
    const translated = await response.json();
    if (!translated || typeof translated !== 'object' || Array.isArray(translated)) {
      throw new Error('Question translation returned an invalid object');
    }
    return translated;
  }

  async function translate(questionId, parts) {
    if (window.KorahLocale?.locale !== 'es') return null;
    const key = `${questionId}:${JSON.stringify(parts)}`;
    if (cache.has(key)) return cache.get(key);
    if (inFlight.has(key)) return inFlight.get(key);

    const pending = requestTranslation(parts)
      .then((result) => {
        if (!result || typeof result !== 'object') throw new Error('Question translation returned an invalid object');
        cache.set(key, result);
        return result;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
    return pending;
  }

  window.KorahQuestionTranslation = Object.freeze({ translate });
})();
