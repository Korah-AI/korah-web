import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {synthesizeKorah} from '../../korah-bot/api/_lib/korah-gemini.js';
import {renderSpeech, voiceVersion} from '../../korah-bot/api/_lib/tutor-voice.js';

// Fingerprint of the approved Theo voice, renamed Korah. Keep the actual ID server-side.
export const approvedVersion = 'korah-web-742b371c0112';
// Build-time only. Never expose server configuration in the lesson manifest.
export async function scriptVoice(local = false, cache = true, expectedVersion = approvedVersion) {
  if (local) return {version:await voiceVersion(), render:text=>renderSpeech(text,true)};
  const env=fileURLToPath(new URL('../../korah-bot/.env.local',import.meta.url));
  if (existsSync(env)) process.loadEnvFile(env);
  const {GEMINI_API_KEY:key,KORAH_GEMINI_VOICE_ID:voice}=process.env;
  if (!key || !voice) throw Error('Configure the saved Korah Gemini voice before building scripts.');
  const version='korah-web-'+createHash('sha256').update(voice).digest('hex').slice(0,12);
  if (version !== expectedVersion) throw Error('The configured Gemini voice does not match the approved Korah voice.');
  const dir=new URL('../../.korah-voice/'+version+'/',import.meta.url);
  if(cache)mkdirSync(dir,{recursive:true});
  const file=text=>new URL(createHash('sha256').update(text).digest('hex')+'.wav',dir);
  return {version, cached:text=>existsSync(file(text)), async render(text) {
    if (cache && existsSync(file(text))) return readFileSync(file(text));
    if (process.env.KORAH_CACHE_ONLY==='1') throw Error('Missing staged Korah script');
    const wav=await synthesizeKorah(text,key,voice,true);
    const size=wav.readUInt32LE(40);
    if (wav.readUInt16LE(20)!==1 || wav.readUInt16LE(22)!==1 ||
        wav.readUInt32LE(24)!==24000 || wav.readUInt16LE(34)!==16 ||
        wav.toString('ascii',36,40)!=='data' || !size || size%2 || size+44>wav.length)
      throw Error('Expected 24 kHz mono PCM16 from Korah');
    const pcm=wav.subarray(0,44+size);
    pcm.writeUInt32LE(pcm.length-8,4);
    if(cache)writeFileSync(file(text),pcm,{mode:0o600});
    return pcm;
  }};
}
