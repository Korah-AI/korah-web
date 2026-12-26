const {teach,mc,fr,rover,vec,under,txt,note,arc,eq,p,o,seq,I,M,B,P,V,G,Y}=require('./physics-one.cjs');
const {graph}=require('./calculus-pen.cjs');
function row(id,role,title,...steps){return teach(id,role,title,...steps.map(([s,v],i)=>[s,v.startsWith("$")?eq(v.slice(1),55+158*i,32):note(v,55+158*i,i===1?I:V)]));}
const titles=require('./cm-map.json'), lessons={};
const slugOf=k=>k.replace('.','-')+'-'+titles[k].toLowerCase().replace(/’/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const art=require('./cm-art.cjs');
const fmt=n=>String(+n.toFixed(4)).replace('-','−');
function add(id,scale,raw){
 const [unit,n]=id.split('.').map(Number),slug=slugOf(id),title=titles[id];
 const rows=raw.trim().split(/\r?\n/).map(s=>s.split('|'));
 const [[link,prompt,slogan],[setup,move,explain],[law,formula,detail],[ex1,a1,w1],[ex2,a2,w2],[q,key,wrong,hint,wrong2,hint2,wrong3,hint3],[ask,answer,why]]=rows;
 if(!why||!hint3||!w2)throw Error(id+' incomplete data');
 const [xname,yname,h,fn,xunit,yunit]=scale;
 const x=h*2,y=fn(x),u=h*3,v=fn(u),z=fn(h);
 const start=Number.isFinite(fn(0))?0:h, points=seq(129,i=>fn(start+(u-start)*i/128));
 const hi=Math.max(0,...points),lo=Math.min(0,...points);
 const chart=graph(start,u,lo,hi,xname,yname);
 const point=(x,y,c)=>[chart.guide(x,0,x,y,c),chart.guide(start,y,x,y,c),chart.point(x,y,c)];
 const [s,m,r,focus]=art[id];
 const [px,py]=focus;
 const idx=Object.keys(titles).indexOf(id);
 const varying=xs=>xs[idx%xs.length];
 const written=x=>fmt(x)+' '+xunit, result=y=>fmt(y)+' '+yunit;
 const options=[v,z,y,0,2*v,v+1,v-1].filter((a,i,l)=>l.findIndex(b=>fmt(b)===fmt(a))===i).slice(0,4).map((value,i)=>i?[result(value),i===1?'That matches a different setting. Replace the input before evaluating the expression.':i===2?'Revisit which quantity changed in the last trial. Track any powers and signs.':'Check the starting value and carry the units through the last operation.']:[result(value)]);
 const q2='At '+xname.split(' (')[0]+' = '+written(u)+', find '+yname.split(' (')[0]+'.';
 const pointsText=written(h)+'   →   '+result(z)+'       '+written(x)+'   →   '+result(y);
 const b1=chart.X(h),b2=chart.X(x);
 const toFormula=s=>'$'+s;
 const keyTitle=title.length>55?'Rotational equilibrium':title;
 const f=fr(ask+' Explain the physical reasoning behind your answer.',[ask,'Give evidence for your conclusion.'],['Reaches this conclusion or an equivalent one. '+answer,'Justifies the conclusion using the relevant model. '+why],answer+' '+why,slogan);
 lessons[id]={slug,unit,topic:id,title,objectives:[{code:id,statement:prompt+' '+law}],beats:[
 row('start','hook',keyTitle,[link,keyTitle],[prompt,slogan]),
 teach('apparatus','idea',slogan,[setup,s],[move,m],[explain,r],[detail,arc(px>375?px-87:px+87,py>220?py-87:py+87,px,py),eq(formula,455,31)],[varying(['Keep that relationship beside the sketch.','Which part of the picture sets the sign?','Pause here and predict the next reading.','Now compare that with your first prediction.']),under(551)]),
 row('law','idea','From the sketch to a model',[law,toFormula(formula)],[detail,slogan]),
 row('trial','example','Work through the first trial',[ex1,toFormula(a1)],[w1,written(h)+'     →     '+result(z)]),
 mc('predict','Test the mechanism',q,[q],[[key],[wrong,hint],[wrong2,hint2],[wrong3,hint3]],'Yes. '+law+' '+detail,key),
 row('mistake','mistake','Why the shortcut fails',[varying(['If you were tempted by this answer, let’s unpack it.','This alternative can look convincing at first.','Try to catch the assumption behind this choice.','If this caught you, pause and revisit the sketch.']),wrong],[hint, toFormula(formula)],[explain,slogan]),
 teach('graph','idea',yname+' against '+xname,[varying(['Let’s vary the input and keep the rest of the model fixed. Look at both axis labels before reading a slope.','Our equation makes a whole family of predictions. Here’s the horizontal input scale and the vertical output scale.','Imagine taking enough measurements to sketch a continuous curve. Start by deciding which quantity you control.']),chart.base],[law,chart.curve(fn)],[w1,point(h,z,B)],[ex2,point(x,y,P),chart.arr(x-h*.33,y>(hi+lo)/2?y-.35*(hi-lo):y+.35*(hi-lo),x,y)],[varying(['Follow both guides. What would you predict from the curve alone?','Check the second point against the first before reaching for a calculator.','Trace the new reading back to the vertical axis, then check its units.']),note(pointsText,501)],[varying(['Now let’s check that algebraically.','Keep those two readings in mind.','Ready to check the prediction?']),under(570)]),
 row('compare','example','Change the conditions',[ex2,toFormula(a2)],[w2,pointsText]),
 mc('measure','Predict a third reading',varying(['Now extend the same model to this third setting. Which output do you predict?','Use the new input shown here. Keep all the other conditions unchanged. Which reading fits?','Here’s one more trial. Try the expression first, then check your prediction against the scale.']),[q2,'Use the model. Round to four decimals if needed.'],options,'Good. The new setting is three times the first input. Applying the same rule gives '+result(v)+'. '+w2,written(u)+'     →     '+result(v)),
 row('justify','exam-tip','Make the reasoning visible',[varying(['Imagine a reader who can see your equation but missed your diagram. Tell them why it applies.','For written credit, start with the physical law before substituting measured values.','If the algebra starts to feel crowded, name the quantities in the diagram first.']),toFormula(formula)],[detail,slogan],[w2,toFormula(a2)]),
 f,
 row('recap','recap','Take the idea with you',[answer,slogan],[why,toFormula(formula)],[varying(['You’ve connected the model to two observations. Check that you can explain the change without the arithmetic.','If you can explain these two readings in words, you have the central idea.','Take a final look at the readings. A prediction you can defend matters more than a bare number.']),pointsText])
 ]};
}
function emit(unit){
 for(const k of Object.keys(lessons).filter(k=>k.startsWith(unit+'.'))){
  require('fs').writeFileSync(__dirname+'/ap-physics-c-mechanics/'+slugOf(k)+'.cjs',"module.exports=require('../cm-u"+unit+".cjs')['"+k+"'];\n")
 }
}
module.exports={add,emit,lessons};
