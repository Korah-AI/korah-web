const {p,oval,at,seq,t,I,B,G,P,Y,R,M}=require('../src/atlas/pen.cjs');
const {ink,fill,disk,ball,shadow,story,scale,carbon,copper,sand,tile,label,dash}=require('./lab.cjs');
const colors={O:'coral',H:'pool',F:'fern',Cl:'fern',I:'violet',N:'violet',C:'shell',S:'honey',Mg:'lilac',Cu:'bronze',Ag:'paper',Na:'honey',Ba:'pool',Zn:'lilac',Fe:'shell'};
function mol(sym,x,y,k=1,a=0){
 const head=sym.match(/^[A-Z][a-z]?/)?.[0]||'H';
 const r=head==='H'?13:20;
 const atom=(s,x,y,r)=>ball(x,y,r,colors[s]||'fern');
 const group=[atom(head,0,0,r)];
 const bond=(s,b,l=32,rad=13)=>{
   const X=l*Math.cos(b),Z=l*Math.sin(b);
   const order=sym==='N₂'?3:['CO₂','O₂'].includes(sym)?2:1;
   // Expose the bond between the spheres, including each line of a multiple bond.
   const length=Math.max(l,r+rad+9),dx=Math.cos(b),dy=Math.sin(b);
   for(let i=0;i<order;i++){
     const offset=5*(i-(order-1)/2);
     group.unshift(ink('M'+(-dy*offset)+' '+(dx*offset)+' L'+(length*dx-dy*offset)+' '+(length*dy+dx*offset),order===1?4:2.6));
   }
   group.push(atom(s,length*dx,length*dy,rad));
 };
 if(/^(O₂|N₂|H₂|Cl₂|I₂)$/.test(sym))bond(head,a,1.95*r,r);
 if(['H₂O','H₃O⁺','OH⁻'].includes(sym)){
   group.length=0;group.push(atom('O',0,0,19));
   const n=sym==='H₂O'?2:sym==='OH⁻'?1:3;
   for(let i=0;i<n;i++)bond('H',a+(n===2?(i-.5)*1.824:i*2.094),29,12);
 }
 if(sym==='CO₂')for(let b of [a,a+Math.PI])bond('O',b,36,19);
 if(sym==='NH₃'||sym==='NH₄⁺'||sym==='CH₄')for(let i=0,n=sym==='NH₃'?3:4;i<n;i++)bond('H',a+i*2*Math.PI/n,32,12);
 if(sym==='MgO')bond('O',a,37,19);
 if(sym==='HCl')bond('Cl',a,31,20);
 return at(group,x,y,k);
}
function glass(y=96,paint='pool'){
 return [shadow(),fill('M38 30 L233 30 L232 208 Q230 231 145 231 Q59 231 58 210 L58 54 Z','paper'),
 fill(`M62 ${y} Q143 ${y-19} 228 ${y} L228 207 Q227 226 145 226 Q65 226 62 207 Z`,paint,1.6),
 disk(145,y,83,10,paint,1.6),disk(145,30,90,13,'paper'),
 ink('M69 54 L73 181 M80 89 L82 122',2,M),seq(5,i=>ink('M218 '+(73+23*i)+' L231 '+(73+23*i),1.3)),seq(6,i=>ink('M207 '+(62+23*i)+' L231 '+(62+23*i),1.8))];
}
function flask(y=151,paint='pool'){
 return [shadow(),fill('M123 31 L122 79 L49 202 Q32 231 150 231 Q269 231 252 202 L179 79 L178 31 Z','paper'),
 fill(`M${124-(y-79)*.58} ${y} Q150 ${y-13} ${176+(y-79)*.58} ${y} L247 206 Q254 226 150 226 Q46 226 54 206 Z`,paint,2),
 disk(150,y,26+(y-79)*.58,9,paint,1.5),disk(150,30,32,7,'paper'),ink('M132 44 L131 86 L86 160 M77 176 L67 194',2.5,M),seq(5,i=>ink('M'+(172+i*13)+' '+(100+i*22)+' L'+(190+i*13)+' '+(100+i*22),2))];
}
function bubbles(n){
 return seq(n,i=>disk(119+(37*i)%62,192-(31*i)%148,4+i%5,4+i%5,'paper',1.6));
}
function lens(species,kind=0){
 return [disk(150,125,125,122,'lilac'),disk(150,125,118,115,'paper'),
 species.map((s,i)=>{const n=species.length;
 const a=2*Math.PI*i/n-.7;
 const x=n===1?150:n>5?150+Math.cos(a)*80:150+Math.cos(a)*65;
 const y=n===1?125:n>5?125+Math.sin(a)*78:125+Math.sin(a)*59;
 return mol(s,x,y,n===1?2.25:n>5?.69:n>3?.9:1.08,a+Math.PI/2+kind)})];
}
function phase(gas){
 const waters=seq(6,()=> 'H₂O');
 const pts=gas?[[74,60],[165,47],[225,92],[209,180],[121,181],[70,142]]:[[72,162],[135,168],[214,151],[105,111],[178,113],[138,61]];
 const sample=(moved)=>[disk(150,125,124,121,'pool'),disk(150,125,117,114,'paper'),waters.map((s,i)=>mol(s,...(moved?pts[i]:[85+65*(i%3),90+70*Math.floor(i/3)]),.79,moved?i*2.12:1.57))];
 return story('The molecules stay intact as their spacing changes',[[gas?'liquid':'ice',sample(false)],['add heat',[flask(157),gas?bubbles(8):[fill('M117 136 L139 113 L177 120 L155 149 L135 156 Z','paper')],ink('M113 253 Q138 243 127 236 M178 253 Q204 243 187 236',3,R)]],[gas?'vapor':'liquid',sample(true)]]);
}
function dilute(s){
 const mix=y=>[glass(y),seq(6,i=>ball(92+i%3*48,210-(i%2?.68:.26)*(210-y),7,'violet'))];
 return story('The solute count stays fixed',[[s?'25.0 mL':'0.50 L',mix(s?171:126)],['add water',[at(flask(124),40,5,.78),...seq(3,i=>disk(235+i*10,159+i*23,6,9,'pool'))]],[s?'100.0 mL':'1.00 L',mix(49)]]);
}
function strip(){
 const sheet=(n)=>[fill('M62 10 L238 10 L238 239 L62 239 Z','paper'),ink('M62 215 L238 215',2),seq(9,i=>ink('M63 '+(215-22*i)+' L78 '+(215-22*i),1.6)),
 disk(117,215-44*n,15,8,'violet'),disk(184,215-110*n,16,9,'coral'),n?[ink('M63 39 L237 39',2,G),dash(184,119,184,213)]:[]];
 return story('Measure each distance from the starting line',[['spot the dyes',sheet(0)],['solvent rises',[glass(192),at(sheet(0),73,0,.53,.86),ink('M104 185 L104 93 M96 105 L104 93 L112 105',3,G)]],['2, 5 and 8 cm',sheet(1)]]);
}
function light(short){
 const wave=(n,c)=>[ink('M10 130 L290 130',1.7,M),ink(seq(161,i=>(i?'L':'M')+(12+i*1.72)+' '+(130+54*Math.sin(i*n*Math.PI/80))).join(' '),4,c),
 ink('M12 52 L'+(12+275/n)+' 52 M12 42 L12 62 M'+(12+275/n)+' 42 L'+(12+275/n)+' 62',2,I)];
 return story('Same speed in vacuum   ·   closer crests mean higher frequency',[[short?'500 THz':'400 nm',wave(short?5:6,P)],['light source',[disk(150,114,81,81,'honey'),disk(150,114,63,63,'paper'),seq(12,i=>{let a=i*Math.PI/6;return ink('M'+(150+92*Math.cos(a))+' '+(114+92*Math.sin(a))+' L'+(150+111*Math.cos(a))+' '+(114+111*Math.sin(a)),3,Y)}),ink('M101 112 Q125 50 151 112 Q177 173 199 112',5,P)]],[short?'600 THz':'600 nm',wave(short?6:4,B)]]);
}
const both=f=>()=>[f(false),f(true)];
const half=(i,f)=>({art,cases})=>cases.map((c,j)=>i===j?f():art.from(c.scene,c.label));
module.exports={glass,flask,phase,mol,lens,bubbles,both,half,art:{'3.3':both(phase),'3.7':both(dilute),'3.9':half(0,strip),'3.12':both(light)}};

