const {p,t,o,B,I,M,G,P,Y,V,a,card,teach,check,open,dots,seq}=require('./pre-pilot.cjs');
const {math}=require('./helpers.cjs');
const fmt=n=>String(+n.toFixed(3)).replace('-','−');
function plot(fn,X,Y,c,low,high,mini,maxi,polar){
 let path='',was=false;
 for(let i=0;i<=360;i++){
 const z=low+(high-low)*i/360,r=fn(z),u=polar?r*Math.cos(z):z,v=polar?r*Math.sin(z):r;
 if(!isFinite(v)||v<mini-.00001||v>maxi+.00001){was=false;continue}
 path+=(was?'L':'M')+X(u)+' '+Y(v)+' ';was=true;
 }
 return p(path,c,null,4);
}
function diagram([form,fn,lo,hi,min,max,x,setup,reason,take,extra],index){
 const polar=extra==='polar',X=z=>+((polar?648:596)+(polar?350:454)*(z-lo)/(hi-lo)).toFixed(2),Y=z=>+(425-350*(z-min)/(max-min)).toFixed(2);
 const y=fn(x),xx=X(polar?y*Math.cos(x):x),yy=Y(polar?y*Math.sin(x):y);
 if(xx<595||xx>1051||yy<74||yy>426)throw Error(form+' point outside '+xx+','+yy);
 const xs=seq(5,j=>lo+(hi-lo)*j/4),ys=seq(5,j=>min+(max-min)*j/4);
 let grid=p(xs.map(z=>'M'+X(z)+' 75 V425').join(' ')+ys.map(z=>' M596 '+Y(z)+' H1050').join(''),M,null,1);
 const axes=p('M596 '+Y(Math.min(max,Math.max(0,min)))+' H1050 M'+X(Math.min(hi,Math.max(lo,0)))+' 75 V425',I,null,2);
 const rows=[
 [setup,math(264,115,form,{anchor:'middle',size:31,w:438,color:B}),grid,axes,...xs.map(z=>t(X(z),440,fmt(z))),...ys.map(z=>t(542,Y(z)-12,fmt(z))),t(825,22,polar?'Cartesian view':'Output against input',V,25)],
 [reason,extra==='discrete'?dots(seq(hi-lo+1,j=>[X(lo+j),Y(fn(lo+j))]),7,index?P:B):plot(fn,X,Y,index?P:B,polar?0:lo,polar?2*Math.PI:hi,min,max,polar),...(typeof extra==='function'?[plot(extra,X,Y,G,lo,hi,min,max,false)]:[])],
 [polar?'Follow the radius from the origin out to this point. The angle is measured in radians.':'Trace the highlighted point back to the scales. Check the units between ticks before reading its height.',p(polar?'M'+X(0)+' '+Y(0)+' L'+xx+' '+yy:'M596 '+yy+' H'+xx+' V425',V,null,2),o(xx,yy,6,6,I,V),math(264,257,(polar?'\\theta':'x')+'='+x.toFixed(3).replace(/\.?0+$/,'').replace(/^$/,'0')+'\\quad '+(polar?'r':'y')+'\\approx '+fmt(y),{anchor:'middle',size:28,w:420,color:V})],
 [take,a(xx>820?xx-95:xx+95,yy>260?yy-90:yy+90,xx,yy),t(265,368,index?'Check the prediction':'Read the evidence',V,25)],
 [index?'Does the marked value agree with your prediction?':'Keep that reading handy for a moment.',p('M133 415 Q264 408 397 415',V)]
 ];
 if(Array.isArray(extra)) rows[2].push(o(X(extra[1]),Y(extra[2]),8,8,I,'paper')); const draw={};let say=rows.map(([s,...els],i)=>{let w=s.split(' ');els.forEach((el,k)=>{let id='d'+i+'-'+k;draw[id]=el;let n=Math.floor(k*(w.length-3)/els.length);w[n]='[['+id+':'+(els.length===1?w.length:Math.min(Math.ceil(w.length/els.length)+1,w.length-n))+']]'+w[n]});if(i===3)w[w.length-1]='[[>d3-0]]'+w.at(-1);return w.join(' ')}).join(' ');
 return {say,draw}
}
const all=[];
function topic(id,title,link,rule,model,second,trap,quiz){
 const unit=+id[0],slug=id.replace('.','-')+'-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
 const [question,key,bad1,bad2,bad3]=quiz.split('|');
 const test=second[6];
 const options=[key,bad1,bad2,bad3].map((s,i)=>i?s.split('~'):[s]);
 const polar=second[10]==='polar';
 // Evaluate the input the student actually sees, including rounded radians.
 const nums=[.25,.5,.75,.125,.875,.375].map(k=>+(second[2]+(second[3]-second[2])*k).toFixed(3))
   .filter(x=>second[10]!=='discrete'||Number.isInteger(x));
 const z=(polar?[0,Math.PI]:nums).find(n=>Number.isFinite(second[1](n))&&Math.abs(n-test)>.001&&Math.abs(second[1](n))<1000);
 if(z===undefined)throw Error('No valid second input for '+id);
 const v=second[1](z),target=fmt(v),input=polar?(z?'π':'0'):fmt(z);
 const q=polar?'Find the signed radius for angle '+input+'.':'Find the given rule’s output at x = '+input+'.';
 const clip=val=>fmt(val);
 const calc={id:'verify',title:'Use the rule',role:'idea',kind:'check',...card(['Try a fresh input on that second rule. Round to three decimal places if needed.','$'+second[0]],['Which result do you get? ',q]),answer:{mode:'choice',answerIndex:0,options:[[target],[clip(v+1),'This lands one unit too high. Check the last operation.'],[clip(v-1),'That is one unit too low. Check the constant and any signs.'],[clip(v+2),'Trace the expression from the inside out. This overshoots by two.']].map(([text,misconception])=>({text,...(misconception?{misconception}:{})}))},reveal:card(['Substitute into the same rule before rounding. The output is approximately '+target+'.',input+'  →  '+target],['If you kept all the digits until the last step, that’s a good habit to carry forward.','Round at the end'])};
 const lesson={slug,unit,topic:id,title,objectives:[{code:id,statement:rule}],beats:[
 teach('opening','hook','Start with a prediction',require('node:fs').existsSync(__dirname+'/pre-scenes.cjs')?require('./pre-scenes.cjs')(id,link):card([link, title.length>58?'A new pattern':title],['Before calculating, think about what evidence would settle that question. Try to picture it on a graph.','Which feature matters?'])),
 teach('model','example','Read the first model',diagram(model,0)),
 teach('reason','idea','Connect the evidence',card(['Find the term that controls the feature you just saw.','$'+model[0]],[rule,'Look for the structure.'])),
 check('test','Make a prediction',question,options,[[rule,'Use the defining property.'],['The choice that fits is '+key+'. If you spotted that connection, you’re on track.',key]]),
 teach('trap','mistake','Check the assumption',card([trap,'What could go wrong?'],['If that caught you, go back to the original expression. Find the step where your prediction first changed.','$'+model[0]])),
 teach('transfer','example','Change the conditions',diagram(second,1)),
 teach('contrast','idea','Explain the change',card(['Before trying another input, check which operations come first.','$'+second[0]],['Try covering the graph and explaining that feature to a friend. Which part of the expression would you point to?', 'Identify the decisive term.'])),
 calc,
 teach('tip','exam-tip','Support the claim',card(['In a written solution, connect a calculation to a feature. Here’s one piece of evidence you can use.','$'+second[0]],['The expression and your written conclusion should tell the same story. State the feature, then give a number or argument that supports it.','Claim plus evidence'])),
 open(require('./pre-questions.cjs')[id],[second[8],'Justifies the claim with relevant evidence or equivalent reasoning. Reference: '+second[7]],[[second[8],'$'+second[0]],[second[7],'Explain the calculation.']]),
 teach('recap','recap','Carry it forward',card([rule,'What to remember'],['Keep the second example in mind. '+second[8],'$'+second[0]]))
 ]};
 all.push(lesson);return lesson
}
module.exports={topic,all};





