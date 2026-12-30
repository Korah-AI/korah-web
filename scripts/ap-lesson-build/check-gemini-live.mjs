// Explicit integration test only. One real question and its spoken reply.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import handler from '../../korah-bot/api/ap/lesson.js';
process.chdir(fileURLToPath(new URL('../../korah-bot/', import.meta.url)));
if (fs.existsSync('.env.local')) process.loadEnvFile('.env.local');
if (!process.env.KORAH_GEMINI_VOICE_ID || !process.env.GEMINI_API_KEY) throw Error('Missing Gemini configuration');
const question = process.argv[2];
if (!question) throw Error('Supply a test question. This uses Gemini tokens.');
const body = { action: 'ask', course: 'ap-biology', slug: '1-1-water-and-hydrogen-bonding',
  beatIndex: 7, question, audio: true };
const grade = process.argv.includes('--grade');
if (grade) Object.assign(body, { action: 'grade_check', beatId: 'check-humid', answer: question });
const realFetch = globalThis.fetch;
globalThis.fetch = async (...args) => {
  const r = await realFetch(...args);
  if (!r.ok) {
    const error = (await r.clone().json().catch(() => ({}))).error;
    console.error(r.status, error?.status, error?.message?.replaceAll(process.env.GEMINI_API_KEY, '[redacted]').slice(0,300));
  }
  return r;
};
let text = '', audio;
await handler({ method: 'POST', headers: {}, body }, {
  setHeader() {}, end() {}, status(code) { if (code !== 200) throw Error('HTTP ' + code); return this; },
  json(result) { text = [result.feedback, result.hint].filter(Boolean).join(' '); audio = result.audio; },
  write(event) {
    const m = JSON.parse(event.slice(6));
    if (m.mode === 'message') text += m.text;
    if (m.mode === 'done') audio = m.audio;
    if (m.mode === 'error') console.error(m.message);
  },
});
console.log(text);
if (!audio) throw Error('Expected a spoken reply');
const dest = grade ? 'Korah-Gemini-grade.wav' : 'Korah-Gemini-reply.wav';
fs.writeFileSync('../ap-media/voice-auditions/' + dest, Buffer.from(audio, 'base64'));
console.log('Saved', dest);
