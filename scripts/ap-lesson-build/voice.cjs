// Gemini by default. --local selects the legacy worker. --force replaces saved recordings.
const fs = require('fs'), path = require('path');
const { segmentsOf, parseSay } = require('../../korah-bot/ap/js/lesson-format.js');
const { compileCourse, textHash } = require('./compile.cjs');

const { choiceSpeech } = require('../../korah-bot/ap/js/lesson-speech.js');
const { alignSpeech } = require('./align-speech.cjs');
const DATA = path.join(__dirname, '../../korah-bot/ap/data');
const { VOICE } = require('../../korah-bot/api/_lib/tutor-voice.js');
const KBPS = Number(process.env.MP3_KBPS) || 64;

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

function atomicWrite(file, data) {
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

async function voiceLesson(course, slug, part, force, {version,render,cached}, cacheOnly=process.argv.includes('--cached')) {
  const dir = path.join(DATA, course, 'lessons'), file = path.join(dir, slug + '.json');
  const lesson = JSON.parse(fs.readFileSync(file, 'utf8'));
  const audioDir = path.join(dir, 'audio', slug);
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
    if (cacheOnly && !cached?.(seg.spoken)) continue;
    const { target, spoken } = seg, words = spoken.split(' '), hash = textHash(spoken);
    const name = seg.key.replace(':', '-') + '.mp3', rel = `audio/${slug}/${name}`;

    const current=target.audio?.voice===VOICE && target.audio.url===rel &&
      target.audio.textHash===hash && fs.existsSync(path.join(audioDir,name));
    if (current && (!force || (cacheOnly && target.audio.version===version))) continue;
    process.stdout.write(`  ${slug} ${seg.key} (${words.length} words)... `);
    const wav = await render(spoken);
    const rate = 24000, pcm = new Int16Array(wav.buffer, wav.byteOffset + 44, (wav.length - 44) / 2);
    const timing = alignSpeech(words, pcm, rate);
    fs.mkdirSync(audioDir, { recursive: true });
    atomicWrite(path.join(audioDir, name), await toMp3(pcm, rate));
    target.audio = { url: rel, ...timing, textHash: hash, voice: VOICE, version };
    atomicWrite(file, JSON.stringify(lesson, null, 1) + '\n');
    made++;
    console.log(`${(timing.durationMs / 1000).toFixed(1)}s`);
  }
  return made;
}

async function main() {
  const args = process.argv.slice(2), force = args.includes('--force');
  const [course, slug] = args.filter(a => !a.startsWith('--'));
  const part = args.find(a => a.startsWith('--part='))?.slice(7);
  if (!course) throw new Error('usage: node scripts/ap-lesson-build/voice.cjs <course> [slug] [--force]');
  const {scriptVoice}=await import('../korah-voice/scripted.mjs');
  const voice = await scriptVoice(args.includes('--local'));
  const { problems } = compileCourse(course);
  if (problems.length) throw new Error(problems.join('\n'));
  const index = JSON.parse(fs.readFileSync(path.join(DATA, course, 'lessons', 'index.json'), 'utf8'));
  if (slug && !index.lessons.some(l => l.slug === slug)) throw new Error('Unknown lesson');
  const slugs = slug ? [slug] : args.includes('--batch') ? require('./recording-batch.json') : index.lessons.map(l => l.slug);
  let made = 0;
  for (const s of slugs) made += await voiceLesson(course, s, part, force, voice);
  compileCourse(course); // refreshes index.json (minutes, voiced) from the voiced files
  console.log(`${course}: voiced ${made} part(s)`);
}

module.exports = {voiceLesson, toMp3, atomicWrite};
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
