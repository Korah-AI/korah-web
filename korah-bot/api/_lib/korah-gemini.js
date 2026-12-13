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
  if (!res.ok) throw new Error('Gemini voice service returned HTTP ' + res.status);
  return res.json();
}

// Only the explicit setup command calls this. Never create voices on page load.
export function designVoice(key) {
  return post('/voices', key, { store: true, voice: profile }, 90000);
}

export function validateAudio(data) {
  if (typeof data !== 'string' || data.length > 3600000) throw new Error('Missing or oversized audio');
  const wav = Buffer.from(data, 'base64');
  if (wav.length <= 44 || wav.toString('ascii', 0, 4) !== 'RIFF' ||
      wav.toString('ascii', 8, 12) !== 'WAVE') throw new Error('Invalid WAV');
  return wav;
}

const delivery = [
  'Speak plainly, like a patient teacher working through a problem beside one student.',
  'Use a warm, relaxed mid-low register centered near 118 Hz. Let the pitch move naturally with the idea.',
  'Start softly, articulate clearly and keep a smooth, fully voiced tone. Avoid pushing down into vocal fry.',
  'Keep the same soft, clear, close-mic American male voice throughout. Let statements settle gently downward.',
  'Speak in connected phrases. Ease into a new term, then give the student a moment to absorb it.',
  'Allow a quiet natural intake of breath at a change of thought. Avoid exaggerated inhales or breathy speech.',
  'Leave a short beat between ideas and about half a second after a question or before a hint.',
  'Say numbers clearly in the rhythm of the sentence.',
  'Keep your tone sincere and matter-of-fact, with no playful lilt, pointed stress or drawn-out words.',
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

// Only call with text produced by a successful question or open-check response.
// Each eligible interaction gets at most one speech request. Never retry paid calls.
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
    const interaction = await post('/interactions', key, {
      model, store: false,
      input: [{ type: 'user_input', content: [{
        type: 'text', text,
        annotations: [{ type: 'speech_metadata', style: delivery }],
      }] }],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice }] },
    }, 45000);
    const audio = interaction.steps?.filter(step => step.type === 'model_output')
      .flatMap(step => step.content || []).findLast(c => c.type === 'audio') || interaction.output_audio;
    return { audio: matchKorah(validateAudio(audio?.data)).toString('base64') };
  } catch (err) {
    console.warn('Korah reply audio unavailable', err.name);
    return { audio: null };
  }
}

