// Compare against Fall 2026 course maps. Pass e.g. ap-physics-1 1 to enqueue a reviewed unit.
const fs=require('fs'), path=require('path'), {execFileSync}=require('child_process');
const {parseSay,segmentsOf,validateLesson}=require('../../korah-bot/ap/js/lesson-format.js');
const expected={'ap-physics-1':[5,9,5,4,6,6,4,4],'ap-precalculus':[14,15,15],
 'ap-physics-2':[6,7,8,4,4,9,8],'ap-physics-c-mechanics':[5,10,5,4,6,6,5],
 'ap-environmental-science':[11,7,9,9,17,13,8,15,10],'ap-us-government':[9,15,13,10,13],
 'ap-psychology':[6,8,9,7,5],'ap-us-history':[7,8,13,14,12,14,15,15,7]};
const manifest=path.join(__dirname,'wave-one.json'),ready=JSON.parse(fs.readFileSync(manifest));
const [name,unit]=process.argv.slice(2);
let found=false;
for(const [c,counts] of Object.entries(expected)){
 if(name&&name!==c)continue;
 const dir=path.join(__dirname,'../../korah-bot/ap/data',c,'lessons');
 if(!name&&!fs.existsSync(path.join(dir,'index.json')))continue;
 const rows=JSON.parse(fs.readFileSync(path.join(dir,'index.json'))).lessons;
 for(const [i,n] of counts.entries()){
  const number=i+1+(c==='ap-physics-2'?8:0);
  if(unit&&number!==+unit)continue;
  const topics=Array.from({length:n},(_,j)=>number+'.'+(j+1));
  const batch=rows.filter(r=>r.unit===i+1);
  if(batch.map(r=>r.topic).join()!==topics.join()){
    console.log(c,i+1,batch.length+'/'+n,'incomplete');if(name)throw Error('Check topics');continue;
  }
  for(const row of batch){
   const l=JSON.parse(fs.readFileSync(path.join(dir,row.slug+'.json')));
   const errors=validateLesson(l);
   const segs=segmentsOf(l),words=segs.reduce((a,b)=>a+parseSay(b.say).words.length,0);
   const scenes=l.beats.filter(b=>b.draw.filter(d=>['path','line','arrow','ellipse','dot','axes'].includes(d.el.type)).length>=3);
   if(errors.length||words<300||scenes.length<2)console.warn(c,l.topic,words,scenes.length,...errors);
   if(name&&(errors.length||words<300||scenes.length<2))throw Error('Review '+row.slug);
   console.log(c,l.topic,words,scenes.length,segs.filter(s=>s.audio.url).length+'/'+segs.length);
  }
  if(name){ready[c]=[...new Set([...(ready[c]||[]),...topics])].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));found=true}
 }
}
if(name){
 if(!found)throw Error('Unknown batch');
 fs.writeFileSync(manifest+'.tmp',JSON.stringify(ready,null,2)+'\n');
 fs.renameSync(manifest+'.tmp',manifest);
 execFileSync(process.execPath,[path.join(__dirname,'guided-queue.mjs')],{stdio:'inherit',env:{...process.env,KORAH_GUIDED_SCOPE:'wave-one'}});
}
