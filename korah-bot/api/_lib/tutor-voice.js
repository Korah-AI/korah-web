// Shared by the lesson API and the offline MP3 compiler. Never expose
// the worker URL or credentials in the browser.
export const VOICE = 'Korah';
export const VERSION = 'korah-1';

export async function requestSpeech(text, scripted = false, job) {
  const endpoint = process.env.KORAH_VOICE_URL || (!process.env.VERCEL && 'http://127.0.0.1:43171');
  if (!endpoint) throw new Error('Korah worker is not configured');
  const url = new URL('/speak', endpoint);
  const token = process.env.KORAH_VOICE_TOKEN;
  if (!['localhost', '127.0.0.1'].includes(url.hostname) && (url.protocol !== 'https:' || !token))
    throw new Error('Remote voice workers require HTTPS and a token');
  const response = await fetch(url, {
    method: 'POST', redirect: 'error',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(job ? { job } : { text, scripted }),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error('Voice worker status ' + response.status);
  if (response.status === 202) {
    const ticket = await response.text();
    if (!/^[a-f0-9]{48}$/.test(ticket)) throw new Error('Invalid speech ticket');
    return { job: ticket };
  }
  const wav = Buffer.from(await response.arrayBuffer());
  if (wav.length <= 44 || wav.toString('ascii', 0, 4) !== 'RIFF' ||
      wav.toString('ascii', 36, 40) !== 'data' || wav.readUInt16LE(20) !== 1 ||
      wav.readUInt16LE(22) !== 1 || wav.readUInt32LE(24) !== 24000 ||
      wav.readUInt16LE(34) !== 16 || wav.readUInt32LE(40) !== wav.length - 44)
    throw new Error('Invalid Korah audio');
  return wav;
}


export async function renderSpeech(text, scripted = false) {
  let result = await requestSpeech(text, scripted);
  for (let i = 0; result.job && i < 450; i++) {
    result = await requestSpeech(null, false, result.job);
  }
  if (result.job) throw new Error('Korah voice timed out');
  return result;
}
