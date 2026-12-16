// Chemical changes use the same pen and color key as the earlier lab scenes.
const {seq,at,I,G,B,P,R,M}=require('../src/atlas/pen.cjs');
const {ink,fill,disk,ball,story,label,dash,shadow}=require('./lab.cjs');
const {glass,flask,mol,both}=require('./atlas.cjs');
function entropy(gas){
 if (!gas){
  const frame=()=>[disk(150,126,122,120,'pool'),disk(150,126,114,112,'paper')];
  const positions=[[85,92],[154,62],[209,97],[100,165],[170,139],[203,194]];
  return story('Six molecules   ·   more ways to choose neighbors',[
   ['ice',[frame(),seq(6,i=>{const a=i*Math.PI/3;return mol('H₂O',150+72*Math.cos(a),126+72*Math.sin(a),.77,a+Math.PI)})]],
   ['melting',[glass(143),fill('M85 132 L104 93 L146 88 L184 120 L163 165 L115 166 Z','pool'),ink('M85 132 L132 128 L146 88 M132 128 L163 165',2)]],
   ['liquid',[frame(),positions.map(([x,y],i)=>mol('H₂O',x,y,.68,i*1.9))]]]);
 }
 const no=(x,y,s)=>at([ink('M19 -26 L0 0 L19 26',5),ball(0,0,12,'violet'),ball(19,-26,11,'coral'),ball(19,26,11,'coral')],x,y,s,Math.abs(s));
 const chamber=()=>[fill('M19 20 L281 20 L281 228 L19 228 Z','paper'),ink('M29 32 L29 191 M271 59 L271 217',2,M)];
 return story('Count independently moving molecules in the gas',[
 ['eight NO₂',[chamber(),seq(8,i=>no(40+i%4*63,71+Math.floor(i/4)*107,.86))]],
 ['pairing',[ink('M120 124 L180 124',7),no(120,124,-2.2),no(180,124,2.2)]],
 ['four N₂O₄',[chamber(),seq(4,i=>{const x=82+132*(i%2),y=72+Math.floor(i/2)*105;return [ink('M'+(x-12)+' '+y+' L'+(x+12)+' '+y,4),no(x-12,y,-.86),no(x+12,y,.86)]})]]]);
}
function deposit(silver){
 const coat=silver?'paper':'bronze';
 const halfCell=(done)=>[glass(99,silver?'lilac':'pool'),
   fill('M123 30 L177 30 L177 195 L123 195 Z','shell'),ink('M150 30 L150 4 L246 4 L246 35 L233 21',3),
   ...seq(done?(silver?2:8):14,i=>disk(i%2?200:93,117+Math.floor(i/2)*15,6,6,silver?'paper':'pool')),
   done?seq(silver?12:6,i=>ball(i%2?173:127,190-Math.floor(i/2)*(silver?15:31),8,coat)):[]];
 const stopwatch=[shadow(),fill('M131 5 L169 5 L169 32 L131 32 Z','lilac'),disk(150,128,105,105,'violet'),disk(150,128,92,92,'paper'),
   seq(12,i=>{const a=i*Math.PI/6;return ink('M'+(150+86*Math.cos(a))+' '+(128+86*Math.sin(a))+' L'+(150+76*Math.cos(a))+' '+(128+76*Math.sin(a)),2)}),
   ink('M150 61 L150 128 L194 101',4,P),disk(150,128,6,6,'shell'),label(150,151,'600 s',I,21)];
 return story(silver?'Silver needs one electron per ion':'Copper needs two electrons per ion',[
  [silver?'Ag+ in solution':'Cu²⁺ in solution',halfCell(false)],
  ['2.00 A for 600 s',stopwatch],
  [silver?'1.34 g silver':'0.395 g copper',halfCell(true)]]);
}
function solution(salt){
 const grains=n=>seq(n,i=>{const x=88+i%6*19,y=212-Math.floor(i/6)*14;return fill(`M${x} ${y} L${x+3} ${y-11} L${x+17} ${y-9} L${x+14} ${y+3} Z`,'paper',1.3)});
 const ions=n=>seq(n,i=>ball(90+i%4*36,118+(i%3)*24,9,i%2?'fern':'lilac'));
 return story(salt?'A small equilibrium constant still allows dissolution':'Energy cost and dispersal both matter',[
 [salt?'AgCl present':'ionic solid',[glass(84),grains(salt?17:12)]],
 [salt?'Q below Ksp':'ions separate',[disk(150,127,110,108,'paper'),ball(80,136,31,'lilac'),ball(220,136,31,'fern'),ink('M142 132 L119 132 L127 123 M158 132 L181 132 L173 123',3,G),label(80,123,'+',I,20),label(220,123,'−',I,20)]],
 [salt?'toward saturation':'ions dispersed',[glass(84),grains(salt?14:0),ions(salt?2:8)]]]);
}
module.exports={'9.1':both(entropy),'9.6':both(solution),'9.11':both(deposit)};

