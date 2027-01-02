(function () {
  'use strict';

  const cache = new Map();
  const inFlight = new Map();

  async function requestTranslation(parts) {
    const response = await fetch('/api/r', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemini-2.5-flash',
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'Translate only natural language in the supplied JSON into Spanish. Keep every JSON key, array order, HTML tag, attribute, URL, identifier, answer key, and math expression unchanged. Do not solve, explain, shorten, or add content. Return only a JSON object with the same shape and string fields.'
          },
          { role: 'user', content: JSON.stringify(parts) }
        ]
      })
    });
    if (!response.ok) throw new Error(`Question translation failed with HTTP ${response.status}`);
    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('Question translation returned no text');
    return JSON.parse(content);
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
