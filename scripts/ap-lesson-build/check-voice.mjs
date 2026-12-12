import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseSay, LESSON_COURSES } from '../../korah-bot/ap/js/lesson-format.js';

let active;
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) { this.text = text; }
};
globalThis.speechSynthesis = {
  getVoices: () => [{ name: 'Test', lang: 'en-US' }],
  speak(u) { active = u; },
  cancel() { active = null; },
};
const { createNarrator, spokenReply } = await import('../../korah-bot/ap/js/lesson-voice.js');
const narrator = createNarrator();
let parts = 0;
for (const course of LESSON_COURSES) {
  const dir = new URL('../../korah-bot/ap/data/' + course + '/lessons/', import.meta.url);
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json')) {
    const lesson = JSON.parse(fs.readFileSync(new URL(file, dir)));
    for (const part of lesson.beats.flatMap(b => b.reveal ? [b, b.reveal] : [b])) {
      const { words } = parseSay(part.say);
      assert.equal(words.length, part.audio.wordStartsMs.length);
      let done = false;
      const chunks = [];
      narrator.speak(words, 1, () => { done = true; }, assert.fail);
      while (!done && chunks.length < words.length) {
        chunks.push(active.text);
        active.onend();
      }
      assert.ok(done);
      assert.equal(chunks.join(' '), words.join(' '));
      parts++;
    }
  }
}
assert.ok(parts);
narrator.speak(['old'], 1, assert.fail, assert.fail);
const old = active;
const reply = spokenReply('**Try** $x^2 + 1$').split(/\s+/);
narrator.speak(reply, 1.5, assert.fail, () => { active = 'fallback'; });
old.onend();
old.onerror();
assert.equal(active.text, 'Try x squared plus 1');
assert.equal(active.voice, old.voice);
active.onerror();
assert.equal(active, 'fallback');
console.log(parts, 'lesson parts, generated reply, cancellation and error handling passed');
