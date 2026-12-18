import { spokenText } from '../../ap/js/lesson-speech.js';
import { renderSpeech } from './tutor-voice.js';
import { matchKorah } from './korah-match.js';

const api = 'https://generativelanguage.googleapis.com/v1beta';
const model = 'gemini-3.8-flash-tts';

// Korah.wav, Korah-calculus.wav and Korah-reply.wav measured 105–120 Hz
// median pitch, with short phrase breaks and longer pauses for questions.
export const profile = {
  model, type: 'prompted', display_name: 'Korah', gender: 'male', language_code: 'en-US',
  prompted: {
    input: 'A warm, clear American male tutor in his early thirties teaching one student beside a whiteboard. ' +
      'A relaxed, resonant mid-low speaking register centered near 115 Hz, smooth and fully voiced, ' +
      'with a soft onset and crisp, gentle consonants. He connects short phrases fluidly and lifts ' +
      'his pitch with genuine curiosity on questions. A brief quiet breath before a new thought. ' +
      'Give a student about half a second to think after an important question. ' +
      'His pace is conversational, easing into technical words and numbers. ' +
      'Close, dry studio sound without music, room noise, gravel, whispering or exaggerated presenter energy.',
  },
};

async function post(resource, key, body, timeout) {
  const res = await fetch(api + resource, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(timeout),
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const error = new Error('Gemini voice service returned HTTP ' + res.status);
    if (res.status===429) {
      const failure=(await res.json().catch(()=>null))?.error;
      const info=failure?.details || [];
      error.quotaType=/per day|daily/i.test(failure?.message)?'daily':
        /per minute|rate limit/i.test(failure?.message)?'minute':
        /billing|credit|spend/i.test(failure?.message)?'billing':'capacity';
      error.retryDelay=info.find(d=>d.retryDelay)?.retryDelay;
      error.quota=info.flatMap(d=>d.violations || []).map(v=>v.quotaId).filter(Boolean).join(',');
    }
    throw error;
  }
  return res.json();
}

// Only the explicit setup command calls this. Never create voices on page load.
export function designVoice(key, voice = profile) {
  return post('/voices', key, { store: true, voice }, 90000);
}

export function validateAudio(data, limit=3600000) {
  if (typeof data !== 'string' || data.length > limit) throw new Error('Missing or oversized audio');
  const wav = Buffer.from(data, 'base64');
  if (wav.length <= 44 || wav.toString('ascii', 0, 4) !== 'RIFF' ||
      wav.toString('ascii', 8, 12) !== 'WAVE') throw new Error('Invalid WAV');
  return wav;
}

const delivery = [
  'You are sitting next to one student, working something out together. Speak in a calm, warm American male voice.',
  'Stay in a comfortable low register near 102 Hz, with a soft onset and clear consonants. Let your voice rise a little when you wonder aloud.',
  'Connect the words within a thought. Give the student a brief moment to picture each step before moving on.',
  'Pause about half a second between observations, a little longer after a question. Allow a quiet natural intake of breath when changing ideas.',
  'Land softly on the last word. Keep the delivery understated and unhurried, with no presenter rhythm or theatrical sighs.',
  'When the student gets it right, let a small smile come through as you name what they understood. If they are stuck, slow down for the first concrete step and give them time to think.',
].join(' ');

// Preserve the model's own breaths. Add room between complete thoughts only.
// Worker output is validated mono 24 kHz PCM16 with a 44-byte WAV header.
async function lessonVoice(text) {
  const sentences = Array.from(new Intl.Segmenter('en', {granularity:'sentence'}).segment(text),
    item => item.segment.trim()).filter(Boolean);
  const groups = [];
  for (const sentence of sentences) {
    const last = groups.at(-1);
    if (last && !last.endsWith('?') && (last.split(/\s+/).length < 5 || groups.length >= 6))
      groups[groups.length-1] += ' ' + sentence;
    else groups.push(sentence);
  }
  const parts = [];
  const deadline = Date.now()+75000;
  for (const [i, phrase] of groups.entries()) {
    if (Date.now() >= deadline || i >= 8) throw new Error('Reply too long');
    const wav = await renderSpeech(phrase, false, deadline);
    if (i) {
      const gap = groups[i-1].endsWith('?') ? 360 : phrase.endsWith('?') ? 260 : 160;
      parts.push(Buffer.alloc(gap * 48), wav.subarray(44));
    } else parts.push(wav);
  }
  const audio = Buffer.concat(parts);
  if (audio.length > 2700000) throw new Error('Oversized reply');
  audio.writeUInt32LE(audio.length - 8, 4);
  audio.writeUInt32LE(audio.length - 44, 40);
  return { audio: audio.toString('base64') };
}

// Shared by the explicit MP3 builder and the two eligible live reply actions.
// Never invoke this from the playback or missing-clip endpoint.
export async function synthesizeKorah(text, key, voice, scripted=false, grouped=false) {
  if (!voice || !key || !text.trim() || text.length > 1150) throw Error('Invalid Korah speech request');
  const interaction = await post('/interactions', key, {
    model, store: false,
    input: [{ type: 'user_input', content: [{
      type: 'text', text,
      annotations: [{ type: 'speech_metadata', style: scripted && grouped
        ? delivery+' Each paragraph is a separate recording. Finish each naturally, leave two seconds of silence between paragraphs, then begin fresh in the same voice. Do not add words.'
        : delivery }],
    }] }],
    response_format: { type: 'audio' },
    generation_config: { speech_config: [{ voice }] },
  }, 90000);
  const audio = interaction.steps?.filter(step => step.type === 'model_output')
    .flatMap(step => step.content || []).findLast(c => c.type === 'audio') || interaction.output_audio;
  return matchKorah(validateAudio(audio?.data,scripted?9600000:3600000),scripted?7200000:2700000);
}

export async function replyAudio(body, result, key) {
  const voice = process.env.KORAH_GEMINI_VOICE_ID;
  if (body.audio !== true || !['ask', 'grade_check'].includes(body.action)) return {};
  const text = spokenText(result.trim().replace(/([^.!?\s])[ \t]*\r?\n+/g, '$1. '))
    .replace(/\s*[—;]\s*/g, ', ');
  if (!text || text.length > 1000) return { audio: null };
  const engine = process.env.KORAH_REPLY_ENGINE;
  if ((engine === 'local' || (!voice && engine !== 'gemini')) && (process.env.KORAH_VOICE_URL || !process.env.VERCEL)) {
    try { return await lessonVoice(text); }
    catch (err) { console.warn('Lesson voice unavailable', err.name); }
  }
  if (!voice) return { audio: null };
  try {
    return { audio: (await synthesizeKorah(text,key,voice)).toString('base64') };
  } catch (err) {
    console.warn('Korah reply audio unavailable', err.name);
    return { audio: null };
  }
}
