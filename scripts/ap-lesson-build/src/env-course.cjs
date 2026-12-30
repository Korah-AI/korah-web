const {teach,row,mc,fr,under,txt,note,arc,p,o,seq,I,M,B,P,V,G,Y}=require('./physics-one.cjs');
const {at}=require('./atlas/pen.cjs');
const A=require('./env-art.cjs'),titles=require('./env-map.cjs'),fs=require('node:fs'),path=require('node:path');
const slug=id=>id.replace('.','-')+'-'+titles[id].toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const course={},definitions={};
function read(unit,raw){
 raw.trim().split('\n').forEach((line,i)=>{
 const id=unit+'.'+(i+1),parts=line.trim().split('|');
 if(parts.length!==12||!titles[id])throw Error('Invalid fields '+id+' '+parts.length);
 const [arts,labels,a,b,c,task,key,trap,fix,trial,q,response]=parts;
 const art=arts.split(' '), names=labels.split('/'),[x,y,measure,before,after,unitName]=trial.split('~');
 if(art.length!==3||!art.every(k=>A[k])||names.length!==3||!unitName||!Number(x)||!Number(y)||+x===+y||key>3||key<1)throw Error('Check '+id+' '+arts+' '+trial);
 definitions[id]={art,names,a,b,c,task,k:+key-1,trap,fix,measure,before,after,unitName,x:+x,y:+y,q,response};
 });
}
const nice=n=>Number(n.toFixed(2));
function sentence(s){return /[.!?]$/.test(s)?s:s+'.'}
function build(id){
 const {art,names,a,b,c,task,k,trap,fix,measure,before,after,unitName,x,y,q,response}=definitions[id],title=titles[id],unit=+id[0],i=+id.split('.')[1];
 const ids=Object.keys(titles),prev=definitions[ids[ids.indexOf(id)-1]],next=definitions[ids[ids.indexOf(id)+1]];
 const lead=prev?'Last time, we compared '+prev.x+' and '+prev.y+' '+prev.unitName+' for '+prev.measure.toLowerCase()+'. '+['Keep that habit of checking units.','Carry that comparison into a different setting.','Let’s use that same habit of asking what changed.'][i%3]:'Start at the edge of a pond. We can list every living thing here and still miss half the story.';
 const intro=[a,b,c].map((s,j)=>{
 const x=220+j*380;
 return [sentence(s),...(j?[arc(x-219,198,x-151,198)]:[]),...at(A[art[j]],x-140,80),txt(x,330,names[j],[B,V,P][j],24)];
 });
 const diff=nice(Math.abs(y-x)),dir=y>x?'increase':'decrease',opposite=y>x?'decrease':'increase',change=diff+' '+(unitName==='percent'?'percentage points':unitName),base=x+' '+unitName,final=y+' '+unitName,trend=dir+' of '+change;
 const graph=(x,y,n,group,col,key)=>{
 const height=200*n/Math.max(...[definitions[id].x,definitions[id].y]);
 return [p('M'+(x-58)+' '+y+' L'+(x-58)+' '+(y-height)+' L'+(x+58)+' '+(y-height)+' L'+(x+58)+' '+y+'Z',I,col),txt(x,y-height-45,n,col,23),txt(x,y+20,group,col,21),...at(A[key],x+84,y-117,.52)];
 };
 let correct=names[k],hints=names.map((s,j)=>j===k?[s]:[s,'That label goes with this observation. '+sentence([a,b,c][j])+' Compare its role with the one the question asks about.']);
 hints.push(['None of these','One of the three stages fits. '+sentence(fix)]);
 const steps=[x,y].sort((a,b)=>b-a), high=steps[0],low=steps[1],scale=high/low;
 const questionType=['percent','decibels','degrees Celsius','degrees','species'].includes(unitName)||(i%4===1&&nice(Math.abs(high-2*low))===diff)?3:i%4;
 const challenge=questionType===0?['How many times as large is the larger measurement?','Divide by the smaller reading.',nice(scale)+' times',[[nice(1/scale)+' times','That reverses the division. Start with the larger reading.'],[nice(scale+1)+' times','You added one whole baseline to the quotient.'],[nice(scale+2)+' times','Try multiplying your result by the smaller reading. Would it reconstruct the larger one?']],'Divide '+high+' by '+low+'. The larger amount is about '+nice(scale)+' times as large.']:
 questionType===1?['Imagine that the smaller value doubles. How far apart are the two values now?',low+' × 2 compared with '+high,nice(Math.abs(high-2*low))+' '+unitName,[[change,'That was the gap before doubling.'],[nice(high+2*low)+' '+unitName,'This is a sum. Find a distance between two values.'],[nice(high+3*low)+' '+unitName,'Only double the smaller reading, then compare.']],'Double '+low+' to get '+nice(2*low)+'. Compare that with '+high+'. The new gap is '+nice(Math.abs(high-2*low))+' '+unitName+'.']:
 questionType===2?['What value lies exactly halfway between these readings?','Find the midpoint.',nice((x+y)/2)+' '+unitName,[[nice(x+y)+' '+unitName,'Divide that sum by two.'],[low+' '+unitName,'That is the lower endpoint. Move halfway up the gap.'],[high+' '+unitName,'That is the upper endpoint. Back up half the gap.']],'Add '+x+' and '+y+' and split that sum in half. The midpoint is '+nice((x+y)/2)+' '+unitName+'.']:
 ['This time work backward from '+after+' to '+before+'. Which description fits?',final+' → '+base,opposite+' of '+change,[[trend,'That describes the original direction. Start on the second bar.'],[opposite+' of '+nice(x+y)+' '+unitName,'That adds both readings. Look for the gap between them.'],['No change','The two readings differ. Try subtracting one from the other.']],'Traveling from '+y+' to '+x+' gives a gap of '+change+' in the opposite direction.'];
 const [prompt,cue,right,wrong,explanation]=challenge;
 const delta=Math.min(low,Math.max(1,Math.round(diff/4)));
 const revised=nice(low+delta),newGap=nice(high-revised),which=x<y?before:after;
 const unitDiff=unitName==='percent'?'percentage points':unitName;
 const roundTrip=nice(newGap+revised);
 const example= row('revise','example','A revised observation',
 ['A second field team has a correction for '+which+'. Their revised reading is '+revised+' '+unitName+'. The other reading stays at '+high+'.',which+'   •   '+low+' → '+revised],
 ['Before recalculating, notice that the smaller reading moved closer to the other one. Subtract '+revised+' from '+high+'. The new gap is '+newGap+' '+unitDiff+'.',high+' − '+revised+' = '+newGap],
 ['Let’s check. Add the gap to the revised reading. We recover '+roundTrip+', which is the unchanged measurement.',revised+' + '+newGap+' = '+roundTrip]);
 const why=sentence([a,b,c][k]);
 const frAnswer=response.split('~');
 if(frAnswer.length!==2)throw Error('Need two claims '+id);
 const beats=[
 row('hook','hook','Open the field notebook',[lead,prev?prev.measure+'   •   '+prev.x+' → '+prev.y:'A pond at midday'],['Here’s what we need to explain. '+task,'Look for the mechanism']),
 teach('trace','idea',title,...intro,['Start with the observation in the middle and explain how it fits here.',under(383)]),
 row('reason','idea','What connects the observations?',['Try describing the middle sketch from memory. Which process or condition does it show?',names[1]],['Now put it between the other two observations. '+sentence(b),names[0]+'   •   '+names[2]]),
 mc('identify','Read the evidence',task,[task],hints,'Yes, '+correct.toLowerCase()+' fits that particular clue. '+why,correct),
 row('trap','mistake','Test a tempting claim',['Someone tells us, “'+trap+'” What might that leave out?','Check this claim',],[sentence(fix)+' If that caught you, compare those two statements once more.','What the evidence supports']),
 teach('field','idea',measure,['Here’s an illustrative comparison. Read the common scale in '+unitName+'. Both bars start at zero.',txt(600,21,measure+' ('+unitName+')',V,25),p('M218 93 L218 386 L980 386 M208 386 L228 386',I),txt(181,372,0,I),p(seq(4,j=>'M211 '+(336-j*50)+' L225 '+(336-j*50)).join(' '),M,null,2),txt(163,172,high,I)],
 ['For '+before+', we record '+base+'. Let’s draw that first value and keep it as our reference.',graph(347,386,x,before,B,art[0])],
 ['For '+after+', the reading is '+final+'. Follow the top of this bar back toward the first one.',graph(748,386,y,after,P,art[2]),arc(910,94,762,386-200*y/Math.max(x,y)+14)],
 ['Which bar is taller? We should know the direction before doing any arithmetic.',note(before+' → '+after,504)],['Hold onto that first prediction.',under(562)]),
 row('compare','example','How large is the change?',['From '+before+' to '+after+', the measurement goes '+(y>x?'up':'down')+'. For the size of the gap, subtract '+low+' from '+high+'.',steps.join(' − ')+' = '+diff],['The difference is '+change+'. Add that back to the smaller measurement and you should recover the larger one.',steps[1]+' + '+diff+' = '+steps[0]]),
 mc('apply','Change the comparison',prompt,[base+'   •   '+final,cue],[[right],...wrong],'You tracked the right comparison. '+explanation,right),example,
 row('evidence','exam-tip','Separate evidence and explanation',['If the question asks you to describe the data, name the measured quantity and include its units. Here that’s '+measure.toLowerCase()+' in '+unitName+'.',measure],['If it asks you to explain, connect your result to a process. '+sentence(fix),'Observation → mechanism']),
 fr(q,[q],frAnswer.map(sentence),frAnswer.map(sentence).join(' '),'Check your reasoning'),
 row('recap','recap','Take it into the next case',[sentence(fix),'Return to the mechanism'],[next?'Our two readings were '+x+' and '+y+' '+unitName+'. In our next investigation, watch for '+next.names[0].toLowerCase()+'. '+next.task:'We’ve traced environmental change from a pond to entire ecosystems. Try using this same evidence and mechanism approach on a new case.',next?'Next   •   '+next.names[0]:'Defend your claim with evidence'])
 ];
 return {slug:slug(id),topic:id,unit,title,objectives:[{code:id,statement:task+' '+sentence(fix)}],beats};
}
for(let n=1;n<=9;n++){
 const source=path.join(__dirname,'env-u'+n+'.cjs');
 if(fs.existsSync(source))read(n,require(source));
}
for(const id of Object.keys(definitions))course[id]=build(id);
module.exports={course,definitions};
if(require.main===module){
 const folder=path.join(__dirname,'ap-environmental-science');
 fs.mkdirSync(folder,{recursive:true});
 for(const [id,l] of Object.entries(course))fs.writeFileSync(path.join(folder,l.slug+'.cjs'),"module.exports=require('../env-course.cjs').course['"+id+"'];\n");
 console.log('Environmental Science',Object.keys(course).length);
}
