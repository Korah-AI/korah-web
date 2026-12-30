import {scriptVoice} from '../korah-voice/scripted.mjs';
import {plan} from '../korah-voice/groups.mjs';
import {parseSay,segmentsOf} from '../../korah-bot/ap/js/lesson-format.js';
import {choiceSpeech} from '../../korah-bot/ap/js/lesson-speech.js';
import {acknowledgement} from '../../korah-bot/ap/js/lesson-encouragement.js';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const v=await scriptVoice(),dir=new URL('../../korah-bot/ap/data/ap-biology/lessons/',import.meta.url);
const read=f=>JSON.parse(fs.readFileSync(new URL(f,dir)));
// While the migration is in progress keep old narration and captions paired.
const pendingFile=new URL('./pending-biology.json',import.meta.url);
const pending=JSON.parse(fs.readFileSync(pendingFile));
const plain=line=>line.slice(line.lastIndexOf(']]')+2);
// Freeze the authorized paid batch. New curriculum needs separate recording approval.
const batch=JSON.parse(fs.readFileSync(new URL('./recording-batch.json',import.meta.url)));
const includeNew=process.argv.includes('--include-new');
const jobs=new Map();
const readyEdits=new Set();
for(const {slug,topic} of read('index.json').lessons){
 if(!includeNew && !batch.includes(slug))continue;
 const lesson=read(slug+'.json');
 const changes=[];
 for(const {from,to} of pending[slug]||[]){
   const beat=lesson.beats.find(b=>b.say.includes(plain(from)));
   if(!beat)throw Error('Review pending narration in '+slug);
   beat.say=beat.say.replace(plain(from),plain(to));
   changes.push({beat,from});
 }
 // Evaluate the final text after all edits to the same beat have been applied.
 for(const {beat,from} of changes)if(v.cached(parseSay(beat.say).spoken))readyEdits.add(from);
 for(const seg of segmentsOf(lesson))jobs.set(parseSay(seg.say).spoken,topic+' '+seg.key);
 for(const beat of lesson.beats)if(beat.answer?.mode==='choice'){
  for(const o of beat.answer.options)if(o.misconception)jobs.set(choiceSpeech(o),topic+' '+beat.id+' hint');
  for(const n of [1,2])jobs.set(acknowledgement('ap-biology',slug,beat.id,n).text,topic+' praise');
 }
}
const queue=[...jobs].filter(([t])=>!v.cached(t));
console.log(jobs.size,'unique Biology clips,',queue.length,'pending');
const partial=process.argv.includes('--apply-ready');
if(partial||process.argv.includes('--package')){
 if(queue.length&&!partial)throw Error('Finish speech generation before changing published scripts');
 for(const [slug,edits] of Object.entries(pending)){
   if(!includeNew&&!batch.includes(slug))continue;
   const ready=edits.filter(e=>readyEdits.has(e.from));
   if(!ready.length)continue;
   const file=new URL('./src/ap-biology/'+slug+'.cjs',import.meta.url);
   let source=fs.readFileSync(file,'utf8');
   for(const {from,to} of ready){
     if(!source.includes(from))throw Error('Review pending script '+slug);
     source=source.replace(from,to);
   }
   fs.writeFileSync(file,source);
   pending[slug]=edits.filter(e=>!ready.includes(e));
   if(!pending[slug].length)delete pending[slug];
 }
 fs.writeFileSync(pendingFile,JSON.stringify(pending,null,2)+'\n');
 const run=(file,...args)=>execFileSync(process.execPath,[fileURLToPath(new URL(file,import.meta.url)),...args],
   {stdio:'inherit',env:{...process.env,KORAH_CACHE_ONLY:'1'}});
 run('voice.cjs','ap-biology','--force','--cached',...(includeNew?[]:['--batch']));
 run('encouragement.mjs','--force','--cached');
 run('check-voice.mjs',queue.length?'--migration':includeNew?'--all-recorded':'--batch','--biology-only');
 process.exit(0);
}
const grouped=process.argv.includes('--group-short');
const requests=grouped?plan(queue):queue.map(item=>[item]);
if(grouped)console.log(requests.length,'planned requests;',requests.filter(g=>g.length>1).length,'groups');
if(process.argv.includes('--preview-group')){
 const group=requests.find(g=>g.length>1);
 if(!group)throw Error('No eligible group. Use --group-short with missing scripts.');
 const texts=group.map(([s])=>s),clips=await v.renderGroup(texts,true);
 if(!clips)throw Error('Uncertain split; no audio installed');
 const folder=fs.mkdtempSync(fileURLToPath(new URL('../../.korah-voice/pilot-',import.meta.url)));
 clips.forEach((wav,i)=>fs.writeFileSync(folder+'/'+i+'.wav',wav));
 fs.writeFileSync(folder+'/scripts.json',JSON.stringify(texts,null,2));
 console.log(folder);
 process.exit();
}
if(!process.argv.includes('--render'))process.exit();
let done=0,stop=false,errors=0,next=0,retries=0;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function worker(){
 while(!stop && requests.length){
 while(next>Date.now()) await wait(next-Date.now());
 if(stop||!requests.length)return;
 next=Date.now()+6800;
 const group=requests.shift(),[text,label]=group[0];
 try{
  if(group.length===1)await v.render(text);
  else if(!await v.renderGroup(group.map(([s])=>s))){
    requests.unshift(...group.map(item=>[item]));
    console.log('Uncertain split, retry individually',label);
    retries=0;
    continue;
  }
  retries=0;
  done+=group.length;
  if(done%5<group.length)console.log(done,label);
 }catch(e){
  console.error(label,e.message,e.quotaType,e.quota,e.retryDelay);
  if(/HTTP 429/.test(e.message) && !/day/i.test(e.quota||'') && !['daily','billing'].includes(e.quotaType) && retries++<3){
    next=Date.now()+Math.max(15000,(parseFloat(e.retryDelay)||30*2**(retries-1))*1000+2500);
    requests.unshift(group);
    continue;
  }
  if(++errors>=3||/HTTP (401|403|429)/.test(e.message))stop=true;
 }
 }
}
await Promise.all(Array.from({length:2},worker));
console.log(done,'saved',errors,'errors',queue.length-done,'remaining');
if(errors)process.exitCode=1;
