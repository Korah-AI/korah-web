import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {parseSay,segmentsOf} from '../../korah-bot/ap/js/lesson-format.js';
import {wave,included,validateScope} from './guided-scope.mjs';
import {choiceSpeech} from '../../korah-bot/ap/js/lesson-speech.js';
import {acknowledgement} from '../../korah-bot/ap/js/lesson-encouragement.js';

const data=new URL('../../korah-bot/ap/data/',import.meta.url);
const output=new URL('../../.korah-voice/guided-soft/',import.meta.url);
const read=file=>JSON.parse(fs.readFileSync(new URL(file,data),'utf8'));
const queue=new Map(), counts={};
const courses=fs.readdirSync(data).filter(c=>included(c)&&fs.existsSync(new URL(c+'/lessons/index.json',data))).sort();
const lessons=courses.map(course=>{
  const rows=read(course+'/lessons/index.json').lessons.filter(r=>included(course,r));
  validateScope(course,rows);
  if (!rows.length || new Set(rows.map(l=>l.slug)).size!==rows.length) throw Error(course+' invalid index');
  counts[course]={lessons:rows.length,narration:0,hints:0};
  return rows;
});
const feedback=new Map();
function add(text,course,slug,key){
  if(!text?.trim())throw Error([course,slug,key,'missing text'].join(' '));
  const id=createHash('sha256').update(text,'utf8').digest('hex');
  if(!queue.has(id))queue.set(id,{id,text,course,slug,key});
}
// Alternate courses between complete lessons. Render reusable feedback once.
for(let i=0;i<Math.max(...lessons.map(rows=>rows.length));i++){
  for(const [j,course] of courses.entries()){
    if(!lessons[j][i])continue;
    const {slug}=lessons[j][i];
    const lesson=read(course+'/lessons/'+slug+'.json');
    const segments=segmentsOf(lesson);
    if(!segments.length)throw Error('Missing script '+slug);
    for(const seg of segments){
      add(parseSay(seg.say).spoken,course,slug,seg.key);
      counts[course].narration++;
    }
    for(const beat of lesson.beats)if(beat.answer?.mode==='choice'){
      beat.answer.options.forEach((option,k)=>{
        if(k===beat.answer.answerIndex)return;
        add(choiceSpeech(option),course,slug,beat.id+'-hint-'+k);
        counts[course].hints++;
      });
      for(const n of [1,2]){
        const {key,text}=acknowledgement(course,slug,beat.id,n);
        if(feedback.has(key)&&feedback.get(key)!==text)throw Error('Conflicting feedback '+key);
        feedback.set(key,text);
        add(text,course,slug,'praise-'+key);
      }
    }
  }
}
if(!queue.size||(!wave&&feedback.size<22)||(wave&&courses.length<2))throw Error('Incomplete queue');
fs.mkdirSync(output,{recursive:true});
const tmp=new URL('queue.'+process.pid+'.tmp',output);
fs.writeFileSync(tmp,JSON.stringify([...queue.values()],null,2)+'\n');
fs.renameSync(tmp,new URL(wave?'wave-one.json':'queue.json',output));
console.table(counts);
console.log(feedback.size,'feedback files,',queue.size,'unique recordings total');
