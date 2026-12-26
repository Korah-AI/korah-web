const {p,t,o,dots,seq,B,I,M,G,P,Y,at}=require('./atlas/pen.cjs');
const {text,math,arrow}=require('./helpers.cjs');
const V='teal',a=(x,y,u,v)=>arrow(x,y,u,v,{color:V});
let serial=0; function build(groups){const prefix="s"+(++serial)+"-";
 const draw={},say=groups.map(([speech,...els],i)=>{
 const words=speech.split(' ');
 els.forEach((el,k)=>{
 const id=prefix+i+'-'+k;draw[id]=el;
 const j=Math.floor(k*Math.max(1,words.length-3)/els.length);
 words[j]='[['+id+':'+(els.length===1?words.length:Math.min(5,words.length-j))+']]'+words[j];
 });
 if(i===groups.length-1)words[words.length-1]='[[>'+prefix+i+'-0]]'+words.at(-1); return words.join(' ');
 }).join(' ');
 return {say,draw};
}
function card(...rows){return build(rows.map(([words,line],i)=>[words,line.startsWith('$')?math(600,46+i*136,line.slice(1),{anchor:'middle',size:34,w:1020,color:i?V:B}):text(600,46+i*136,line,{anchor:'middle',size:28,w:1020,color:i?V:B})]))}
const connections={
 'More time, more water':['Follow the line to the right.', 'Every minute adds three liters.'],
 'Rising, level, then falling':['Trace the three stretches with your finger.', 'What stays constant in the middle?'],
 'Both rise, but the bends differ':['If both hikers ended at the same height,', 'could you tell who climbed faster at first?'],
 'Rise divided by run':['The rise is measured in liters.', 'The run is measured in minutes.'],
 'Equal times, unequal gains':['Each stretch lasts two seconds.', 'Which one takes us farther?']
};
function scene(groups,title){
 const w=title.length*6, [lead,finish]=connections[title];
 return build([...groups,[lead,t(600,510,title,V,28)],[finish,p('M'+(600-w)+' 554 Q600 548 '+(600+w)+' 554',V)]]);
}
const teach=(id,role,title,c)=>({id,role,title,kind:'teach',...c});
function check(id,title,q,opts,reveal){
return {id,title,kind:'check',role:'idea',...card([q,q]),answer:{mode:'choice',answerIndex:opts.findIndex(x=>x.length===1),options:opts.map(([text,misconception])=>misconception?{text,misconception}:{text})},reveal:card(...reveal)}}
function open(q,criteria,rows){return {id:'explain',title:'Make your case',kind:'check',role:'idea',...card([q,q]),answer:{mode:'open',via:'either',expected:criteria.join(' '),criteria},reveal:card(...rows)}}
function graph(xs,ys,xlabel,ylabel){
 const X=i=>615+i*405/(xs.length-1),Y=n=>415-280*n/ys.at(-1);
 const base=[p(xs.map((_,i)=>'M'+X(i)+' 135 V415').join(' ')+ys.map(n=>' M615 '+Y(n)+' H1020').join(''),M,null,0.8),
 p('M615 116 V415 H1040 M608 129 L615 116 L622 129 M1027 408 L1040 415 L1027 422',I),
 t(817,66,ylabel,B,24),t(817,458,xlabel,V,22),...xs.map((n,i)=>t(X(i),422,String(n))),...ys.map(n=>t(580,Y(n)-12,String(n)))];
 const plot=(values,col=B,start=0)=>{let points=values.map((v,i)=>[X(i+start),Y(v)]);return [p('M'+points.map(pt=>pt.join(' ')).join(' L'),col,null,4),dots(points,6,col)]};
 return {base,plot};
}
function tank(full){
 const h=415-20*full;
 return [p('M160 155 V406 Q160 425 178 425 H392 Q410 425 410 406 V155',I),
 o(285,155,125,19,I,'paper'),p('M161 '+h+' Q285 '+(h+24)+' 409 '+h+' V406 Q409 424 390 424 H180 Q161 424 161 406Z',B,B),
 o(285,h,124,14,B,B),p(seq(13,i=>'M161 '+(415-i*20)+' h'+(i%3?11:25)).join(' '),I,null,2),
 ...[0,3,6,9,12].map(i=>t(127,403-i*20,String(i))),t(284,445,'Volume (L)',B),
 p('M210 315 V376 M221 334 V369',V,null,2),o(362,390,6,6,B,'paper'),o(344,362,4,4,B,'paper')];
}
module.exports={p,t,o,dots,seq,B,I,M,G,P,Y,V,a,at,card,scene,teach,check,open,graph,tank};



