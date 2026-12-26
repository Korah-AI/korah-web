// Offline only. Safe to rerun after any completed group of worker outputs.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {voiceLesson,toMp3,atomicWrite} from './voice.cjs';
import {summary} from './compile.cjs';
import {included} from './guided-scope.mjs';
import {acknowledgement} from '../../korah-bot/ap/js/lesson-encouragement.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const data=path.join(root,'korah-bot/ap/data');
const cache=path.join(root,'.korah-voice/guided-soft');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const hash=t=>createHash('sha256').update(t).digest('hex');
const files=new Set(fs.readdirSync(cache));
const version='korah-guided-soft-v1';
const cached=text=>files.has(hash(text)+'.wav');
function render(text){
  const f=path.join(cache,hash(text)+'.wav'), w=fs.readFileSync(f);
  if(w.toString('ascii',0,4)!=='RIFF'||w.toString('ascii',8,16)!=='WAVEfmt '||
     w.readUInt16LE(20)!==1||w.readUInt16LE(22)!==1||w.readUInt32LE(24)!==24000||
     w.readUInt16LE(34)!==16||w.toString('ascii',36,40)!=='data'||w.length%2||
     w.readUInt32LE(40)!==w.length-44||w.length<=44)throw Error('Invalid PCM WAV '+f);
  return w;
}
let made=0;
const feedback=new Map();
for(const course of fs.readdirSync(data)){
  if(!included(course))continue;
  const dir=path.join(data,course,'lessons'), indexFile=path.join(dir,'index.json');
  if(!fs.existsSync(indexFile))continue;
  const index=read(indexFile);
  for(const row of index.lessons){
    if(!included(course,row))continue;
    const {slug}=row;
    made+=await voiceLesson(course,slug,null,true,{version,cached,render},true);
    const lesson=read(path.join(dir,slug+'.json'));
    const {minutes,voiced}=summary(lesson);
    if(minutes!==row.minutes||voiced!==row.voiced){
      Object.assign(row,{minutes,voiced});
      atomicWrite(indexFile,JSON.stringify(index,null,2)+'\n');
    }
    for(const b of lesson.beats)if(b.answer?.mode==='choice'){
      for(const n of [1,2]){
        const {key,text}=acknowledgement(course,slug,b.id,n);
        feedback.set(key,text);
      }
    }
  }
}
const folder=path.join(data,'encouragement'), versions=path.join(folder,'versions.json');
const revisions=read(versions), stateFile=path.join(cache,'published-feedback.json');
const state=fs.existsSync(stateFile)?read(stateFile):{};
for(const [key,text] of feedback){
  if(!cached(text))continue;
  const file=path.join(folder,key+'.mp3');
  const stamp=version+'-'+hash(text);
  if(state[key]===stamp+'-'+revisions[key]&&fs.existsSync(file)&&
    hash(fs.readFileSync(file)).slice(0,12)===revisions[key])continue;
  const wav=render(text), pcm=new Int16Array(wav.buffer,wav.byteOffset+44,(wav.length-44)/2);
  if(!pcm.some(v=>Math.abs(v)>200))throw Error('Silent '+key);
  const mp3=await toMp3(pcm,24000);
  revisions[key]=hash(mp3).slice(0,12);
  atomicWrite(file,mp3);
  atomicWrite(versions,JSON.stringify(revisions,null,2)+'\n');
  state[key]=stamp+'-'+revisions[key];
  atomicWrite(stateFile,JSON.stringify(state,null,2)+'\n');
  made++;
}
console.log('Published',made,'Guided Soft clips');
