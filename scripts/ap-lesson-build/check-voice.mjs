import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseSay, LESSON_COURSES } from '../../korah-bot/ap/js/lesson-format.js';
import { createNarrator } from '../../korah-bot/ap/js/lesson-voice.js';
import handler from '../../korah-bot/api/ap/lesson.js';
import { VOICE } from '../../korah-bot/api/_lib/tutor-voice.js';

process.chdir(new URL('../../korah-bot/', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'));
let parts = 0;
for (const course of LESSON_COURSES) {
  const dir = 'ap/data/' + course + '/lessons/';
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json')) {
    const lesson = JSON.parse(fs.readFileSync(dir + file));
    for (const part of lesson.beats.flatMap(b => b.reveal ? [b, b.reveal] : [b])) {
      const { words, spoken } = parseSay(part.say);
      assert.equal(words.length, part.audio.wordStartsMs.length);
      assert.ok(spoken.length <= 1150);
      parts++;
    }
  }
}
assert.ok(parts);
const course = 'ap-biology', slug = '1-1-water-and-hydrogen-bonding';
process.env.GEMINI_API_KEY = 'mock';
let wav;
globalThis.fetch = async (_, opts) => {
  const body = JSON.parse(opts.body);
  assert.equal(body.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, VOICE);
  assert.match(body.contents[0].parts[0].text, /soft-spoken/);
  const inlineData = { data: 'AAAAAA==', mimeType: 'audio/L16;rate=24000' };
  return Response.json({ candidates: [{ content: { parts: [{ inlineData }] } }] });
};
await handler({ method: 'POST', headers: {}, body: { course, slug, action: 'speak', text: 'Hello' } },
  { setHeader() {}, end(buf) { wav = buf; }, status: assert.fail });
assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
assert.equal(wav.readUInt32LE(24), 24000);
assert.equal(wav.length, 48);
let active, calls = 0;
globalThis.Audio = class {
  constructor() { active = this; this.duration = 10; }
  pause() {}
  async play() {}
};
globalThis.fetch = async () => { calls++; return new Response(wav); };
const narrator = createNarrator(course, slug);
await narrator.speak('New Gemini answer', 1, assert.fail, assert.fail, 0.4);
active.onloadedmetadata();
assert.equal(narrator.progress(), 0.4);
const old = active;
let done = false;
await narrator.speak('New Gemini answer', 1, () => { done = true; }, assert.fail);
old.onended();
assert.equal(calls, 1);
active.onended();
assert.ok(done);
globalThis.fetch = async () => Response.error();
let failed = false;
await narrator.speak('Another answer', 1, assert.fail, () => { failed = true; });
assert.ok(failed);
console.log(parts, 'parts, TTS request, WAV, resume, cache, cancellation and fallback passed');
