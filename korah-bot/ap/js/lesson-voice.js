const synth = globalThis.speechSynthesis;
export const canSpeak = Boolean(synth && globalThis.SpeechSynthesisUtterance);

// Generated responses use Markdown and TeX instead of the lesson's spoken script.
export function spokenReply(text) {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}/g, ' $1 over $2 ')
    .replace(/\\sqrt\{([^{}]+)\}/g, ' square root of $1 ')
    .replace(/\\(?:to|rightarrow)\b|→/g, ' approaches ')
    .replace(/\\(?:times|cdot)\b|×/g, ' times ')
    .replace(/\^\{?2\}?(?!\d)/g, ' squared ').replace(/\^/g, ' to the power of ')
    .replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/(?<=\w|\s)[−-](?=\d|\s)/g, ' minus ')
    .replace(/\\(?:left|right|text|mathrm|displaystyle)\b/g, '')
    .replace(/[\\$*_#{}~]/g, ' ').trim();
}

export function createNarrator() {
  let current, timer, voice;
  function cancel() {
    clearTimeout(timer);
    if (!current) return;
    current = null;
    synth.cancel();
  }

  // Short utterances avoid browser length limits. Ignore late events after
  // navigation or replay, including cancellation errors from the old utterance.
  function speak(words, rate, done, failed, position = () => {}, index = 0) {
    cancel();
    if (!canSpeak) return failed();
    function next() {
      if (index >= words.length) return done();
      const start = index;
      do { index++; }
      while (index < words.length && index - start < 24 && !/[.!?]$/.test(words[index - 1]));
      const chunk = words.slice(start, index).join(' ');
      const u = current = new SpeechSynthesisUtterance(chunk);
      const voices = synth.getVoices().filter(v => /^en[-_]/i.test(v.lang));
      voice ||= voices.find(v => /natural|samantha|aria|google us english/i.test(v.name))
        || voices.find(v => v.lang === 'en-US') || voices[0];
      if (voice) u.voice = voice;
      u.lang = voice?.lang || 'en-US';
      u.rate = rate * 0.96;
      u.onstart = () => { if (current === u) position(start); };
      u.onboundary = e => {
        if (current === u && e.name === 'word')
          position(start + chunk.slice(0, e.charIndex).split(' ').length - 1);
      };
      u.onend = () => {
        if (current !== u) return;
        clearTimeout(timer);
        current = null;
        next();
      };
      const fail = () => {
        if (current !== u) return;
        cancel();
        failed();
      };
      timer = setTimeout(fail, 10000 + chunk.length * 180 / rate);
      u.onerror = fail;
      try { synth.speak(u); } catch { fail(); }
    }
    next();
  }
  return { cancel, speak };
}
