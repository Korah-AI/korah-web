// Offline only. Build known boundaries from existing recordings, never call Gemini.
import {plan,split} from './groups.mjs';
import {scriptVoice} from './scripted.mjs';
import {segmentsOf,parseSay} from '../../korah-bot/ap/js/lesson-format.js';
import {choiceSpeech} from '../../korah-bot/ap/js/lesson-speech.js';
import {alignSpeech} from '../ap-lesson-build/align-speech.cjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
process.env.KORAH_CACHE_ONLY='1';
const voice=await scriptVoice(),seen=new Set();
let tested=0,passed=0,saved=0,total=0;
for(const course of ['ap-biology','ap-calculus-ab','ap-chemistry']){
 const read=f=>JSON.parse(fs.readFileSync(new URL('../../korah-bot/ap/data/'+course+'/lessons/'+f+'.json',import.meta.url)));
 const jobs=new Map();
 for(const {topic,slug} of read('index').lessons){
  const l=read(slug);
  for(const seg of segmentsOf(l))jobs.set(parseSay(seg.say).spoken,topic+' '+seg.key);
  for(const b of l.beats)if(b.answer?.mode==='choice')for(const o of b.answer.options)if(o.misconception)jobs.set(choiceSpeech(o),topic+' '+b.id+' hint');
 }
 const unique=[...jobs].filter(([s])=>!seen.has(s));
 for(const [s] of unique)seen.add(s);
 const missing=unique.filter(([s])=>!voice.cached(s)),groups=plan(missing);
 console.log(course,missing.length,groups.length,'requests;',groups.filter(g=>g.length>1).length,'combined;',groups.filter(g=>g.length>1).reduce((n,g)=>n+g.length,0),'clips grouped');
 assert.deepEqual(groups.flat().map(x=>x[0]).sort(),missing.map(x=>x[0]).sort());
 for(const g of plan(unique.filter(([s])=>voice.cached(s)))){
  if(g.length<2)continue;
  tested++;total+=g.length;
  const texts=g.map(([s])=>s),original=await Promise.all(texts.map(s=>voice.render(s)));
  const wav=Buffer.concat(original.flatMap((w,i)=>i?[Buffer.alloc(96000),w.subarray(44)]:[w]));
  wav.writeUInt32LE(wav.length-8,4);wav.writeUInt32LE(wav.length-44,40);
  const clips=split(wav,texts);
  if(!clips)continue;
  passed++;saved+=g.length;
  for(const [i,clip] of clips.entries()){
   assert.equal(clip.readUInt32LE(40),clip.length-44);
   const sample=w=>new Int16Array(w.buffer,w.byteOffset+44,(w.length-44)/2);
   const src=sample(original[i]),out=sample(clip);
   const active=a=>a.findIndex(v=>Math.abs(v)>500);
   const a=active(src),b=active(out);
   assert(a>=0&&b>=0);
   const end=src.findLastIndex(v=>Math.abs(v)>500)+1;
   assert.deepEqual(src.subarray(a,end),out.subarray(b,b+end-a));
   const timing=x=>alignSpeech(texts[i].split(/\s+/),x).wordStartsMs;
   const before=timing(src),after=timing(out);
   const drift=Math.max(...after.map((t,j)=>Math.abs(t-before[j]-(b-a)/24)));assert(drift<25);
  }
 }
}
assert.equal(split(Buffer.alloc(480044),['silent audio','silent audio']),null);
assert(passed>0);console.log({total,saved,requests:tested+total-saved});
console.log(passed,'of',tested,'reconstructed groups passed; others rejected');





