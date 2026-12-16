const { text, rect, line } = require('./helpers.cjs');

const note = (s,y=50,color='blue',size=30,x=600,w=970) =>
  text(x,y,s,{anchor:'middle',color,size,w});
const card = (s,color='blue') => ({say:'[[note:12]]'+s,draw:{note:note(s,45,color)}});
const sentences = s => s.split(/(?<=[.?!]) +/);
function notes(s) {
  const parts=sentences(s);
  const draw={};
  let y=40;
  const say=parts.map((p,i)=>{
    draw['s'+i]=note(p,y,i?'muted':'blue',27);
    y+=55+Math.ceil(p.length/55)*40;
    return '[[s'+i+':'+p.split(/\s+/).length+']]'+p;
  }).join(' ');
  return {draw,say};
}

module.exports = function lesson(d) {
  const {topic,slug,title,steps:[,b],values:[measure,left,l,right,r]}=d;
  const [unit,num]=topic.split('.').map(Number);
  const beats=[];
  function teach(id,role,title,part) { beats.push({id,kind:'teach',role,title,...part}); }
  function choice(id,title,part,key,wrong,feedback,reveal) {
    const options=wrong.map((text,i)=>({text,misconception:feedback[i]}));
    const answerIndex=(num+unit+beats.length)%3;
    options.splice(answerIndex,0,{text:key});
    beats.push({id,title,kind:'check',role:'idea',...part,
      answer:{mode:'choice',options,answerIndex},reveal});
  }
  const {hero,ask,trace}=require('./atlas/index.cjs')(d);
  teach('hook','hook',title,{draw:{note:note(d.hook),...hero},say:'[[note:10]]'+ask});
  teach('mechanism','idea','How it works',notes(d.concept));
  teach('trace','idea','Trace the connection',trace);
  choice('concept','Check your reasoning',card(d.question),d.key,d.distractors,
    [d.hint, d.hint.split('. ').slice(-1)[0]+' Think about '+b.toLowerCase()+'.'],
    notes(d.key+'. '+d.hint));
  const bar=(x,v,color)=>{
    const h=240*v/Math.max(l,r);
    return rect(x-80,400-h,160,h,{color,fill:color});
  };
  const graph={
    heading:note('Practice data • '+measure,32),
    base:[line(190,400,1010,400,{color:'ink'}),line(190,400,190,148,{color:'ink'}),
      ...[0,1,2,3,4].flatMap(i=>{
        const y=400-60*i;
        return [line(178,y,190,y,{color:'ink',width:2}),
          note(String(+((Math.max(l,r)*i/4).toPrecision(4))),y-15,'muted',20,119,108),
          ...(i?[require('./helpers.cjs').path(Array.from({length:40},(_,j)=>'M'+(195+j*20)+' '+y+' L'+(206+j*20)+' '+y).join(' '),{color:'muted',width:1})]:[])];
      })],
    left:note(left,435,'blue',26,390,390),first:bar(390,l,'blue'),
    one:note(l,100,'blue',28,390,240),
    right:note(right,435,'teal',26,810,390),second:bar(810,r,'teal'),
    two:note(r,100,'teal',28,810,240)
  };
  const read='[[heading:9]][[base:6]]Here are some sample values for '+measure.toLowerCase()+'. [[left:6]][[first:6]][[one:5]]On the left, '+left+', we have '+l+'. [[right:6]][[second:6]][[two:5]]On the right, '+right+', we have '+r+'.';
  teach('graph','example','Read the data',{say:read+' [[>base]]Both bars start at zero. Which one is taller, and by how much?',draw:graph});
  const high=Math.max(l,r),low=Math.min(l,r),gap=high-low;
  const [question,correct,...others]=require('./biology-data-checks.json')[topic];
  const diff=high+' − '+low+' = '+gap;
  teach('distinction','mistake','Difference or explanation?',{
    say:'[[gap:9]]The gap between these readings is '+gap+'. [[why:12]]That tells us how far apart they are. What might explain the difference?',
    draw:{gap:note(diff,45),why:note('What explains the difference?',180,'teal')}
  });
  teach('interpret','example','What the comparison tells us',notes(d.example));
  choice('compare','Compare the values',{
    say:'[[data:10]]'+left+', '+l+'. '+right+', '+r+'. [[ask:9]]'+question,
    draw:{data:note(left+' = '+l+'     •     '+right+' = '+r,35),ask:note(question,140,'teal',28)}
  },correct,others,[sentences(d.example)[0],sentences(d.example).slice(-1)[0]],
  notes(correct+'. '+d.example));
  teach('evidence','exam-tip','Build an explanation',{
    say:'[[claim:9]]First, give your answer in a sentence. [[link:9]]Then explain the biology behind it. For this problem, think back to '+b.toLowerCase()+'. [[why:9]]If you get stuck, try finishing the sentence out loud.',
    draw:{claim:note('What would you expect?',45),link:note(b,155,'teal'),why:note('I expect … because …',260,'green')}
  });
  beats.push({id:'apply',kind:'check',role:'example',title:'Explain in your own words',...card(d.transfer),
    answer:{mode:'open',via:'text',expected:d.result+' '+d.reason,criteria:[d.result,d.reason]},
    reveal:notes(d.result+' '+d.reason)});
  teach('summary','recap','Bring it together',{
    say:'[[start:18]]'+d.hook+' [[answer:'+d.concept.split(' ').length+']]'+d.concept+(d.next?' [[next:18]]Here’s the next question. '+d.next:''),
    draw:{start:note(d.hook,35),answer:note(d.concept,165,'teal',24),...(d.next?{next:note(d.next,470,'green',26)}:{})}
  });
  return {slug,unit,topic,title,objectives:[{code:topic,statement:d.transfer}],beats};
};
