// Generate once and reuse. Keep positive feedback separate from answer reveals.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {Mp3Encoder} from '@breezystack/lamejs';
import {scriptVoice} from '../korah-voice/scripted.mjs';
import {acknowledgement} from '../../korah-bot/ap/js/lesson-encouragement.js';
const dir=new URL('../../korah-bot/ap/data/ap-biology/lessons/',import.meta.url);
const read=file=>JSON.parse(fs.readFileSync(new URL(file,dir)));
const folder=new URL('../../encouragement/',dir);
fs.mkdirSync(folder,{recursive:true});
const clips=[acknowledgement('','','',1),acknowledgement('','','',2)];
for(const {slug,unit} of read('index.json').lessons) if(unit===1)
  for(const beat of read(slug+'.json').beats) if(beat.answer?.mode==='choice')
    clips.push(acknowledgement('ap-biology',slug,beat.id,1));
if(new Set(clips.map(c=>c.key)).size!==22)throw Error('Missing acknowledgement');
const voice=await scriptVoice(process.argv.includes('--local'));
for(const {key,text} of clips){
  if(process.argv.includes('--cached') && !voice.cached?.(text))continue;
  const dest=new URL(key+'.mp3',folder);
  if(fs.existsSync(dest)&&!process.argv.includes('--force'))continue;
  const wav=await voice.render(text);
  const pcm=new Int16Array(wav.buffer,wav.byteOffset+44,(wav.length-44)/2);
  const enc=new Mp3Encoder(1,24000,64),parts=[];
  for(let j=0;j<pcm.length;j+=1152)parts.push(Buffer.from(enc.encodeBuffer(pcm.subarray(j,j+1152))));
  parts.push(Buffer.from(enc.flush()));
  fs.writeFileSync(dest,Buffer.concat(parts));
  console.log(key,(pcm.length/24000).toFixed(1));
}
// Keep each feedback URL tied to its own recording during partial migrations.
const revisions={};
for(const {key} of clips){
  const file=new URL(key+'.mp3',folder);
  if(fs.existsSync(file))revisions[key]=createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,12);
}
fs.writeFileSync(new URL('versions.json',folder),JSON.stringify(revisions,null,2)+'\n');
