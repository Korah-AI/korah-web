const {seq,at,I,G,P,B,R,M}=require('../src/atlas/pen.cjs');
const {ink,fill,disk,ball,story,label,shadow,dash}=require('./lab.cjs');
const {glass,flask,both,bubbles,lens,mol}=require('./atlas.cjs');
function thermo(n){
 const y=round(189-4*n);
 return [fill('M122 188 L122 22 C122 2 154 2 154 22 L154 188 C211 242 64 242 122 188 Z','paper'),
 fill(`M133 191 L133 ${y} L144 ${y} L144 191 C180 226 98 226 133 191 Z`,'coral',1.6),
 seq(15,i=>ink('M155 '+(189-12*i)+' L'+(i%5?166:177)+' '+(189-12*i),1.6)),
 dash(144,y,228,y),label(226,y-33,n+' °C',R,21)];
}
const round=Math.round;
function cup(hot){
 return [shadow(),fill('M54 68 L82 222 Q147 245 220 222 L246 68 Z','lilac'),fill('M65 98 L87 216 Q145 233 214 216 L236 98 Z',hot?'blush':'pool'),
 disk(150,98,86,12,hot?'blush':'pool'),disk(150,67,99,16,'paper'),
 fill('M135 57 L138 6 L158 6 L156 59 Z','paper'),ink('M147 52 L149 23',3,R),ink('M71 120 L98 134 M76 143 L103 157 M80 166 L107 180',2,M),
 seq(3,i=>{const x=124+i*29;return ink(hot?`M${x} 190 L${x} 134 L${x-6} 145 M${x} 134 L${x+6} 145`:`M${x} 134 L${x} 190 L${x-6} 179 M${x} 190 L${x+6} 179`,3,hot?R:B)})];
}
function heat(a,b,name){
 return story(b>a?'The surroundings gain thermal energy':'The surroundings lose thermal energy',[['before',thermo(a)],[name,cup(b>a)],['after',thermo(b)]]);
}
function phaseHeat(){
 return story('Follow half a mole through both changes',[['solid',[glass(201),seq(4,i=>at([fill('M0 0 L38 0 L50 14 L51 51 L13 52 L0 40 Z','pool'),ink('M0 0 L14 14 L50 14 M14 14 L13 52',2)],75+i%2*57,92+Math.floor(i/2)*57))]],['liquid',[glass(126),mol('H₂O',123,166,.8,2.2),mol('H₂O',180,183,.7)]],['gas',lens(['H₂O','H₂O'])]]);
}
module.exports={'6.1':()=>[heat(24,18,'dissolving'),heat(20,29,'mixing')],'6.4':()=>[heat(20,23,'water'),heat(21,26,'solution')],'6.5':({art,cases})=>[art.from(cases[0].scene,cases[0].label),phaseHeat()]};

