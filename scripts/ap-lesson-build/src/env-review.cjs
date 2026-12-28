const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {definitions}=require('./env-course.cjs'),{parseSay,segmentsOf}=require('../../..'+'/korah-bot/ap/js/lesson-format.js');
const data=path.join(__dirname,'../../../korah-bot/ap/data/ap-environmental-science/lessons');
const map=[11,7,9,9,17,13,8,15,10].flatMap((n,i)=>Array.from({length:n},(_,j)=>(i+1)+'.'+(j+1)));
const rows=JSON.parse(fs.readFileSync(path.join(data,'index.json'))).lessons;
assert.deepEqual(rows.map(r=>r.topic),map);
const art=new Set(), numerics=new Set(), counts=[];
for(const row of rows){
 const lesson=JSON.parse(fs.readFileSync(path.join(data,row.slug+'.json')));
 const words=segmentsOf(lesson).reduce((t,s)=>t+parseSay(s.say).words.length,0);
 assert(words>=300&&row.beats>=11&&row.checks===3);
 assert.equal(lesson.beats.filter(b=>b.role==='example').length,2);
 const {art:icons,x,y,unitName}=definitions[row.topic];
 const apply=lesson.beats.find(b=>b.id==='apply');
 for(const beat of lesson.beats.filter(b=>b.answer?.mode==='choice')){
   assert.equal(new Set(beat.answer.options.map(o=>o.text)).size,4);
 }
 const answer=apply.answer.options[apply.answer.answerIndex].text;
 const q=parseSay(apply.say).spoken;
 const target=q.startsWith('How many')?Math.max(x/y,y/x):q.startsWith('Imagine')?Math.abs(2*Math.min(x,y)-Math.max(x,y)):q.startsWith('What value')?(x+y)/2:Math.abs(x-y);
 assert(Math.abs(target-Number(answer.match(/[\d.]+/)[0]))<.0051,row.topic);
 if(q.startsWith('This time'))assert(answer.startsWith(x>y?'increase':'decrease'));
 for(const [beat,set] of [['trace',art],['field',numerics]]){
   const shape=lesson.beats.find(b=>b.id===beat).draw.map(d=>d.el.d).filter(Boolean).join('');
   assert(!set.has(shape),row.topic);set.add(shape);
 }
 counts.push('| '+[row.topic,row.title,words,icons.join(' → '),x+' → '+y+' '+unitName].join(' | ')+' |');
}
console.log('APES',rows.length,'topics,',art.size,'mechanism diagrams,',numerics.size,'field diagrams. Counts, geometry, choices and quantitative keys passed.');
fs.writeFileSync(path.join(__dirname,'../ENVIRONMENTAL-SCIENCE-REVIEW.md'),[
'# Environmental science course review','',
'The [Fall 2026 College Board framework](https://apcentral.collegeboard.org/media/pdf/ap-environmental-science-course-and-exam-description.pdf) supplies the ordered topic map. The 99 lesson IDs match the nine unit counts of 11, 7, 9, 9, 17, 13, 8, 15 and 10. No topic exclusions. Examples use hypothetical field data for practice, with all measurements expressed on the board. The observations are illustrative and do not establish causal effects.',
'',
'Each lesson uses a three-stage environmental process and a measurement comparison. The sketch library deliberately reuses familiar organisms, sites and equipment across related topics. The second scene reuses a common zero baseline with topic-specific quantities and illustrations. Both observations are revisited under a changed condition. Surface temperature differences involving Celsius and sound levels involving decibels are additive comparisons. Changes in percentages use percentage points.',
'',
'The compiler checks all scripts. The local src/env-review.cjs audit verifies topic order, two examples per lesson, minimum word count, unique paired diagram geometry, distinct options and 99 independently recalculated comparison keys. The first full browser layout run passed 99 lessons. Signed-in progress, live grading, final audio, subject-expert review, a visual review at multiple device sizes and deployment remain separate. For narration review, check the pronunciation of El Niño, La Niña, pH, runoff, redox terms, r and K selection, and decimal values.',
'',
'| Topic | Lesson | Script words | Illustration sequence | Example readings |','| --- | --- | ---: | --- | --- |',...counts,''].join('\n'));

