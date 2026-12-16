const {at,t,ar,p}=require('./pen.cjs');
const atlas={...require('./cells.cjs'),...require('./energy.cjs'),...require('./genetics.cjs'),...require('./evolution.cjs'),...require('./ecology.cjs')};
// Stagger ink in small groups, leaving time to see the completed drawing.
// Cues use existing board objects so scrubbing, replay and reduced motion
// share the same geometry as narration.
function ink(draw,prefix,objects,speech,point) {
  const words=speech.split(/\s+/);
  const end=Math.max(0,words.length-4);
  const marks=words.map(()=>[]);
  objects.forEach((el,i)=>{
    const id=prefix+i;
    draw[id]=el;
    // Reserve the final stroke for the underline after the caption is legible.
    const caption=objects.length-2;
    const start=prefix!=='intro' && i>=caption
      ? (i===caption ? end : end+2)
      : Math.floor(i*end/objects.length);
    marks[start].push('[['+id+':'+(i===caption && prefix!=='intro'?2:i===0?6:4)+']]');
  });
  const cue=Math.max(0,words.length-3);
  words[cue]='[[>'+point+']]'+words[cue];
  return words.map((word,i)=>marks[i].join('')+word).join(' ');
}
module.exports=function illustrate(d){
  const {cover,frames}=atlas[d.topic];
  const hero={};
  const keys=require('./keys.cjs')[d.topic];
  const inset=(i,x)=>[
    p('M'+(x-131)+' 202 L'+(x-131)+' 175 L'+(x-105)+' 175 M'+(x+105)+' 175 L'+(x+131)+' 175 L'+(x+131)+' 202 M'+(x-131)+' 346 L'+(x-131)+' 373 L'+(x-105)+' 373 M'+(x+105)+' 373 L'+(x+131)+' 373 L'+(x+131)+' 346','muted',null,2),
    ...at(frames[i].art,x-112,185,.8),t(x,389,frames[i].title,i?'teal':'blue',21)
  ];
  const ask=ink(hero,'intro',[...at(cover,390,135,1.5),...inset(0,200),...inset(2,1000)],d.hook+' Take a moment to make a prediction. We can check it together.','intro0');
  const draw={};
  const say=frames.map(({art,title,words},i)=>{
    const id='frame'+i+'-',x=220+380*i;
    const objects=[...(i?[ar(x-217,194,x-162,194)]:[]),...at(art,x-140,83),
      t(x,339,title,['blue','teal','pink'][i],25)];
    const w=Math.min(139,title.length*6.1);
    objects.push(p(`M${x-w} 382 Q${x} 376 ${x+w} 382`,['blue','teal','pink'][i],null,3));
    const speech=ink(draw,id,objects,words,id+(i?1:0));
    const last=id+(objects.length-1);
    draw[last]=[draw[last],t(x,400,keys[i],'ink',20)];
    return speech;
  }).join(' ');
  return {hero,ask,trace:{draw,say}};
};

