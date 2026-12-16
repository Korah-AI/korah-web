const {seq,at,I,G,P,B,R,M}=require('../src/atlas/pen.cjs');
const {ink,fill,disk,ball,story,label,dash}=require('./lab.cjs');
const {glass,flask,lens,bubbles,both,mol}=require('./atlas.cjs');

function proton(base){
 const source=base?'H₂O':'HCl',acceptor=base?'NH₃':'H₂O';
 const product=base?'NH₄⁺':'H₃O⁺',other=base?'OH⁻':'Cl⁻';
 return story(base?'Water supplies a proton to ammonia':'Water takes a proton from hydrogen chloride',[
  [source+' + '+acceptor,lens([source,acceptor],base?.4:.1)],
  ['follow H+',[disk(150,128,117,116,'paper'),mol(other,83,158,1.25,2.8),mol(acceptor,212,159,1.18,1.6),
    ink('M75 110 Q148 19 211 102 L193 96 M211 102 L208 82',3,G),ball(147,64,17,'pool'),label(148,92,'H+',B,18)]],
  [other+' + '+product,lens([other,product],base?1.5:.9)]]);
}
function vial(n,amount){
 const cols=n>8?5:4,rows=Math.ceil(n/cols);
 return [glass(66),seq(n,i=>{
  const a=i<amount,x=145+(i%cols-(cols-1)/2)*30,y=149+((i/cols|0)-(rows-1)/2)*34;
  return [disk(x,y,10,10,a?'honey':'violet',1.7),a?disk(x+8,y-7,5,5,'paper',1.3):[]];
 })];
}
function dose(base){
 return [flask(174,base?'lilac':'blush'),fill('M130 2 L170 2 L157 49 L143 49 Z','paper'),disk(150,68,7,10,base?'violet':'coral'),
 label(150,122,base?'OH−':'H+',base?B:R,22)];
}
function buffer(base){
 return story('Gold pairs represent HA   ·   violet singles represent A−',[
 ['4 HA + 4 A−',vial(8,4)],[base?'add hydroxide':'add acid',dose(base)],
 [base?'3 HA + 5 A−':'5 HA + 3 A−',vial(8,base?3:5)]]);
}
function meter(value,acid){
 return [at(glass(98,acid?'blush':'pool'),-12,38,.82),
  fill('M78 46 L98 46 L98 192 Q88 208 78 192 Z','lilac'),
  ink('M88 46 C88 6 218 6 218 66',4),
  fill('M153 65 L286 65 L286 198 L153 198 Z','shell'),
  fill('M164 77 L275 77 L275 128 L164 128 Z','fern',2),label(220,90,value,I,22),
  label(220,141,'pH',M,20),disk(185,181,7,7,'coral'),disk(256,181,7,7,'fern')];
}
function capacity(small){
 const reservoir=n=>[disk(150,125,125,118,'paper'),seq(small?4:100,i=>{
 const x=small?104+92*(i%2):69+18*(i%10),y=small?85+82*(i>>1):48+17*(i/10|0);
 const r=small?27:6;
 return disk(x,y,r,r,i<n?'honey':'violet',small?3:1.2)})];
 return story('Each dot represents one millimole of a buffer component',[
 [small?'2 of each':'50 of each',reservoir(small?2:50)],['1 mmol of acid',dose(false)],
 [small?'3 HA + 1 A−':'51 HA + 49 A−',reservoir(small?3:51)]]);
}
function dissolve(mg){
 const slurry=n=>[glass(92),seq(n,i=>{const x=87+i%6*19,y=213-(i/6|0)*14;return fill(`M${x} ${y}`+' L'+(x+4)+' '+(y-12)+' L'+(x+19)+' '+(y-9)+' L'+(x+14)+' '+(y+3)+' Z','paper',1.5)})];
 return story(mg?'Hydroxide is consumed as water forms':'Carbonate is consumed as carbon dioxide escapes',[
 [mg?'Mg(OH)₂ solid':'CaCO₃ solid',slurry(mg?14:17)],
 ['add acid',[at(flask(155),20,22,.88),disk(151,96,7,10,'coral'),mg?mol('H₂O',150,185,.74,1.5):bubbles(6)]],
 [mg?'more dissolved Mg²⁺':'CO₂ escapes',[slurry(mg?4:6),mg?[label(146,125,'Mg²⁺',B),label(174,164,'Mg²⁺',B)]:[mol('CO₂',149,26,.8,.1),bubbles(4)]]]]);
}
module.exports={'8.1':both(proton),'8.4':both(buffer),'8.8':({art,cases})=>[
 story('Compare the change after equal doses of strong acid',[
 ['water starts at 7.00',meter('3.00',true)],['same acid dose',dose(false)],['buffer starts at 4.74',meter('4.72',false)]]),
 art.from(cases[1].scene,cases[1].label)],'8.10':both(capacity),'8.11':both(dissolve)};

