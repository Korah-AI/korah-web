import { spokenText } from '../../ap/js/lesson-speech.js';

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
  'Use a warm, relaxed lower register with small, natural pitch changes.',
  'Keep each thought flowing at an ordinary conversational pace. Let statements settle gently downward.',
  'Say numbers clearly in the rhythm of the sentence. Pause briefly between ideas.',
  'Keep your tone sincere and matter-of-fact, with no playful lilt, pointed stress or drawn-out words.',
].join(' ');

// Only call with text produced by a successful question or open-check response.
// Each eligible interaction gets at most one speech request. Never retry paid calls.
export async function replyAudio(body, result, key) {
  const voice = process.env.KORAH_GEMINI_VOICE_ID;
  if (!voice || body.audio !== true || !['ask', 'grade_check'].includes(body.action)) return {};
  const text = spokenText(result);
  if (!text || text.length > 1000) return { audio: null };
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
    return { audio: validateAudio(audio?.data).toString('base64') };
  } catch (err) {
    console.warn('Korah reply audio unavailable', err.name);
    return { audio: null };
  }
}

