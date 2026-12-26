const {seq,at,I,G,B,R,M,P}=require('../src/atlas/pen.cjs');
const {ink,fill,disk,ball,story,label,dash}=require('./lab.cjs');
const {glass,flask,lens,bubbles,both,half,phase,mol}=require('./atlas.cjs');
function no(x,y,k,dir=1){
 return at([ink('M0 0 L35 -43 M0 0 L45 38',8),ball(0,0,24,'violet'),ball(35,-43,21,'coral'),ball(45,38,21,'coral')],x,y,k*dir,k);
}
function reversible(){
 return [ink('M28 98 L270 98 L250 80 M270 139 L28 139 L48 157',4,G),label(150,50,'forward',P),label(150,168,'reverse',B)];
}
function precip(){
 return [glass(86),seq(18,i=>disk(91+i%6*22,183+Math.floor(i/6)*13,9,8,i%2?'lilac':'fern'))];
}
function paircup(n){
 return [glass(71),seq(n,i=>ball(97+i%3*47,111+Math.floor(i/3)*55,14,i%2?'lilac':'fern'))];
}
function units(pairs){
 return [disk(150,123,127,121,'paper'),seq(8,i=>ball(67+(i%4)*55+(pairs&&i<4?(i%2?-10:10):0),i<4?79:161,18,'pool'))];
}
function dimer(){
 return story('The same eight units, grouped differently',[['eight singles',units(false)],['two units join',[disk(150,123,117,116,'paper'),ball(107,124,44,'pool'),ball(193,124,44,'pool'),ink('M44 51 L83 70 L71 53 M250 51 L211 70 L223 53',3,G)]],['four singles + two pairs',units(true)]]);
}
function boil(){
 return story('A physical change leaves the water molecules intact',[['liquid water',[glass(131),seq(3,i=>mol('H₂O',103+i*41,181,.59,i*2))]],['evaporation',[flask(179),bubbles(7),ink('M182 71 Q220 63 205 23 L197 36 M205 23 L220 31',3,G)]],['same molecule',lens(['H₂O'])]]);
}
function fromWater(reverse){
 const start=['2 H₂ and O₂',lens(['H₂','H₂','O₂'])],end=['2 H₂O',lens(['H₂O','H₂O'])];
 return story(reverse?'Reverse the reaction and supply energy':'Forming water releases energy',[reverse?end:start,
 [reverse?'energy in':'energy out',[disk(150,127,111,110,'paper'),ink(reverse?'M78 65 L113 94 L96 91 M222 65 L187 94 L205 91':'M113 94 L78 65 L83 81 M187 94 L222 65 L216 81',4,R),label(148,134,reverse?'+572 kJ':'−572 kJ')]],reverse?start:end]);
}
module.exports={
 '4.4':()=>[boil(),require('./reactions.cjs')['4.4']()[1]],'6.6':both(fromWater),
 '7.3':()=>[story('One dimer exchanges with two monomers',[['one N₂O₄',[no(123,119,1.15,-1),no(177,119,1.15)]],['reversible',reversible()],['two NO₂',[no(73,79,.95),no(213,173,.95,-1)]]]),
 story('Pure solids have constant activity',[['calcium carbonate',[glass(194),seq(6,i=>ball(89+22*i,186+i%2*11,17,'paper'))]],['reversible change',reversible()],['oxide and CO₂',[glass(193),seq(5,i=>ball(97+25*i,198,15,'honey')),mol('CO₂',150,102,1.1,.3)]]])],
 '7.8':half(0,dimer),
 '7.11':half(0,()=>story('Dissolving and crystallizing continue at equal rates',[['solid AgCl',precip()],['exchange',reversible()],['dissolved ions',[paircup(2),label(140,173,'Ag+    Cl−')]]])),
 '7.12':half(0,()=>story('Existing chloride reduces the dissolved silver concentration',[['pure water',glass(86)],['add chloride',[glass(109),seq(5,i=>disk(95+i%3*45,143+Math.floor(i/3)*42,16,16,'fern'))]],['more solid remains',precip()]]))
};

