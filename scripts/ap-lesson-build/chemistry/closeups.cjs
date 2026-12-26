const {seq,at,I,G,B,R,M,P}=require('../src/atlas/pen.cjs');
const {ink,fill,disk,ball,story,label,dash}=require('./lab.cjs');
const {glass,flask,lens,bubbles,both,half,phase,mol}=require('./atlas.cjs');
function percent(peroxide){
 const r=peroxide?32:16;
 return story('Fraction by mass   ·   include every atom',[[peroxide?'peroxide':'water',peroxide?[ink('M79 71 L118 130 L184 125 L226 186',12),ball(79,71,23,'pool'),ball(118,130,37,'coral'),ball(184,125,37,'coral'),ball(226,186,23,'pool')]:mol('H₂O',150,98,2.3,Math.PI/2)],
 ['hydrogen mass',[ball(99,105,40,'pool'),ball(201,105,40,'pool'),label(150,180,'2.016 g')]],
 ['oxygen mass',[peroxide?[ball(94,105,46,'coral'),ball(206,105,46,'coral')]:ball(150,105,46,'coral'),label(150,180,r+'.00 g')]]]);
}
function trends(group){
 const names=group?['Li','Na','K']:['Na','Mg','Cl'];
 return story(group?'Outer electrons become easier to remove':'The outer shell is pulled in across a period',names.map((s,i)=>{
  const r=group?62+i*22:[106,91,56][i];
  return [s+'   '+(group?[520,496,419][i]+' kJ/mol':[186,160,99][i]+' pm'),
   [seq(group?i+2:3,j=>disk(150,126,r-j*(group?22:r*.27),r-j*(group?22:r*.27),j%2?'paper':'pool',1.7)),
    ball(150,126,15,'coral'),seq(group?1:[1,2,7][i],j=>{const a=-.8+2*Math.PI*j/[1,2,7][i];return ball(150+r*Math.cos(a),126+r*Math.sin(a),7,'violet')}),
    group?ink(`M${160+r*.7} ${115-r*.72} L263 11 L245 13 M263 11 L260 28`,3,P):ink(`M150 126 L${150-r} 126 M${150-r} 119 L${150-r} 133`,3,G)]];
 }));
}
function neutral(al){
 const pos=al?'Al³⁺':'Ca²⁺',neg=al?'O²⁻':'Cl⁻';
 function ion(x,y,is,r){
  return [disk(x,y,r,r,is?'lilac':'fern'),label(x,y-12,is?pos:neg,I,20)];
 }
 return story('Equal total charge   ·   opposite signs',[[pos,[ion(150,124,true,69),seq(al?3:2,j=>label(98+j*(al?52:104),205,'+',P,25))]],
 [neg,[ion(150,124,false,79),seq(al?2:1,j=>label(150+(al?j*64-32:0),212,'−',G,25))]],
 [al?'2 to 3':'1 to 2',al?[ion(93,71,true,41),ion(200,71,true,41),seq(3,i=>ion(55+i*95,168,false,43))]:[ion(150,71,true,45),ion(90,169,false,50),ion(210,169,false,50)]]]);
}
function piston(dense){
 const cylinder=(n,r,high)=>[fill('M52 14 L52 225 L248 225 L248 14 L234 14 L234 210 L66 210 L66 14 Z','lilac'),fill('M143 9 L157 9 L157 49 L232 49 L232 68 L68 68 L68 49 L143 49 Z','shell'),
 seq(n,i=>ball(89+i%4*41+Math.sin(i*8)*5,92+Math.floor(i/4)*46+Math.cos(i)*5,r,high?'coral':'pool'))];
 return story(dense?'Particle volume matters under compression':'Attractions can reduce the measured pressure',
 [[dense?'100 atm ideal':'10 atm ideal',cylinder(dense?12:6,5,false)],
 [dense?'finite volume':'attraction',dense?[disk(150,120,112,112,'paper'),seq(7,i=>ball(i?150+68*Math.cos(i*Math.PI/3):150,i?120+68*Math.sin(i*Math.PI/3):120,32,'coral'))]:
 [ball(65,121,37,'pool'),ball(235,121,37,'pool'),ink('M108 119 L138 119 L126 110 M138 119 L126 128 M192 119 L162 119 L174 110 M162 119 L174 128',3,G)]],
 [dense?'128 atm measured':'8.4 atm measured',cylinder(dense?12:6,dense?17:11,true)]]);
}
function speeds(warm){
 const particle=(r,l,c)=>[ball(150,127,r,c),seq(3,i=>ink('M'+(142-r-l)+' '+(115+i*12)+' L'+(142-r)+' '+(115+i*12),2.5,B)),ink('M'+(159+r)+' 127 L'+(159+r+l)+' 127 L'+(148+r+l)+' 116 M'+(159+r+l)+' 127 L'+(148+r+l)+' 138',3,G)];
 return story(warm?'Doubled absolute temperature   ·   compare rms speeds':'Equal temperature   ·   equal mean kinetic energy',
 [[warm?'He at 300 K':'He   1367 m/s',particle(27,warm?65:96,'pool')],['random motion',[glass(210),seq(5,i=>ball(98+(i*41)%100,77+i*26,10,'pool')),ink('M94 99 L131 69 L182 98 L99 153 L130 199',2,P)]],
 [warm?'He at 600 K':'Xe   239 m/s',particle(warm?27:62,warm?92:20,warm?'pool':'lilac')]]);
}
module.exports={'1.3':both(percent),'1.7':both(trends),'1.8':both(neutral),'3.5':both(speeds),'3.6':both(piston)};

