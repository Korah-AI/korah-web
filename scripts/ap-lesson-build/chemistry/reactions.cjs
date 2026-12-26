const {seq,at,I,G,B,P,M}=require('../src/atlas/pen.cjs');
const {ink,fill,disk,ball,story,label,dash}=require('./lab.cjs');
const {glass,flask,lens,bubbles,both,phase}=require('./atlas.cjs');
const drops=(x=150)=>[fill(`M${x} 43 Q${x-21} 81 ${x} 80 Q${x+20} 81 ${x} 43 Z`,'pool'),disk(x,101,5,7,'pool')];
const crystal=(c='paper')=>seq(16,i=>{
 let x=85+((i*47)%110),y=220-Math.floor(i/5)*9;
 return fill(`M${x} ${y} L${x+6} ${y-11} L${x+18} ${y-9} L${x+11} ${y+1} Z`,c,1.3);
});
function ppt(ba){
 const left=ba?'Ba²⁺':'Ag⁺',right=ba?'SO₄²⁻':'Cl⁻';
 const cup=[glass(85),[[102,174],[169,161]].map(([x,y],i)=>disk(x,y,21,21,i%2?'fern':'lilac')),ba?[]:[disk(104,119,14,14,'honey'),disk(175,105,14,14,'pool')]];
 return story(ba?'Barium sulfate separates from solution':'Only the ions forming solid belong in the net change',
 [[left+' and '+right,cup],['ions meet',[disk(150,127,115,115,'paper'),disk(100,127,38,38,'lilac'),disk(196,127,48,48,'fern'),label(100,113,left),label(196,113,right),ink('M56 50 Q101 14 144 51 M132 34 L144 51 L124 51',2,G)]],
 [ba?'BaSO₄ solid':'AgCl solid',[glass(85),crystal(),ba?bubbles(0):[disk(104,137,14,14,'honey'),disk(175,104,14,14,'pool')]]]]);
}
function transfer(iron,detail=false){
 const c=iron?'paper':'bronze',metal=iron?'iron':'zinc';
 const strip=after=>[glass(104,iron?'lilac':after?'pool':'violet'),fill('M91 25 L132 18 L180 195 L139 205 Z','shell'),ink('M101 33 L147 194 M111 38 L154 190',2,M),after?seq(iron?8:11,i=>ball(129+i*4+11*Math.cos(i*2),119+i*8,9,c)):[]];
 return story('Charge lost by one species is gained by another',[[metal+' strip',strip(false)],
 [detail?'oxidation':'two electrons',[disk(150,124,113,113,'paper'),ball(91,140,34,'shell'),ball(212,140,32,c),ink('M91 92 Q151 14 213 91 L195 86 M213 91 L212 73',3,G),disk(140,56,7,7,'violet'),disk(161,56,7,7,'violet'),label(150,187,iron?'Fe to Ag⁺':'Zn to Cu²⁺',I,20)]],
 [iron?'silver deposit':'copper deposit',strip(true)]]);
}
function donate(acid,neutral=false){
 const names=neutral?['H₃O⁺','OH⁻','H₂O','H₂O']:acid?['HCl','H₂O','Cl⁻','H₃O⁺']:['H₂O','NH₃','OH⁻','NH₄⁺'];
 return story('Track one proton from the donor to the acceptor',
 [[names[0]+' + '+names[1],lens(names.slice(0,2))],['proton transfer',[disk(150,124,113,113,'paper'),ink('M61 162 Q133 9 234 150 M208 139 L234 150 L230 122',4,G),ball(143,82,24,'pool'),label(142,126,'H+',B,23)]],[names[2]+' + '+names[3],lens(names.slice(2),.6)]]);
}
function buret(second){
 const tube=(n)=>[fill('M123 6 L175 6 L175 188 L155 188 L155 221 L143 221 L143 188 L123 188 Z','paper'),fill('M127 63 Q149 77 171 63 L171 184 L127 184 Z','pool'),seq(11,i=>ink('M125 '+(12+i*15)+' L'+(i%5?138:147)+' '+(12+i*15),1.5)),fill('M111 180 L188 180 L188 194 L111 194 Z','lilac'),disk(149,187,11,11,'paper'),dash(151,70,234,70),label(231,33,n,G,20)];
 return story(second?'Each acid molecule can donate two protons':'Read the bottom of each meniscus at eye level',
 [[second?'acid sample':'initial level',second?flask(174):tube('0.40')],['add titrant',[at(flask(172),30,42,.8),at(drops(),0,-31)]],[second?'equivalence':'final level',second?flask(156,'lilac'):tube('20.40')]]);
}
function burn(n){
 return story('Count each kind of atom before and after',n?
 [['one nitrogen pair',lens(['N₂'])],['three hydrogen pairs',lens(['H₂','H₂','H₂'])],['two ammonia molecules',lens(['NH₃','NH₃'])]]:
 [['two Mg atoms',lens(['Mg','Mg'])],['one oxygen pair',lens(['O₂'])],['two MgO units',lens(['MgO','MgO'])]]);
}
const water=n=>story('Match the leftovers to the starting counts',[[n?'six H₂':'four H₂',lens(Array(n?6:4).fill('H₂'))],[n?'two O₂':'three O₂',lens(Array(n?2:3).fill('O₂'))],[n?'water + spare H₂':'water + spare O₂',lens(['H₂O','H₂O','H₂O','H₂O',...(n?['H₂','H₂']:['O₂'])])]]);
module.exports={'4.1':both(burn),'4.2':()=>[ppt(false),donate(false,true)],'4.3':both(water),
 '4.4':()=>[phase(true),story('A new gas forms when acid meets carbonate',[['carbonate',[glass(160),crystal()]],['add acid',[at(flask(176),30,42,.8),at(drops(),0,-30),bubbles(3)]],['carbon dioxide',lens(['CO₂'])]])],
 '4.6':both(buret),'4.7':()=>[ppt(true),transfer(false)],'4.8':both(donate),'4.9':()=>[transfer(false,true),transfer(true)]};
