// Offline regression checks. No credentials, synthesis or outbound calls.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import handler from '../../korah-bot/api/ap/lesson.js';
import { replyAudio } from '../../korah-bot/api/_lib/korah-gemini.js';
import { createNarrator } from '../../korah-bot/ap/js/lesson-voice.js';

process.chdir(fileURLToPath(new URL('../../korah-bot/', import.meta.url)));
process.env.GEMINI_API_KEY = 'test-only';
process.env.KORAH_GEMINI_VOICE_ID = 'voice_test';
process.env.KORAH_VOICE_URL = 'http://127.0.0.1:43171';
const course = 'ap-calculus-ab', slug = '1-1-change-at-an-instant';
const lesson = JSON.parse(fs.readFileSync('ap/data/' + course + '/lessons/' + slug + '.json'));
const open = lesson.beats.find(b => b.answer?.mode === 'open');
const choice = lesson.beats.find(b => b.answer?.mode === 'choice');
const wav = Buffer.alloc(48);
wav.write('RIFF'); wav.write('WAVEfmt ', 8);
wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22); wav.writeUInt32LE(24000,24);
wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(4,40);
const data = wav.toString('base64');
let text = 0, speech = 0, local = 0;
globalThis.fetch = async (url, opts) => {
  const payload = JSON.parse(opts.body);
  if (new URL(url).hostname === '127.0.0.1') {
    local++;
    assert.equal(payload.scripted, true);
    return new Response(wav);
  }
  if (String(url).endsWith('/interactions')) {
    speech++;
    assert.equal(payload.store, false);
    assert.equal(payload.generation_config.speech_config[0].voice, 'voice_test');
    assert.ok(['One. Two.', 'Good. Look again.'].includes(payload.input[0].content[0].text));
    return Response.json({ steps: [{type:'model_output',content:[{type:'audio',data}]}] });
  }
  text++;
  const event = text => ({candidates:[{content:{parts:[{text}]}}]});
  if (String(url).includes('streamGenerateContent')) {
    return new Response(['One. ', 'Two.'].map(t => 'data: '+JSON.stringify(event(t))+'\n\n').join(''));
  }
  const rubric = payload.systemInstruction.parts[0].text;
  const criteria = [...rubric.matchAll(/^\d+\. (.+)$/gm)].map(([,criterion])=>({criterion,met:false,evidence:'Missing'}));
  assert.ok(criteria.length);
  return Response.json(event(JSON.stringify({ feedback:'Good.', hint:'Look again.', criteria })));
};
async function call(body) {
  let result;
  await handler({method:'POST', headers:{}, body:{course,slug,audio:true,...body}}, {
    status(code) { assert.equal(code,200); return this; }, setHeader() {}, end() {},
    json(x) { result = x; }, write(line) { result = JSON.parse(line.slice(6)); },
  });
  return result;
}
for (const segment of [{beatId:lesson.beats[0].id}, {beatId:open.id,part:'reveal'},
  {beatId:choice.id, option:choice.answer.options.findIndex(o=>o.misconception)}]) {
  await call({action:'speak', ...segment});
}
assert.deepEqual([local,text,speech],[3,0,0]);
assert.deepEqual(await replyAudio({action:'speak',audio:true},'Untrusted','test'), {});
const ask = {action:'ask',question:'Explain the velocity.'};
const grade = {action:'grade_check',beatId:open.id,answer:'Six.'};
for (const req of [ask,grade]) {
  assert.equal((await call({...req,audio:false})).audio,undefined);
  assert.equal((await call(req)).audio,data);
}
assert.deepEqual([text,speech],[4,2]);
globalThis.Audio = class { pause() {} };
const player = createNarrator(course,slug);
for (const url of ['audio/saved.mp3', 'audio/saved.mp3', 'data:audio/wav;base64,'+data]) {
  await player.speak('',1,assert.fail,assert.fail,0,{},url);
  player.cancel();
}
assert.deepEqual([local,text,speech],[3,4,2]);
const biology = 'ap/data/ap-biology/lessons/';
let graded=0;
for(const l of JSON.parse(fs.readFileSync(biology+'index.json')).lessons.filter(l=>l.unit===1)){
  const courseInfo={course:'ap-biology',slug:l.slug};
  const {beats}=JSON.parse(fs.readFileSync(biology+l.slug+'.json'));
  const reply=await call({...courseInfo,action:'ask',question:'Can you explain that diagram?',beatIndex:1});
  assert.equal(reply.audio,data);
  for(const beat of beats.filter(b=>b.answer?.mode==='open')){
    const v=await call({...courseInfo,action:'grade_check',beatId:beat.id,answer:'I am unsure.'});
    assert.equal(v.audio,data);
    assert.deepEqual(v.criteria.map(c=>c.criterion),beat.answer.criteria);
    assert.equal(v.outcome,'missed');
    graded++;
  }
}
assert.deepEqual([text,speech],[11+graded,9+graded]);
console.log('AP Biology Unit 1 passed 7 spoken questions and',graded,'spoken open checks with mock Gemini.');
console.log('Passed: zero Gemini calls on scripts, hints, reveals and replay. One TTS per audible answer or grade. None when muted.');

