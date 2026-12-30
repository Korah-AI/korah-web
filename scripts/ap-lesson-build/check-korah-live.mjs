// Real local worker integration check, without calling Gemini or sending student data.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import handler from '../../korah-bot/api/ap/lesson.js';
process.chdir(fileURLToPath(new URL('../../korah-bot/', import.meta.url)));
delete process.env.GEMINI_API_KEY;
async function speak(request) {
  for (let i = 0; i < 20; i++) {
    let code = 200, result;
    const body = { action: 'speak', course: 'ap-biology', slug: '1-1-water-and-hydrogen-bonding', ...request };
    await handler({ method: 'POST', headers: {}, body }, {
      setHeader() {}, status(value) { code = value; return this; },
      json(value) { result = value; }, end(value) { result = value; },
    });
    if (code === 202) { request = result; continue; }
    assert.equal(code, 200);
    assert.equal(result.toString('ascii', 0, 4), 'RIFF');
    assert.ok(result.length > 24000);
    return result;
  }
  throw new Error('Synthesis timeout');
}
const start = Date.now();
const saved = await speak({ beatId: 'polarity', part: 'main' });
assert.deepEqual(await speak({ beatId: 'polarity', part: 'main' }), saved);
console.log('Two identical scripted clips in', Date.now() - start, 'ms');
const t = Date.now();
const generated = await speak({ text: 'Cohesion is the attraction between water molecules.' });
assert.notDeepEqual(generated, saved);
console.log('New reply in', Date.now()-t, 'ms;', (generated.length-44)/48000, 'seconds of audio');
if (process.argv.includes('--save')) fs.writeFileSync('../ap-media/voice-auditions/Korah-reply.wav', generated);

