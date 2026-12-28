// Run from any directory. Only count lesson audio with files and word timings.
const fs=require('node:fs'),path=require('node:path');
const {LESSON_COURSES,segmentsOf,parseSay}=require('../../korah-bot/ap/js/lesson-format.js');
const dir=path.resolve(__dirname,'../../.korah-voice/guided-soft');
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const jobs=fs.existsSync(path.join(dir,'wave-one.json'))?read(path.join(dir,'wave-one.json')):[];
const cached=new Set(jobs.filter(j=>fs.existsSync(path.join(dir,j.id+'.wav'))).map(j=>j.id));
let lessons=0, complete=0;
for(const c of LESSON_COURSES){
 const root=path.resolve(__dirname,'../../korah-bot/ap/data',c,'lessons');
 const rows=read(path.join(root,'index.json')).lessons;
 let full=0,spoken=0,total=0;
 const positions=[0,0,0,0];
 for(const row of rows){
  const l=read(path.join(root,row.slug+'.json'));
  for(const {answer:a} of l.beats){
   if(a?.mode!=='choice')continue;
   positions[a.answerIndex]++;
   if(new Set(a.options.map(o=>o.text.trim().toLowerCase())).size!==a.options.length){
    console.error(c,row.topic,'duplicate options');process.exitCode=1;
   }
  }
  const segments=segmentsOf(l);
  const voiced=segments.filter(({audio:a,say})=>a?.url&&a.durationMs>0&&a.wordStartsMs?.length===parseSay(say).words.length&&fs.existsSync(path.join(root,a.url)));
  if(voiced.length===segments.length)full++;
  total+=segments.length;spoken+=voiced.length;
 }
 lessons+=rows.length;complete+=full;
 console.log(c,full+'/'+rows.length,'fully voiced,',spoken+'/'+total,'clips, answer positions',positions.join('/'));
}
console.log(lessons,'lessons,',complete,'fully voiced,',cached.size+'/'+jobs.length,'unique expansion recordings cached');
