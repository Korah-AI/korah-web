// Independent AP Chemistry coverage and storyboard checks. Run after compile.cjs ap-chemistry.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../../korah-bot/ap');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'data/ap-chemistry/lessons',name+'.json')));
const ctx={}; vm.runInNewContext(fs.readFileSync(path.join(root,'vendor/katex/katex.min.js'),'utf8'),ctx);
const counts=[8,7,13,9,11,9,12,11,11]; // CED 2024, pp 17–20
const expected=counts.flatMap((n,i)=>Array.from({length:n},(_,j)=>(i+1)+'.'+(j+1)));
const {lessons}=read('index'), problems=[], review=[], seen=new Map(), slugs=new Set();
let scenes=0,mcq=0,open=0,min=Infinity;
const filter=process.argv[2];
const topics=expected.filter(id=>!filter||id.startsWith(filter+'.'));
const rows=lessons.filter(l=>!filter||l.unit===Number(filter));
if(rows.map(l=>l.topic).join()!==topics.join()) problems.push('Topic order or coverage differs from CED: '+topics.filter(t=>!rows.some(l=>l.topic===t)));
for(const {topic,slug} of rows){
 const l=read(slug),bad=s=>problems.push(topic+' '+s);
 if(slugs.has(slug)||l.topic!==topic||l.slug!==slug||l.course!=='ap-chemistry'||+topic.split('.')[0]!==l.unit)bad('metadata');
 slugs.add(slug);
 const parts=l.beats.flatMap(b=>[b,b.reveal].filter(Boolean));
 const words=parts.reduce((n,b)=>n+b.audio.wordStartsMs.length,0);
 min=Math.min(min,words);
 if(words<300)review.push(topic+' short script '+words);
 if(l.beats.length<11||l.beats.filter(b=>b.role==='example').length<2)bad('depth');
 let drawings=0,c=0,f=0;
 for(const b of parts){
   const data=b.draw||[], geo=data.filter(({el:e})=>['path','line','ellipse','rect','curve','dot'].includes(e.type));
   if(geo.length>=4){
     drawings++;scenes++;
     if(new Set(data.map(g=>g.atWord)).size<3||!b.cues?.some(q=>q.point))bad('timing or focus '+b.id);
     const key=JSON.stringify(geo.map(({el:e})=>[e.type,e.d,e.x,e.y,e.x1,e.y1,e.x2,e.y2,e.cx,e.cy,e.rx,e.ry,e.w,e.h,e.f]));
     if(seen.has(key))review.push(topic+' '+b.id+' same geometry as '+seen.get(key));
     seen.set(key,topic+' '+b.id);
   }
   const a=b.answer;
   if(a?.mode==='choice'){
     c++;mcq++;
     if(new Set(a.options.map(o=>o.text.trim())).size!==a.options.length||!a.options[a.answerIndex])bad('options '+b.id);
     for(const [i,o] of a.options.entries()){
       if(i!==a.answerIndex&&!o.misconception)bad('hint '+b.id);
       for(const m of o.text.matchAll(/\\\((.*?)\\\)/g))try{ctx.katex.renderToString(m[1],{throwOnError:true})}catch(e){bad(e.message)}
     }
   }
   if(a?.mode==='open'){open++;f++;if(!a.criteria?.length)bad('criteria')}
 }
 if(drawings<2||c<2||f<1)bad('drawings or checks missing: '+[drawings,c,f]);
}
console.log({lessons:rows.length,scenes,uniqueGeometry:seen.size,mcq,open,minWords:min});
for(const x of review)console.warn('Review',x);
for(const x of problems)console.error('Error',x);
if(problems.length||review.length)process.exitCode=1;

