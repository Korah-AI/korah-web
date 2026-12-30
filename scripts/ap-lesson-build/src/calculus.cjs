const {text,path,math}=require('./helpers.cjs');
const {eq}=require('./calculus-pen.cjs');
const scenes={...require('./calculus-limits.cjs').scenes,...require('./calculus-derivatives.cjs'),
 ...require('./calculus-integrals.cjs'),...require('./calculus-solids.cjs')};
const comparisons=require('./calculus-comparisons.cjs');
const note=(s,y=50,color='blue',size=28)=>text(600,y,s,{anchor:'middle',color,size,w:1030});
const formula=(s,y)=>eq(s,y,s.length>75?27:s.length>42?32:37);
const nwords=s=>s.trim().split(/\s+/).length;
const ink=(id,s)=>'[['+id+':'+nwords(s)+']]'+s;
const card=(s,id='question')=>({say:ink(id,s),draw:{[id]:note(s)}});
const mathText=s=>'\\('+s+'\\)';
const parts=s=>s.split(/(?<=[.?!]) +/);
function sketch(view,rule) {
  const words=view.words.split(' '), draw={}, starts=words.map(()=>[]);
  const end=words.length-5;
  view.layers.forEach((layer,i)=>layer.forEach((el,k)=>{
    const id='layer-'+i+'-'+k;
    draw[id]=el;
    const index=Math.floor(end*(i+k/layer.length)/view.layers.length);
    starts[index].push('[['+id+':5]]');
  }));
  const focus='layer-'+(view.layers.length-1)+'-0';
  starts[end].push('[[>'+focus+']]','[[label:3]]');
  starts[end+3].push('[[underline:2]]');
  draw.relationship=eq(rule,588,rule.length>65?24:29);
  starts[end+1].push('[[relationship:4]]');
  draw.label=note(view.caption,505,'teal',27);
  const w=Math.min(380,view.caption.length*6.6);
  draw.underline=path('M'+(600-w)+' 556 Q600 550 '+(600+w)+' 556',{color:'teal',width:3});
  return {say:words.map((s,i)=>starts[i].join('')+s).join(' '),draw};
}
function derivation(rows,speech){
  const words=speech.split(' '),draw={};
  const ids=['given','step','result'];
  for(let i=0;i<3;i++){
    const start=Math.floor(i*words.length/3),stop=Math.floor((i+1)*words.length/3);
    draw[ids[i]]=formula(rows[i],[35,210,400][i]);
    draw[ids[i]].color=['blue','ink','teal'][i];
    words[start]='[['+ids[i]+':'+(stop-start)+']]'+words[start];
  }
  words[words.length-3]='[[>result]]'+words[words.length-3];
  return {say:words.join(' '),draw};
}
function choice(id,title,part,options,hints,slot,reveal){
  const [key,...others]=options;
  const choices=others.map((text,i)=>({text,misconception:hints[i]}));
  choices.splice(slot,0,{text:key});
  return {id,title,kind:'check',role:'idea',...part,answer:{mode:'choice',options:choices,answerIndex:slot},reveal};
}
module.exports=d=>{
  const [unit,num]=d.topic.split('.').map(Number);
  const scene=scenes[d.topic];
  const beats=[];
  const teach=(id,role,title,content)=>beats.push({id,kind:'teach',role,title,...content});
  const slot=(num+unit*2)%3;
  const [question,...answers]=d.choice;
  const [given,step,result,...alternatives]=d.practice;
  const [lead,...rest]=parts(d.concept);
  teach('opening','hook',d.title,{say:ink('hook',d.hook)+' '+ink('model',d.start),
    draw:{hook:note(d.hook,38),model:formula(d.worked[0],216)}});
  teach('visual','idea','Follow the drawing',{...sketch(scene,d.rule),dx:d.topic==='4.1'?-65:0});
  teach('principle','idea','The key idea',{
    say:ink('idea',lead)+' '+ink('rule',rest.join(' ')||'Notice how the notation captures that relationship.'),
    draw:{idea:note(lead,42),rule:formula(d.rule,218)}});
  teach('worked','example','Work through the first case',derivation(d.worked,d.first));
  beats.push(choice('concept','Check the reasoning',card(question),answers,
    [parts(d.trap)[0],parts(d.concept).at(-1)],slot,
    {say:ink('key',answers[0]+'. '+lead),draw:{key:note(answers[0],48,'green')}}));
  teach('pitfall','mistake','A useful distinction',{say:ink('clue',d.trap)+' [[>clue]]'+
    ['If that felt close, look back at the marked step.','Take a breath and check that step once more.','Try describing the difference in your own words.'][slot],
    draw:{clue:note(d.trap,40,'pink')}});
  beats.push(choice('practice','Try the next case',
    {say:ink('ask',d.prompt).replace('[[ask','[[case:6]][[ask'),draw:{ask:note(d.prompt,38),case:formula(given,191)}},
    [result,...alternatives].map(mathText),
    d.hints,(slot+1)%3,
    derivation(d.practice,d.second)));
  teach('second','example','See the second case',sketch(comparisons[d.topic],d.rule));
  const [tip,...explain]=parts(d.tip);
  teach('exam','exam-tip','Make your reasoning visible',{
    say:ink('tip',tip)+' '+ink('rule',explain.join(' ')||'Point to the part of your work that justifies this step.'),
    draw:{tip:note(tip,35),rule:formula(d.rule,208)}});
  beats.push({id:'transfer',kind:'check',role:'idea',title:'Explain your reasoning',...card(d.transfer+' Show your reasoning.'),
    answer:{mode:'open',via:'either',expected:d.result+' '+d.reason,criteria:[d.result,d.reason]},
    reveal:{say:ink('claim',d.result)+' '+ink('why',d.reason),draw:{claim:note(d.result,34,'green'),why:note(d.reason,212,'blue',26)}}});
  const next=d.next||'Can you now trace a volume all the way back to its slice, its area and its bounds?';
  teach('recap','recap','Connect the ideas',{say:ink('rule',d.concept)+' [[>rule]]'+ink('next',next),
    draw:{rule:formula(d.rule,45),next:note(next,235,'teal')}});
  return {slug:d.slug,title:d.title,topic:d.topic,unit,objectives:[{code:d.topic,statement:d.transfer}],beats};
};

