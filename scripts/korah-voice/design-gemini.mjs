// Explicit one-time provisioning. Neither the site nor the MP3 builder runs this.
import { existsSync, appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { designVoice, profile, validateAudio } from '../../korah-bot/api/_lib/korah-gemini.js';

const env = fileURLToPath(new URL('../../korah-bot/.env.local', import.meta.url));
const folder = new URL('../../.korah-voice/', import.meta.url);
if (existsSync(env)) process.loadEnvFile(env);
if (process.argv.includes('--describe')) {
  console.log(JSON.stringify(profile, null, 2));
} else if (process.env.KORAH_GEMINI_VOICE_ID) {
  console.log('Voice already configured. No request was made.');
} else if (!process.env.GEMINI_API_KEY) {
  console.error('Missing GEMINI_API_KEY. Set it in korah-bot/.env.local or the process environment.');
  process.exitCode = 1;
} else {
  mkdirSync(folder, { recursive: true });
  const lock = new URL('gemini-design.lock', folder);
  writeFileSync(lock, 'Check existing voices in AI Studio before attempting another creation.\n', { flag: 'wx' });
  const voice = await designVoice(process.env.GEMINI_API_KEY);
  if (!/^voice_[a-zA-Z0-9_-]+$/.test(voice.id)) throw new Error('No valid voice ID returned. Check AI Studio.');
  writeFileSync(lock, voice.id + '\n');
  appendFileSync(env, '\nKORAH_GEMINI_VOICE_ID=' + voice.id + '\n', { mode: 0o600 });
  console.log('Saved KORAH_GEMINI_VOICE_ID to korah-bot/.env.local. Use the same ID on your server.');
  const sample = voice.sample_audio || voice.sampleAudio;
  if (sample?.data) {
    const output = new URL('Korah-Gemini.wav', folder);
    writeFileSync(output, validateAudio(sample.data));
    console.log('Preview saved at', fileURLToPath(output));
  }
}

