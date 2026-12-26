const {p,o,t,seq,R,Y,B,I,G,M,P}=require('../src/atlas/pen.cjs');
const sc=(caption,...layers)=>({caption,layers:layers.map(a=>a.flat(Infinity))});
function scale(carbon){
 const metal=carbon?M:Y;
 return sc(carbon?'Carbon   ·   12.0 g per mole':'Copper   ·   63.55 g per mole',
 [p('M248 266 L287 190 L525 190 L564 266 L564 355 Q564 365 554 365 L258 365 Q248 365 248 355 Z',I,'muted'),p('M253 267 L560 267 M289 367 L289 377 L337 377 L337 367 M467 367 L467 377 L515 377 L515 367',I),o(405,192,128,32,M,'muted'),p('M302 283 L473 283 L473 347 L302 347 Z',G,'green'),t(387,300,carbon?'18.0 g':'31.775 g'),o(516,313,15,15,P,P)],
 [seq(carbon?5:3,i=>{let x=339+31*i,y=165-16*(i%2);return p(`M${x} ${y}`+' L'+(x+17)+' '+(y-37)+' L'+(x+46)+' '+(y-18)+' L'+(x+36)+' '+(y+18)+' Z',metal,metal)}),t(406,66,carbon?'carbon':'copper',metal,25)],
 [t(784,66,'amount (mol)',G,23),p('M674 348 L956 348 M674 348 L674 118',I),seq(3,i=>[p('M667 '+(348-i*110)+' L682 '+(348-i*110),I),t(635,336-i*110,String(i))]),p('M734 346 L734 '+(carbon?183:293)+' L866 '+(carbon?183:293)+' L866 346 Z',B,'blue'),t(800,carbon?146:256,carbon?'1.50':'0.5000',B)]);
}
function spectrum(pes,second){
 const values=pes?[2,2,6,second?2:1]:second?[50,50]:[69,31];
 const xs=pes?[335,551,654,887]:[450,750],names=pes?['1s','2s','2p','3s']:second?['79','81']:['63','65'];
 return sc(pes?'Equal widths make peak area easy to compare':'Isotope mass and relative abundance',
 [p('M241 90 L241 377 L969 377',I),t(354,45,pes?'relative signal':'abundance (%)',I),t(600,431,pes?'binding energy   ·   high to low':'mass (u)',B)],
 xs.map((x,i)=>{let h=values[i]*(pes?39:3.5);return p('M'+(x-45)+' 374 C'+(x-8)+' 374 '+(x-17)+' '+(374-h)+' '+x+' '+(374-h)+' C'+(x+17)+' '+(374-h)+' '+(x+8)+' 374 '+(x+45)+' 374 Z',i===xs.length-1?P:B,i===xs.length-1?P:B)}),
 xs.map((x,i)=>[t(x,390,names[i]),t(x,335-values[i]*(pes?39:3.5),values[i]+(pes?' e':'%'),G)]));
}
function lattice(kind){
 const ionic=kind===0,c=kind===2;
 function tile(x,right){
  const atoms=seq(c?6:8,i=>{
   const other=ionic?(i%2!==Math.floor(i/4)):right&&!c&&(i===1||i===6);
   const sym=ionic?(right?(other?'O²−':'Mg²⁺'):(other?'Cl−':'Na+')):(c?'Fe':other?'Zn':'Cu');
   const xx=x+(i%(c?3:4)-(c?1:1.5))*(c?110:86),yy=185+Math.floor(i/(c?3:4))*(c?110:88);
   const r=ionic&&!other?31:40,col=other?G:c?B:Y;
   return [o(xx,yy,r,r,col,col),t(xx,yy-12,sym,I,20)];
  });
  return [atoms,c&&right?[-55,55].map(dx=>[o(x+dx,240,19,19,P,P),t(x+dx,228,'C',I,19)]):[]];
 }
 return sc(ionic?'Alternate opposite charges in each lattice slice':c?'Carbon fits between iron atoms':'Zinc takes a copper site',
 [t(379,72,ionic?'NaCl':c?'iron':'copper',B,25),t(821,72,ionic?'MgO':c?'iron with carbon':'brass',P,25)],
 tile(379,false),tile(821,true));
}
module.exports={'1.1':()=>[scale(false),scale(true)],'1.2':()=>[spectrum(false,false),spectrum(false,true)],'1.6':()=>[spectrum(true,false),spectrum(true,true)],'2.3':({art,cases})=>[art.from(cases[0].scene,cases[0].label),lattice(0)],'2.4':()=>[lattice(1),lattice(2)]};


