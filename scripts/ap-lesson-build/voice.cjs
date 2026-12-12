// Voices compiled lessons with Gemini TTS and stores MP3 narration next to them:
//   GEMINI_API_KEY=... node scripts/ap-lesson-build/voice.cjs <course> [slug] [--force]
//
// For every beat (and every check's reveal) it sends the spoken words to Gemini
// TTS, gets 24 kHz 16-bit mono PCM back, encodes it to MP3, and writes
//   korah-bot/ap/data/<course>/lessons/audio/<slug>/<part>.mp3
// The lesson JSON gets the clip's real duration and per-word start times. Gemini
// does not return word timestamps, so the words are spread across the speech
// between the measured leading and trailing silence (spreadTiming).
//
// Parts whose text has not changed since they were voiced are skipped, so the
// script can be re-run after editing a lesson. Run compile.cjs first.
//
// Env: GEMINI_API_KEY (required), GEMINI_TTS_MODEL (default gemini-2.5-flash-preview-tts),
// GEMINI_TTS_VOICE (default Kore), MP3_KBPS (default 64).
const fs = require('fs'), path = require('path');
const { segmentsOf, parseSay, spreadTiming } = require('../../korah-bot/ap/js/lesson-format.js');
const { compileCourse, textHash } = require('./compile.cjs');

const DATA = path.join(__dirname, '../../korah-bot/ap/data');
const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const VOICE = process.env.GEMINI_TTS_VOICE || 'Kore';
const KBPS = Number(process.env.MP3_KBPS) || 64;
// The Korah narrator, written as director's notes. Gemini TTS follows a
// plain-language brief like this on top of the base voice (GEMINI_TTS_VOICE).
// Change it here and re-run with --force to re-voice lessons already recorded.
const STYLE = `You are the voice of Korah, an AP tutor. Perform the transcript below; never read these notes aloud.

Who: a calm, sharp tutor in their late twenties who loves this subject and has explained it a hundred times without getting bored of it. Sitting beside one student at a whiteboard, not presenting to a room.

Tone: warm and quietly confident. Encouraging without cheerleading. No radio-announcer polish, no sing-song, no exaggerated excitement.

Pace: unhurried, a little slower than conversation. Leave a short beat after each sentence, as if drawing on the board while talking. Slow down slightly on definitions, numbers and the key word of a rule.

Emphasis: stress the one word that carries the idea ("the template strand", "not the DNA"). When correcting a common mistake, sound understanding, never scolding.

Maths and science: say symbols the way a teacher says them out loud ("f prime of three", "five prime cap", "delta G"). Read sequences of letters or bases evenly, one at a time.

Questions: when the transcript asks the student something, let it sound like a real question and pause briefly at the end.

TRANSCRIPT:`;

async function tts(text, key) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${STYLE}\n${text}` }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
        },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const part = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
      if (!part) throw new Error('Gemini returned no audio: ' + JSON.stringify(data).slice(0, 300));
      const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType)?.[1]) || 24000;
      const buf = Buffer.from(part.inlineData.data, 'base64');
      return { pcm: new Int16Array(buf.buffer, buf.byteOffset, buf.length >> 1), rate };
    }
    const body = await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < 6) {
      const wait = Math.min(60000, 2000 * 2 ** attempt);
      console.log(`    ${res.status}, retrying in ${wait / 1000}s`);
      await new Promise(r => setTimeout(r, wait));
      continue;
    }
    throw new Error(`Gemini TTS ${res.status}: ${body.slice(0, 300)}`);
  }
}

// Leading and trailing silence in ms, so word timings cover only the speech.
function silence(pcm, rate) {
  const threshold = 900, win = Math.round(rate / 100);
  const loud = i => { let m = 0; for (let k = i; k < Math.min(pcm.length, i + win); k++) m = Math.max(m, Math.abs(pcm[k])); return m > threshold; };
  let a = 0; while (a < pcm.length && !loud(a)) a += win;
  let b = pcm.length - win; while (b > a && !loud(b)) b -= win;
  return { leadMs: (a / rate) * 1000, tailMs: ((pcm.length - b - win) / rate) * 1000 };
}

async function toMp3(pcm, rate) {
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const enc = new Mp3Encoder(1, rate, KBPS), chunks = [];
  for (let i = 0; i < pcm.length; i += 1152) {
    const out = enc.encodeBuffer(pcm.subarray(i, i + 1152));
    if (out.length) chunks.push(Buffer.from(out));
  }
  const end = enc.flush();
  if (end.length) chunks.push(Buffer.from(end));
  return Buffer.concat(chunks);
}

async function voiceLesson(course, slug, key, force) {
  const dir = path.join(DATA, course, 'lessons'), file = path.join(dir, slug + '.json');
  const lesson = JSON.parse(fs.readFileSync(file, 'utf8'));
  const audioDir = path.join(dir, 'audio', slug);
  fs.mkdirSync(audioDir, { recursive: true });
  let made = 0;
  for (const seg of segmentsOf(lesson)) {
    const { words } = parseSay(seg.say), spoken = words.join(' '), hash = textHash(spoken);
    const name = seg.key.replace(':', '-') + '.mp3', rel = `audio/${slug}/${name}`;
    const target = seg.part === 'main' ? seg.beat : seg.beat.reveal;
    if (!force && target.audio?.url === rel && target.audio.textHash === hash && fs.existsSync(path.join(audioDir, name))) continue;
    process.stdout.write(`  ${slug} ${seg.key} (${words.length} words)... `);
    const { pcm, rate } = await tts(spoken, key);
    const durationMs = (pcm.length / rate) * 1000, { leadMs, tailMs } = silence(pcm, rate);
    fs.writeFileSync(path.join(audioDir, name), await toMp3(pcm, rate));
    target.audio = { url: rel, ...spreadTiming(words, durationMs, leadMs, tailMs), textHash: hash, voice: VOICE };
    fs.writeFileSync(file, JSON.stringify(lesson, null, 1) + '\n');
    made++;
    console.log(`${(durationMs / 1000).toFixed(1)}s`);
  }
  return made;
}

async function main() {
  const args = process.argv.slice(2), force = args.includes('--force');
  const [course, slug] = args.filter(a => !a.startsWith('--'));
  const key = process.env.GEMINI_API_KEY;
  if (!course) throw new Error('usage: node scripts/ap-lesson-build/voice.cjs <course> [slug] [--force]');
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  const index = JSON.parse(fs.readFileSync(path.join(DATA, course, 'lessons', 'index.json'), 'utf8'));
  const slugs = slug ? [slug] : index.lessons.map(l => l.slug);
  let made = 0;
  for (const s of slugs) made += await voiceLesson(course, s, key, force);
  compileCourse(course); // refreshes index.json (minutes, voiced) from the voiced files
  console.log(`${course}: voiced ${made} part(s)`);
}

main().catch(e => { console.error(e.message); process.exit(1); });
