// Start scripts/korah-voice/serve.py, then run voice.cjs <course> [slug] [--force] [--part=beat-id].
const fs = require('fs'), path = require('path');
const { segmentsOf, parseSay, spreadTiming } = require('../../korah-bot/ap/js/lesson-format.js');
const { compileCourse, textHash } = require('./compile.cjs');

const { choiceSpeech } = require('../../korah-bot/ap/js/lesson-speech.js');
const DATA = path.join(__dirname, '../../korah-bot/ap/data');
const { renderSpeech, VOICE, VERSION } = require('../../korah-bot/api/_lib/tutor-voice.js');
const KBPS = Number(process.env.MP3_KBPS) || 64;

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

async function voiceLesson(course, slug, part, force) {
  const dir = path.join(DATA, course, 'lessons'), file = path.join(dir, slug + '.json');
  const lesson = JSON.parse(fs.readFileSync(file, 'utf8'));
  const audioDir = path.join(dir, 'audio', slug);
  fs.mkdirSync(audioDir, { recursive: true });
  let made = 0;
  const clips = segmentsOf(lesson).map(seg => ({
    key: seg.key, target: seg.part === 'main' ? seg.beat : seg.beat.reveal,
    spoken: parseSay(seg.say).spoken,
  }));
  for (const beat of lesson.beats) {
    if (beat.answer?.mode !== 'choice') continue;
    beat.answer.options.forEach((option, k) => {
      if (k !== beat.answer.answerIndex) clips.push({
        key: beat.id + '-hint-' + k, target: option, spoken: choiceSpeech(option),
      });
    });
  }
  if (part && !clips.some(c => c.key === part)) throw new Error('Unknown part ' + part);
  for (const seg of clips) {
    if (part && part !== seg.key) continue;
    const { target, spoken } = seg, words = spoken.split(' '), hash = textHash(spoken);
    const name = seg.key.replace(':', '-') + '.mp3', rel = `audio/${slug}/${name}`;

    if (!force && target.audio?.voice === VOICE && target.audio.version === VERSION && target.audio.url === rel && target.audio.textHash === hash && fs.existsSync(path.join(audioDir, name))) continue;
    process.stdout.write(`  ${slug} ${seg.key} (${words.length} words)... `);
    const wav = await renderSpeech(spoken, true);
    const rate = 24000, pcm = new Int16Array(wav.buffer, wav.byteOffset + 44, (wav.length - 44) / 2);
    const durationMs = (pcm.length / rate) * 1000, { leadMs, tailMs } = silence(pcm, rate);
    fs.writeFileSync(path.join(audioDir, name), await toMp3(pcm, rate));
    target.audio = { url: rel, ...spreadTiming(words, durationMs, leadMs, tailMs), textHash: hash, voice: VOICE, version: VERSION };
    fs.writeFileSync(file, JSON.stringify(lesson, null, 1) + '\n');
    made++;
    console.log(`${(durationMs / 1000).toFixed(1)}s`);
  }
  return made;
}

async function main() {
  const args = process.argv.slice(2), force = args.includes('--force');
  const [course, slug] = args.filter(a => !a.startsWith('--'));
  const part = args.find(a => a.startsWith('--part='))?.slice(7);
  if (!course) throw new Error('usage: node scripts/ap-lesson-build/voice.cjs <course> [slug] [--force]');
  const { problems } = compileCourse(course);
  if (problems.length) throw new Error(problems.join('\n'));
  const index = JSON.parse(fs.readFileSync(path.join(DATA, course, 'lessons', 'index.json'), 'utf8'));
  if (slug && !index.lessons.some(l => l.slug === slug)) throw new Error('Unknown lesson');
  const slugs = slug ? [slug] : index.lessons.map(l => l.slug);
  let made = 0;
  for (const s of slugs) made += await voiceLesson(course, s, part, force);
  compileCourse(course); // refreshes index.json (minutes, voiced) from the voiced files
  console.log(`${course}: voiced ${made} part(s)`);
}

main().catch(e => { console.error(e.message); process.exit(1); });
