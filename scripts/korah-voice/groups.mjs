import {alignSpeech} from '../ap-lesson-build/align-speech.cjs';

const words=s=>s.trim().split(/\s+/);
const sentences=new Intl.Segmenter('en',{granularity:'sentence'});
// Group within one topic and delivery type. Leave questions, long passages
// and complex explanations in the single-clip renderer.
export function plan(queue){
 const groups=[],open=new Map();
 for(const item of queue){
  const [text,label]=item,n=words(text).length;
  if(n<5||n>38||text.includes("?")||!/[.!]$/.test(text)||[...sentences.segment(text)].length>2){
   groups.push([item]);continue;
  }
  const key=label.split(' ')[0]+(/ hint$/.test(label)?'-hint':label.includes(':reveal')?'-reveal':'-teach');
  let group=open.get(key);
  if(!group||group.length>=4||group.reduce((a,[s])=>a+s.length+2,text.length)>1050){
   group=[];groups.push(group);open.set(key,group);
  }
  group.push(item);
 }
 return groups;
}

// Require an unambiguous quiet interval at every boundary. Keep room on
// each side for consonants and breaths. Copy the audio samples unchanged.
export function split(wav,texts){
 const pcm=wav.subarray(44),frame=480,active=[];
 for(let i=0;i+frame<=pcm.length;i+=frame){
  let sum=0;
  for(let j=i;j<i+frame;j+=2)sum+=pcm.readInt16LE(j)**2;
  if(sum>240*80**2)active.push(i/frame);
 }
 const gaps=[];
 for(let i=1;i<active.length;i++){
  const start=active[i-1]+1,end=active[i];
  if(end-start>=140)gaps.push([start,end]);
 }
 if(!active.length||gaps.length!==texts.length-1)return null;
 const rates=[],clips=[];
 for(let i=0;i<texts.length;i++){
  const first=i?gaps[i-1][1]:active[0],last=gaps[i]?.[0]??active.at(-1)+1;
  const start=i?(first-22)*frame:0,end=gaps[i]?(last+28)*frame:pcm.length;
  const tokens=words(texts[i]),rate=(last-first)*10/tokens.length;
  if(rate<180||rate>720)return null;
  rates.push(rate);
  const clip=Buffer.concat([wav.subarray(0,44),pcm.subarray(start,end)]);
  clip.writeUInt32LE(clip.length-8,4);clip.writeUInt32LE(clip.length-44,40);
  const samples=new Int16Array(clip.buffer,clip.byteOffset+44,(clip.length-44)/2);
  const timing=alignSpeech(tokens,samples);
  // A small change in frame phase can change which pause is treated as
  // a sentence break. Keep only boundaries stable under sub-frame shifts.
  for(let ms=1;ms<10;ms++){
   const padded=new Int16Array(samples.length+ms*24);
   padded.set(samples,ms*24);
   const check=alignSpeech(tokens,padded);
   if(check.wordStartsMs.some((t,j)=>Math.abs(t-ms-timing.wordStartsMs[j])>24))return null;
  }
  // Reject faint edges whose position disagrees with the caption engine.
  let head,tail;
  for(let j=0;j<samples.length;j+=240){
   const stop=Math.min(samples.length,j+240);
   let energy=0;
   for(let k=j;k<stop;k++)energy+=samples[k]**2;
   if(energy>=200**2*(stop-j)){head??=j;tail=stop;}
  }
  if(head===undefined||(i>0&&Math.abs(head/24+start/48-first*10)>200)||
     (i<texts.length-1&&Math.abs(tail/24+start/48-last*10)>100))return null;
  if(timing.wordStartsMs.length!==tokens.length||timing.wordStartsMs.some((t,j)=>!Number.isFinite(t)||t<0||t>=timing.durationMs||(j&&t<=timing.wordStartsMs[j-1])))return null;
  clips.push(clip);
 }
 return Math.max(...rates)>1.75*Math.min(...rates)?null:clips;
}




