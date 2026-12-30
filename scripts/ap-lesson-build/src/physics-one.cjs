const {p,o,at,txt,seq,eq,arc,I,M,B,P,V,G,Y}=require('./calculus-pen.cjs');
const {text}=require('./helpers.cjs');
const note=(s,y=60,c=V)=>text(600,y,s,{color:c,anchor:'middle',size:29,w:990});
function ink(...stages){
 let draw={},say=[];
 stages.forEach(([speech,...els],i)=>{
  const w=speech.split(' '), n=w.length, list=els.flat(Infinity);
  list.forEach((e,k)=>{
   const id='s'+i+'-'+k, from=Math.floor((n-2)*k/list.length);
   draw[id]=e;
   w[from]='[['+id+':'+Math.min(n-from,Math.max(3,Math.ceil(n/list.length)))+']]'+w[from];
  });
  if(i===stages.length-1){
   const focus='s'+i+'-0';
   w[n-2]='[[>'+focus+']]'+w[n-2];
  }
  say.push(w.join(' '));
 });
 return {say:say.join(' '),draw};
}
const teach=(id,role,title,...s)=>({id,role,title,dx:id==='brake'?35:0,kind:'teach',...ink(...s)});
function card(id,title,q,lines,answer,why,result){
 return {id,title,role:'idea',kind:'check',...ink([q,lines.map((s,i)=>note(s,40+95*i,i?I:V))]),answer,
 reveal:{say:"[[solution:"+why.split(" ").length+"]]"+why,draw:{solution:note(result,45,G)}}};
}
const mc=(id,title,q,lines,opts,why,result)=>card(id,title,q,lines,{mode:'choice',
 options:opts.map(([text,misconception])=>({text,misconception})),answerIndex:opts.findIndex(a=>a.length===1)},why,result);
const fr=(q,lines,criteria,why,result)=>card('transfer','Explain your reasoning',q,lines,{mode:'open',via:'either',criteria,expected:why},why,result);
function row(id,role,title,...steps){
 const out=steps.map(([s,v],i)=>[s,v.startsWith('$')?eq(v.slice(1),55+158*i,34):note(v,55+158*i,i===1?I:V)]);
 const [speech,line]=out.pop(), words=speech.split(' '),y=line.y+(line.type==='formula'?99:64);
 return teach(id,role,title,...out,[words.slice(0,-4).join(' '),line],[words.slice(-4).join(' '),p('M449 '+y+' Q602 '+(y-6)+' 751 '+y,V)]);
}
const wheel=x=>[o(x,0,19,19,I,'muted'),p(seq(12,i=>{let a=i*Math.PI/6;return 'M'+(x+15*Number(Math.cos(a).toFixed(3)))+' '+(15*Number(Math.sin(a).toFixed(3)))+' L'+(x+19*Number(Math.cos(a).toFixed(3)))+' '+(19*Number(Math.sin(a).toFixed(3)))}).join(' '),I,null,2),o(x,0,10,10,V,'teal'),o(x,0,3,3,I,'muted')];
function rover(x,y,k=1){
 return at([p('M-74 -52 L49 -52 L78 -36 L62 -14 L-56 -14 L-74 -27 Z',I,'teal'),
 p('M-74 -52 L-53 -65 L62 -65 L78 -36 L49 -52 Z',V,'pink'),
 p('M-48 -59 L55 -59 M-26 -65 L-34 -53 M1 -65 L-6 -53 M30 -65 L23 -53',V,null,2),
 p('M-39 -65 L-39 -88 M-46 -89 L-32 -89 M-56 -65 L-69 -107 M5 -65 L5 -105 L13 -105 L13 -65',I),
 o(-69,-107,4,4,P),p('M-11 -118 L39 -118 L39 -95 L-11 -95 Z',I,'muted'),
 o(27,-106,8,8,B),o(3,-106,7,7,I,'teal'),o(30,-108,2,2,I,'muted'),
 p('M-47 -40 L-13 -40 M-47 -33 L-13 -33 M-47 -26 L-13 -26 M56 -41 L64 -35 L58 -27',I),
 p('M-53 0 L-27 -23 L0 0 L30 -23 L54 0',V,null,6),wheel(-54),wheel(0),wheel(54),
 o(0,-36,5,5,P)],x,y,k);
}
const vec=(a,b,y,c)=>{const d=Math.sign(b-a);return p('M'+a+' '+y+' L'+b+' '+y+' M'+(b-d*16)+' '+(y-10)+' L'+b+' '+y+' L'+(b-d*16)+' '+(y+10),c,null,5)};
const track=()=>[p('M175 331 L1020 331 M175 344 L1020 344 '+seq(31,i=>'M'+(210+i*26)+' 331 L'+(210+i*26)+' '+(i%5?341:359)).join(' '),I,null,2),seq(7,i=>txt(210+i*130,367,i,M)),txt(1060,364,'x (m)',V)];
const under=y=>p('M442 '+y+' Q615 '+(y-6)+' 758 '+y,V);
module.exports={teach,row,mc,fr,rover,vec,track,under,txt,note,arc,eq,p,o,seq,I,M,B,P,V,G,Y};





