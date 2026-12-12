// Keep a few recent clips in memory for pause, replay and speed changes.
export function createNarrator(course, slug) {
  const cache = new Map();
  let current;

  function cancel() {
    const old = current;
    current = null;
    if (!old) return;
    old.controller.abort();
    old.audio.pause();
    if (old.url) URL.revokeObjectURL(old.url);
  }

  async function speak(text, rate, done, failed, offset = 0) {
    cancel();
    // Split long follow-up answers at sentence boundaries.
    const chunks = text.match(/[\s\S]{1,1150}(?:[.!?](?=\s|$)|$)|[\s\S]{1,1150}(?:\s|$)|[\s\S]{1,1150}/g);
    const job = current = { controller: new AbortController(), audio: new Audio(), offset };
    const { audio, controller } = job;
    audio.playbackRate = rate;
    function fail() {
      if (current !== job) return;
      cancel();
      failed();
    }
    try {
      const chunk = chunks.shift();
      let blob = cache.get(chunk);
      if (!blob) {
        const response = await fetch('/api/ap/lesson', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'speak', course, slug, text: chunk }),
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]),
        });
        if (!response.ok) return fail();
        blob = await response.blob();
        if (current !== job) return;
        if (cache.size >= 8) cache.delete(cache.keys().next().value);
        cache.set(chunk, blob);
      }
      audio.onerror = fail;
      audio.onloadedmetadata = () => {
        if (current !== job) return;
        audio.currentTime = offset * audio.duration;
        audio.play().catch(fail);
      };
      audio.onended = () => {
        if (current !== job) return;
        cancel();
        if (chunks.length) speak(chunks.join(''), audio.playbackRate, done, failed);
        else done();
      };
      audio.src = job.url = URL.createObjectURL(blob);
    } catch { fail(); }
  }
  return {
    cancel, speak,
    setRate(rate) { if (current) current.audio.playbackRate = rate; },
    progress() {
      const a = current?.audio;
      return a?.duration ? a.currentTime / a.duration : current?.offset || 0;
    },
    loading() { return current && !current.audio.readyState; },
  };
}
