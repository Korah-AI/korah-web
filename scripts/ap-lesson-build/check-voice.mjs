import assert from 'node:assert/strict';
import { approvedVersion } from '../korah-voice/scripted.mjs';
import fs from 'node:fs';
import { parseSay, LESSON_COURSES } from '../../korah-bot/ap/js/lesson-format.js';
import { createNarrator } from '../../korah-bot/ap/js/lesson-voice.js';
import { acknowledgement } from '../../korah-bot/ap/js/lesson-encouragement.js';
import handler from '../../korah-bot/api/ap/lesson.js';
import { choiceSpeech, spokenText } from '../../korah-bot/ap/js/lesson-speech.js';
import { alignSpeech } from './align-speech.cjs';
import { captionPages } from '../../korah-bot/ap/js/lesson-captions.js';
import { textHash } from './compile.cjs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../../korah-bot/', import.meta.url)));
let parts = 0, savedClips = 0;
let phraseCount = 0;
// A sentence boundary should line up with the voice returning after a pause.
const testPcm = new Int16Array(48000).fill(2000);
testPcm.fill(0, 19200, 28800);
assert.deepEqual(alignSpeech(['Wait.', 'Next.'], testPcm).wordStartsMs, [0,1200]);
assert.throws(()=>alignSpeech(['Hello'],new Int16Array(24000)),/Silent recording/);
const versions = new Set();
const batch=process.argv.includes('--batch') && JSON.parse(fs.readFileSync(new URL('./recording-batch.json',import.meta.url)));
const checkAll = !!batch || process.argv.includes('--all-recorded');
function verifyUnitClip(audio, text) {
  assert.ok(audio?.url && audio.version && !audio.estimated, 'Missing recording for ' + text.slice(0,50));
  assert.equal(audio.textHash, textHash(text));
  versions.add(audio.version);
}
function verifyClip(dir, audio) {
  if (!audio?.url) return;
  assert.ok(fs.statSync(dir + audio.url).size > 1000);
  assert.ok(audio.durationMs > 0);
  assert.ok(audio.wordStartsMs.every((ms,i,times) => ms >= 0 && ms < audio.durationMs && (!i || ms >= times[i-1])));
  savedClips++;
}
for (const course of LESSON_COURSES) {
  if (process.argv.includes('--biology-only') && course !== 'ap-biology') continue;
  const dir = 'ap/data/' + course + '/lessons/';
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json')) {
    const lesson = JSON.parse(fs.readFileSync(dir + file));
    if(batch && !batch.includes(lesson.slug))continue;
    const checkUnit = (checkAll || process.argv.includes('--unit-1') || process.argv.includes('--migration')) && course==='ap-biology' && lesson.unit===1;
    for (const beat of lesson.beats) {
      if (checkUnit && beat.answer?.mode==='choice') {
        for (const attempt of [1,2]) {
          const {key,text}=acknowledgement(course,lesson.slug,beat.id,attempt);
          assert.equal(key,attempt===1?beat.id:'retry');
          assert.ok(text && fs.statSync('ap/data/encouragement/'+key+'.mp3').size>1000);
        }
      }
      for (const option of beat.answer?.options || []) {
        verifyClip(dir, option.audio);
        if ((checkUnit || checkAll) && option.misconception) verifyUnitClip(option.audio,choiceSpeech(option));
      }
    }
    for (const part of lesson.beats.flatMap(b => b.reveal ? [b, b.reveal] : [b])) {
      const { words, tokens, spoken } = parseSay(part.say);
      if (checkUnit) {
        const pages=captionPages(tokens);
        let next=0;
        for(const {start,end} of pages) {
          assert.equal(start,next);
          assert.ok(end-start>=4 && end-start<=9);
          assert.ok(part.audio.wordStartsMs[tokens[start].from] < part.audio.durationMs);
          next=end;
        }
        assert.equal(next,tokens.length);
        phraseCount+=pages.length;
      }
      assert.equal(words.length, part.audio.wordStartsMs.length);
      assert.ok(spoken.length <= 1150);
      verifyClip(dir, part.audio);
      if (checkUnit || checkAll) verifyUnitClip(part.audio,spoken);
      parts++;
    }
  }
}
assert.ok(parts);
if(checkAll || process.argv.includes('--unit-1')) assert.equal(versions.size,1,'Expected one consistent voice');
if(checkAll) assert.equal([...versions][0],approvedVersion,'Expected the approved Korah Gemini voice');
if(process.argv.includes('--migration')) {
  assert.equal([...versions].filter(v=>v.startsWith('korah-web-')).length,1);
  assert.ok(versions.size<=2);
  console.log('Unit 1 voice profiles during migration:',versions.size);
}
if(phraseCount) console.log(phraseCount,'caption phrases of 4–9 words verified');
const course = 'ap-biology', slug = '1-1-water-and-hydrogen-bonding';
delete process.env.GEMINI_API_KEY;
process.env.KORAH_VOICE_URL = 'http://127.0.0.1:43171';
let wav, sent;
const audio = Buffer.alloc(48);
audio.write('RIFF');
audio.write('WAVEfmt ',8);
audio.writeUInt16LE(1,20);
audio.writeUInt16LE(1,22);
audio.writeUInt32LE(24000,24);
audio.writeUInt16LE(16,34);
audio.write('data',36);
audio.writeUInt32LE(4,40);
globalThis.fetch = async (url, opts) => {
  assert.equal(url.hostname,'127.0.0.1');
  sent = JSON.parse(opts.body);
  return new Response(audio);
};
const call = body => handler({ method: 'POST', headers: {}, body: { course, slug, action: 'speak', ...body } },
  { setHeader() {}, end(buf) { wav = buf; }, status: assert.fail });
await call({ text:'Hello' });
assert.deepEqual(sent, { text:'Hello', scripted:false });
assert.deepEqual(wav, audio);
const lesson = JSON.parse(fs.readFileSync('ap/data/' + course + '/lessons/' + slug + '.json'));
await call({ beatId: lesson.beats[0].id, part: 'main', text:'client override' });
assert.deepEqual(sent, { text:parseSay(lesson.beats[0].say).spoken, scripted:true });
const check = lesson.beats.find(b=>b.answer?.mode==='choice');
await call({ beatId:check.id, option:check.answer.options.findIndex(o=>o.misconception) });
assert.equal(sent.scripted,true);
assert.ok(sent.text.endsWith('Try another option.'));
assert.equal(spokenText('**Try** $x^2 + 1$'), 'Try x squared plus 1');
let active, calls = 0;
globalThis.Audio = class {
  constructor() { active = this; this.duration = 10; }
  pause() {}
  async play() {}
};
globalThis.fetch = async (_, opts) => {
  calls++;
  if (calls === 1) return Response.json({ job: 'a'.repeat(48) }, { status: 202 });
  assert.equal(JSON.parse(opts.body).job,'a'.repeat(48));
  return new Response(wav);
};
const narrator = createNarrator(course, slug);
await narrator.speak('New Gemini answer', 1, assert.fail, assert.fail, 0.4);
active.onloadedmetadata();
assert.equal(narrator.progress(), 0.4);
const old = active;
let done = false;
await narrator.speak('New Gemini answer', 1, () => { done = true; }, assert.fail);
old.onended();
assert.equal(calls, 2);
active.onended();
assert.ok(done);
globalThis.fetch = async () => Response.error();
let failed = false;
await narrator.speak('Another answer', 1, assert.fail, () => { failed = true; });
assert.ok(failed);
console.log(savedClips, 'saved clips,', parts, 'parts, TTS request, WAV, resume, cache, cancellation and fallback passed');
