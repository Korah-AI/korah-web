const {teach,row,mc,fr,vec,under,txt,note,arc,eq,p,o,seq,I,M,B,P,V,G,Y}=require('./physics-one.cjs');
const fs=require('fs');
const stroke=(d,c=I,w=3)=>p(d,c,null,w), fill=(d,f='teal')=>p(d,I,f,3), spot=(x,y,r=9,f='teal')=>o(x,y,r,r,I,f);
const shaft=(x,y,a,b,c=P)=>{
 const u=Math.atan2(b-y,a-x),tip=d=>[a-15*Math.cos(u+d),b-15*Math.sin(u+d)].join(' ');
 return stroke('M'+x+' '+y+'L'+a+' '+b+' M'+tip(.5)+'L'+a+' '+b+'L'+tip(-.5),c,4)
};
const range=(n,fn)=>stroke(seq(n,fn).join(' '),M,2);
const scale=(x,y,n=9)=>range(n,i=>'M'+(x+i*18)+' '+y+'v'+(i%2?9:16));
const make=(topic,title,context,stages,focus,goal,rule,formula,quiz,trap,chart,one,two,check,open,bridge)=>{
 const num=+topic.split('.')[0],unit=num-8,slug=topic.replace('.','-')+'-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
 const [lead,puzzle]=context.split('|'),[meaning,limit]=rule.split('|'),[mistake,fix]=trap.split('|');
 const [xlabel,ylabel,xx,yy,what]=chart.split('|'),xs=xx.split(' ').map(Number),ys=yy.split(' ').map(Number);
 if(xs.length!==3||ys.length!==3||xs.some((x,i)=>i&&x<=xs[i-1]))throw Error(topic+' data');
 const lo=Math.min(0,...ys), hi=Math.max(0,...ys),X=i=>300+(xs[i]-xs[0])/(xs[2]-xs[0])*600,Y=y=>410-290*(y-lo)/(hi-lo);
 const grid=[stroke('M300 100V410 H932 M291 110L300 100L309 110 M921 400L932 410L921 420'),
 txt(300,34,ylabel,V,24),txt(600,495,xlabel,B,24),xs.map((x,i)=>[txt(X(i),430,x,I),stroke('M'+X(i)+' 410v-290',M,1)]),
 seq(5,i=>[txt(235,Y(lo+i*(hi-lo)/4)-12,+(lo+i*(hi-lo)/4).toPrecision(4),I,20),stroke('M300 '+Y(lo+i*(hi-lo)/4)+'H900',M,1)])];
 const point=i=>[stroke('M300 '+Y(ys[i])+'H'+X(i)+'V410',i===2?P:B,2),spot(X(i),Y(ys[i]),8,i===2?'pink':'teal')];
 const [q,key,d1,d2,d3,explain]=quiz.split('|'),[q2,key2,a,b,c,reason]=check.split('|');
 const answers=(key,...others)=>[[key],...others.map(z=>z.split('~'))];
 function example(id,title,data){
  const [given,model,work,num,verify]=data.split('|');
  return row(id,'example',title,[given,model],[work,'$'+num],[verify,'$'+formula]);
 }
 const [task,request,solution,rubric,result]=open.split('|');
 const stagesOut=stages.map(([words,...art])=>[words,...art]);
 const beats=[
 row('hook','hook','What would you expect?',[lead,title],[puzzle,goal]),
 teach('apparatus','idea','Follow the mechanism',...stagesOut,[meaning,arc(focus[0],focus[1],focus[2],focus[3]),note(goal,456)],['Take another look at that change.',under(519)]),
 row('model','idea','Choose the relationship',[limit,'$'+formula],[what,goal]),
 example('first','Work through the starting case',one),
 mc('predict','Make a prediction',q,[q],answers(key,d1,d2,d3),explain,key),
 row('trap','mistake','Check your assumptions',[mistake,'$'+formula],[fix,goal]),
 teach('observations','idea','Compare the readings',
 ['Let’s put the measurements side by side. Follow the horizontal scale first. Each mark is a setting we can compare.',grid],
 ['Here are the first two readings. Read the height against the vertical scale. What would you expect at the last setting?',point(0),point(1)],
 [what,point(2),arc(1010,Y(ys[2])<260?Y(ys[2])+95:Y(ys[2])-95,913,Y(ys[2]))],
 [limit,eq(formula,580)],['Check the conditions one more time.',under(669)]),
 example('second','Change the experiment',two),
 mc('apply','Try a different case',q2,[q2],answers(key2,a,b,c),reason,key2),
 row('evidence','exam-tip','Make your explanation testable',[explain,goal],[bridge.split('|')[0],'$'+formula]),
 fr(task+' '+request,[task,request],rubric.split('~'),solution,result),
 row('recap','recap','Connect the evidence',[meaning,goal],[bridge.split('|')[1],'$'+formula])
 ];
 const lesson={slug,unit,topic,title,objectives:[{code:topic,statement:goal+'. '+limit}],beats};
 return lesson;
};
const emit=(file,list)=>{fs.mkdirSync(__dirname+'/ap-physics-2',{recursive:true});for(const l of list)fs.writeFileSync(__dirname+'/ap-physics-2/'+l.slug+'.cjs',"module.exports=require('../"+file+".cjs').find(l=>l.topic==='"+l.topic+"');\n")};
module.exports={make,emit,vec,txt,arc,p,o,seq,I,M,B,P,V,G,Y,stroke,fill,spot,shaft,range,scale};

function experiment(id,title,sketch,focus,context,story,equation,quiz,data,examples,transfer,finish){
 const [link,puzzle,goal]=context.split('|');
 const [w1,w2,w3,meaning,condition]=story.split('|');
 const [xs,ys,unit,xd,yd,what]=data.split('|');
 const [start,first,second,last,verify,change,units]=examples.split('|');
 const [task,target,solution,test,ans]=transfer.split('|');
 const [error,hint,carry]=finish.split('|');
 const [j,k,l]=yd.split(' ').map(Number);
 const [a,b,c]=xd.split(' ');
 const [question,key,x,y,z,feedback]=quiz.split('|');
 if(new Set([j,k,l,l+l-j]).size<4)throw Error('ambiguous '+id);const points=xs+'|'+ys+'|'+xd+'|'+yd+'|'+what;
 const firstEg=start+'|'+a+' '+unit+'|'+first+'|'+second+'|'+verify;
 const nextEg='Keep the original conditions except for the change indicated here. '+change+'|'+b+' '+unit+'|'+last+'|'+units+'|'+what;
 const check='At '+c+' '+unit+', which reading follows from our model?|' +l+' '+ys.replace(/^.*\(([^)]+)\)$/,'$1')+'|'+j+' '+ys.replace(/^.*\(([^)]+)\)$/,'$1')+'~This was the initial reading. Update the input first.|'+k+' '+ys.replace(/^.*\(([^)]+)\)$/,'$1')+'~That belongs to the middle setting. Recheck the horizontal axis.|'+(l+(l-j))+' '+ys.replace(/^.*\(([^)]+)\)$/,'$1')+'~That goes beyond our last observation. Check the scale.|You connected the final setting with its measured output. '+verify;
 return make(id,title,link+'|'+puzzle,sketch.map((v,i)=>[[w1,w2,w3][i],v]),focus,goal,meaning+'|'+condition,equation,quiz,error+'|'+hint,points,firstEg,nextEg,check,task+'|'+target+'|'+solution+'|'+test+'~Obtains '+ans+' with appropriate units or an equivalent explanation.|'+ans,'When you justify an answer, point out what would change if you removed one assumption. '+hint+'|'+carry);
}
module.exports.experiment=experiment;


