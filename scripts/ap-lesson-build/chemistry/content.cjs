
const fs = require('node:fs');
const path = require('node:path');
const {makeLesson} = require('./lesson.cjs');

const unitCounts = [8,7,13,9,11,9,12,11,11];
const directory = path.join(__dirname, '../src/ap-chemistry');
const getFields = line => line.split('¦').map(x=>x.trim());
const getSteps = line => line.split('~').map(x=>x.trim());
function examples(lines, offset, topic) {
  const [label,scene,board] = getFields(lines[offset]);
  const [speech,check,question] = getFields(lines[offset+1]);
  const [right,wrong1,hint1,wrong2,hint2,feedback] = getFields(lines[offset+2]);
  const equation = getSteps(board);
  const steps = getSteps(speech);
  if (steps.length !== 3 || equation.length !== 3 || !feedback) throw Error('Invalid example ' + topic + ' at ' + offset);
  return {label,scene,equation,steps,check,question,feedback,title:'Check the evidence',
    options:[[right],[wrong1,hint1],[wrong2,hint2]]};
}
function read(unit) {
  const source = fs.readFileSync(path.join(__dirname, 'unit-' + unit + '.txt'), 'utf8');
  return source.trim().split(/\r?\n\s*\r?\n/).map((block,i) => {
    const lines = block.trim().split(/\r?\n/).map(s=>s.trim());
    const [topic,title,objective] = getFields(lines[0]);
    if (topic !== unit + '.' + (i+1) || lines.length !== 9) throw Error('Invalid record at ' + topic);
    const slug = topic.replace('.', '-') + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
    const [hook,claim,why,rule,trap,tip] = getFields(lines[1]);
    const [question,answer,c1,c2,next] = getFields(lines[8]);
    if (!objective || !tip || !next) throw Error('Missing lesson field at ' + topic);
    return {topic,title,objective,slug,hook,claim,why,rule,trap,tip,next,
      examples:[examples(lines,2,topic),examples(lines,5,topic)],
      open:{question,answer,criteria:[c1,c2]}};
  });
}
function load(topic) {
  const [unit, n] = topic.split('.').map(Number);
  const lesson = read(unit)[n-1];
  if (lesson?.topic !== topic) throw Error('Missing chemistry topic ' + topic);
  return makeLesson(lesson, lesson.next);
}
function install() {
  fs.mkdirSync(directory,{recursive:true});
  for (let i=1;i<=unitCounts.length;i++) {
    if (!fs.existsSync(path.join(__dirname, 'unit-' + i + '.txt'))) continue;
    const unit = read(i);
    if (unit.length !== unitCounts[i-1]) throw Error('Missing topics in Chemistry Unit ' + i);
    for (const {topic,slug} of unit) {
      fs.writeFileSync(path.join(directory,slug+'.cjs'),
        "module.exports = require('../../chemistry/content.cjs').load('" + topic + "');\n");
    }
    console.log('AP Chemistry Unit',i,unit.length,'topics');
  }
}
if (require.main === module) install();
module.exports = {load,read,unitCounts};
