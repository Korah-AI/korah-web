// Export a readable review copy of the spoken lines without animation markers.
const fs = require('node:fs');
const path = require('node:path');
const {parseSay} = require('../../../korah-bot/ap/js/lesson-format.js');
const {choiceSpeech} = require('../../../korah-bot/ap/js/lesson-speech.js');
const root = path.resolve(__dirname,'../../..');
const dir = path.join(root,'korah-bot/ap/data/ap-chemistry/lessons');
const load = name => JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8'));
const dest = path.join(root,'ap-media/chemistry-preview');
fs.mkdirSync(dest,{recursive:true});
const catalog = load('index').lessons;
const names=['','Atomic structure and properties','Compound structure and properties','Properties of substances and mixtures','Chemical reactions','Kinetics','Thermochemistry','Equilibrium','Acids and bases','Thermodynamics and electrochemistry'];
for (const unit of new Set(catalog.map(l=>l.unit))) {
 const lines=['# AP Chemistry · Unit '+unit+' · '+names[unit],''];
 for (const {topic,title,slug} of catalog.filter(l=>l.unit===unit)) {
  const lesson=load(slug);
  lines.push('## '+topic+' · '+title,'',lesson.objectives[0].statement,'');
  for (const b of lesson.beats) {
   lines.push('### '+b.title,'',parseSay(b.say).spoken,'');
   const a=b.answer;
   if (a?.mode==='choice') {
    for (const [i,o] of a.options.entries()) lines.push('- '+String.fromCharCode(65+i)+'. '+o.text);
    lines.push('','**Answer '+String.fromCharCode(65+a.answerIndex)+'**','');
    for(const [i,o] of a.options.entries())if(i!==a.answerIndex)lines.push('**If the student chooses '+String.fromCharCode(65+i)+'** '+choiceSpeech(o),'');
   }
   if (b.reveal) lines.push('**Explanation**','',parseSay(b.reveal.say).spoken,'');
   if (a?.mode==='open')lines.push('**Scoring criteria**','',...a.criteria.map(c=>'- '+c),'');
  }
 }
 fs.writeFileSync(path.join(dest,'Unit-'+unit+'-Scripts.md'),lines.join('\n'));
}
