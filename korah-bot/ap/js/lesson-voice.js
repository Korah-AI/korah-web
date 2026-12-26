import { spokenText } from './lesson-speech.js';

// Main narration and reveals can arrive independently during a course render.
export function narrationMode(beats) {
  const parts = beats.flatMap(b => b.reveal ? [b, b.reveal] : [b]);
  const count = parts.filter(p => p.audio?.url).length;
  return !count ? 'Captions' : count === parts.length ? 'Tutor narration' : 'Partial narration';
}

export function recordingUrl(base, clip) {
  if (!clip?.url) return null;
  // Replacing Gemini with Guided Soft changes the voice even for identical text.
  return base + clip.url + '?v=' + encodeURIComponent(clip.version + '-' + clip.textHash);
}

// A tab opened during a replacement may have older word timings. Keep the
// drawing clock proportional and let the media end before advancing.
export function recordingTime(audio, durationMs) {
  if (audio.ended) return durationMs;
  const seconds = Number.isFinite(audio.duration) && audio.duration > 0
    ? audio.duration : durationMs / 1000;
  return Math.min(durationMs - 1, audio.currentTime / seconds * durationMs);
}

// Generated feedback stays in this tab. Scripted requests send only the
// segment identifier so that the server can reuse the canonical recording.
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

  async function fetchClip(payload, signal) {
    const key = JSON.stringify(payload);
    if (cache.has(key)) return cache.get(key);
    let request = payload;
    for (let retry = 0; retry < 225; retry++) {
      const response = await fetch('/api/ap/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'speak', course, slug, ...request }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
      });
      if (!response.ok) throw new Error('Audio unavailable');
      if (response.status === 202) {
        request = { job: (await response.json()).job };
        if (!request.job) throw new Error('Invalid speech ticket');
        continue;
      }
      const blob = await response.blob();
      if (cache.size >= 12) cache.delete(cache.keys().next().value);
      cache.set(key, blob);
      return blob;
    }
    throw new Error('Speech timed out');
  }

  async function speak(text, rate, done, failed, offset = 0, segment = null, savedUrl = null) {
    cancel();
    const chunks = segment ? [segment] : (spokenText(text)
      .match(/[\s\S]{1,195}(?:[.!?](?=\s|$)|$)|[\s\S]{1,195}(?:\s|$)|[\s\S]{1,195}/g) || [])
      .map(chunk => ({ text: chunk.trim() })).filter(c => c.text);
    if (!chunks.length) return done();
    const job = current = { controller: new AbortController(), audio: new Audio(), offset };
    const { audio, controller } = job;
    audio.playbackRate = rate;
    function fail() {
      if (current !== job) return;
      cancel();
      failed();
    }
    const prepare = chunk => fetchClip(chunk, controller.signal).catch(() => null);
    let pending = savedUrl ? null : prepare(chunks[0]);
    async function next(index) {
      const blob = pending ? await pending : null;
      if (current !== job) return;
      if (!blob && !savedUrl) return fail();
      if (job.url) URL.revokeObjectURL(job.url);
      audio.onerror = fail;
      audio.onloadedmetadata = () => {
        if (current !== job) return;
        audio.currentTime = index ? 0 : offset * audio.duration;
        audio.play().catch(fail);
        if (index + 1 < chunks.length) pending = prepare(chunks[index + 1]);
      };
      audio.onended = () => {
        if (current !== job) return;
        if (index + 1 < chunks.length) return next(index + 1).catch(fail);
        cancel();
        done();
      };
      audio.src = savedUrl || (job.url = URL.createObjectURL(blob));
    }
    await next(0).catch(fail);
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
