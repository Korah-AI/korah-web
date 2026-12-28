// Offline regression checks. No credentials, synthesis or outbound calls.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import handler from '../../korah-bot/api/ap/lesson.js';
import { replyAudio } from '../../korah-bot/api/_lib/korah-gemini.js';
import { matchKorah } from '../../korah-bot/api/_lib/korah-match.js';
import { scriptVoice } from '../korah-voice/scripted.mjs';
import { createNarrator } from '../../korah-bot/ap/js/lesson-voice.js';
import { LESSON_COURSES } from '../../korah-bot/ap/js/lesson-format.js';

process.chdir(fileURLToPath(new URL('../../korah-bot/', import.meta.url)));
process.env.GEMINI_API_KEY = 'test-only';
process.env.KORAH_GEMINI_VOICE_ID = 'voice_test';
delete process.env.KORAH_REPLY_ENGINE;
process.env.KORAH_VOICE_URL = 'http://127.0.0.1:43171';
const course = 'ap-biology', slug = '1-1-water-and-hydrogen-bonding';
const lesson = JSON.parse(fs.readFileSync('ap/data/' + course + '/lessons/' + slug + '.json'));
const open = lesson.beats.find(b => b.answer?.mode === 'open');
const choice = lesson.beats.find(b => b.answer?.mode === 'choice');
const wav = Buffer.alloc(48);
wav.writeUInt32LE(wav.length-8,4);
wav.write('RIFF'); wav.write('WAVEfmt ', 8);
wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22); wav.writeUInt32LE(24000,24);
wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(4,40);
const data = wav.toString('base64');
// A mono test tone with a pause and an extra RIFF chunk, as in saved Gemini clips.
const tone = Buffer.alloc(44+96000+12);
wav.copy(tone);
tone.writeUInt32LE(tone.length-8,4);
tone.writeUInt32LE(96000,40);
tone.write('JUNK',96044);
tone.writeUInt32LE(4,96048);
for(let i=0;i<48000;i++){
  if(i<33600 || i>=39600) tone.writeInt16LE(Math.round(6500*Math.sin(i*2*Math.PI*105/24000)),44+i*2);
}
const matched = matchKorah(tone);
assert.notEqual(matched,tone);
assert.equal(matched.readUInt32LE(40),matched.length-44);
assert.equal(matched.readUInt32LE(4),matched.length-8);
assert.ok(matched.length>105000 && matched.length<110000);
assert.ok(matched.subarray(73000,86000).every(v=>v===0));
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
    assert.match(payload.input[0].content[0].annotations[0].style, /intake of breath/);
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
// One simulated student per lesson, keeping each within normal request limits.
let student=0;
async function call(body) {
  let result;
  await handler({method:'POST', headers:{}, socket:{remoteAddress:'192.0.2.'+(student+1)}, body:{course,slug,audio:true,...body}}, {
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
const ask = {action:'ask',question:'Explain cohesion.'};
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
let graded=0,asked=0;
for(const courseName of LESSON_COURSES){
const dir='ap/data/'+courseName+'/lessons/';
assert.ok(fs.existsSync(dir+'index.json'),'Missing lesson index in '+dir);
for(const l of JSON.parse(fs.readFileSync(dir+'index.json')).lessons){
  asked++;
  student=asked;
  const courseInfo={course:courseName,slug:l.slug};
  const {beats}=JSON.parse(fs.readFileSync(dir+l.slug+'.json'));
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
}
assert.deepEqual([text,speech],[4+asked+graded,2+asked+graded]);
await assert.rejects(scriptVoice(false,false), /does not match the approved Korah voice/);
const builder = await scriptVoice(false,false,'korah-web-3652baec8a56');
assert.match(builder.version,/^korah-web-[a-f0-9]{12}$/);
assert.deepEqual(await builder.render('One. Two.'),wav);
assert.deepEqual([text,speech],[4+asked+graded,3+asked+graded]);
console.log('Script builder uses the same saved Gemini voice and delivery as replies.');
process.env.KORAH_REPLY_ENGINE = 'local';
const phrases = [];
globalThis.fetch = async (url, opts) => {
  assert.equal(new URL(url).hostname, '127.0.0.1');
  const payload = JSON.parse(opts.body);
  assert.equal(payload.scripted, false);
  phrases.push(payload.text);
  return new Response(wav);
};
for (const action of ['ask', 'grade_check']) {
  const result = await replyAudio({action,audio:true}, 'Why does water stick together?\nThink about hydrogen bonds.', 'test');
  const pcm = Buffer.from(result.audio,'base64');
  assert.equal(pcm.length,44+8+360*48);
  assert.equal(pcm.readUInt32LE(40),pcm.length-44);
  assert.deepEqual(phrases.splice(0),['Why does water stick together?', 'Think about hydrogen bonds.']);
}
console.log('Registered lesson courses passed',asked,'spoken questions and',graded,'spoken open checks with mock Gemini.');
console.log('Passed: zero Gemini calls on scripts, hints, reveals and replay. One TTS per audible answer or grade. None when muted.');
