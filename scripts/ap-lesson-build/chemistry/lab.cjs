// Hand-inked Chemistry atlas. Local objects use a 300 × 260 drawing area.
const {p,oval,at,seq,t,I,B,G,P,Y,R,M}=require('../src/atlas/pen.cjs');
const ink=(d,w=3,c=I)=>p(d,c,null,w);
const fill=(d,paint='paper',w=3)=>p(d,I,paint,w);
const disk=(x,y,r,s,paint,w=2.5)=>fill(oval(x,y,r,s),paint,w);
const wash=(d,paint)=>({...fill(d,paint,1),width:0.5});
const label=(x,y,s,c=I,n=22)=>t(x,y,String(s),c,n);
const dash=(x,y,x2,y2)=>ink(seq(8,i=>'M'+(x+(x2-x)*i/8)+' '+(y+(y2-y)*i/8)+' L'+(x+(x2-x)*(i+.52)/8)+' '+(y+(y2-y)*(i+.52)/8)).join(' '),2,G);
function ball(x,y,r,color){
 return [disk(x,y,r,r,color,Math.min(3,r/6)),ink(`M${x-r*.7} ${y-r*.24} Q${x-r*.6} ${y-r*.6} ${x-r*.22} ${y-r*.69}`,Math.max(1.5,r*.09),M),
  ink(`M${x+r*.17} ${y+r*.79} Q${x+r*.67} ${y+r*.64} ${x+r*.8} ${y+r*.21}`,Math.max(1,r*.055),I)];
}
const shadow=()=>[disk(151,238,128,10,'lilac',1.3),ink('M12 237 L284 237',1.4,M)];
const bend=x=>at([ink('M0 14 Q27 -4 57 10 M43 0 L58 10 L41 17',3,G)],x,202);
function story(caption,panels){
 return {caption,layers:panels.map(([name,body],i)=>{
  const x=225+375*i;
  return [at(body,x-150,81),label(x,360,name,[B,P,G][i],24),
    ink(`M${x-75} 398 Q${x} 394 ${x+75} 398`,2,[B,P,G][i]),i<2?bend(x+158):[]].flat(Infinity)
 }),focus:[2,0]};
}
const scale=(reading,sample)=>[shadow(),
 fill('M28 144 L53 105 L248 105 L273 144 L285 207 Q287 229 267 232 L33 232 Q12 231 15 210 Z','lilac'),
 fill('M28 145 Q29 138 45 138 L256 138 Q269 140 271 147 L283 200 Q287 212 273 217 L26 217 Q13 213 18 199 Z','paper'),
 fill('M37 157 L192 157 L194 205 L33 205 Z','shell'),
 fill('M42 162 L186 162 L187 199 L39 199 Z','fern',1.5),
 label(113,167,reading,I,20),disk(224,180,15,15,'coral'),disk(259,180,11,11,'pool'),
 ink('M224 168 L224 179 M217 175 C206 194 241 194 231 175 M252 180 L265 180',2),
 fill('M46 91 Q151 73 253 91 L253 107 C247 136 54 133 46 107 Z','violet'),
 disk(150,90,104,22,'paper'),disk(150,90,91,15,'lilac',1.5),sample];
const copper=()=>[fill('M87 57 Q84 35 112 31 L179 24 Q204 23 213 36 L222 77 Q226 95 186 99 L117 100 Q88 99 87 81 Z','bronze'),
 ...seq(6,i=>{let y=41+i*8;return ink(`M88 ${y} C88 ${y+19} 211 ${y+10} ${215+i} ${y-3}`,2.6)}),
 disk(149,37,61,16,'honey'),disk(147,37,40,9,'paper'),ink('M89 40 Q91 28 112 26 M100 26 Q116 13 155 18 M115 100 Q129 109 191 98',2,Y)];
const carbon=()=>[fill('M76 81 L90 33 L140 12 L188 23 L220 75 L191 98 L103 95 Z','shell'),
 ink('M78 80 L130 60 L140 14 M130 60 L188 24 M130 60 L191 97 M104 95 L129 61 M92 34 L130 60',3,M),
 ink('M102 43 L121 34 M107 51 L126 41 M153 54 L183 36 M165 57 L189 43',2.6,B)];
function tile(symbol,z,mass,paint){
 return [fill('M70 27 L239 27 L239 223 L70 223 Z','shell'),fill('M61 18 L230 18 L230 214 L61 214 Z',paint),
 label(92,33,z,I,23),label(148,83,symbol,I,30),ink('M75 143 L215 143',2),
 label(145,159,mass,I,25),ink('M79 201 Q137 213 215 196 M194 37 L212 37 L212 58',2,P)];
}
function count(carbon){
 const pts=seq(carbon?12:4,i=>[84+i%4*44,carbon?72+Math.floor(i/4)*44:119]);
 return [disk(145,121,119,109,'paper'),pts.map(([x,y])=>ball(x,y,17,carbon?'shell':'bronze')),
   carbon?ink('M46 139 Q141 145 245 139',2,P):seq(4,i=>disk(84+44*i,164,14,14,'paper',1.4))];
}
function balance(c){
 return story(c?'Each full group represents one mole':'Half the reference mass gives half a mole',
 [[c?'18.0 g carbon':'31.775 g copper',scale(c?'18.0 g':'31.775 g',c?carbon():copper())],
 [c?'12.0 g per mole':'63.55 g per mole',tile(c?'C':'Cu',c?6:29,c?'12.0':'63.55',c?'pool':'honey')],
 [c?'1.50 mol':'0.5000 mol',count(c)]]);
}
function sand(n){
 return [shadow(),fill('M43 31 L253 31 L245 213 Q244 238 148 238 Q52 237 51 213 Z','paper'),
 disk(148,31,105,18,'pool'),disk(148,31,94,12,'paper'),
 fill('M53 147 Q92 136 137 142 Q195 123 245 151 L241 212 Q231 232 149 232 Q61 229 55 209 Z','honey'),
 seq(36,i=>disk(66+(i*37)%165,159+(i*19)%53,2+i%3,2,'bronze',1)),
 seq(n,i=>{const x=66+(i*37)%158,y=139-Math.floor(i/8)*21+i%3*5;return fill(`M${x} ${y} L${x+13} ${y-7} L${x+20} ${y+5} L${x+6} ${y+12} Z`,'paper',1.8)}),
 ink('M62 67 L63 124 M218 80 L249 80 M225 102 L249 102 M218 124 L249 124',2,B)];
}
function composition(more){
 return story(more?'Changing the recipe changes the percentage':'Count the entire mixture in the denominator',
 [['16 g sand',sand(0)],[more?'add 8 g salt':'add 4 g salt',sand(more?16:8)],
 [more?'8 of 24 grams':'4 of 20 grams',[disk(150,126,101,101,'honey'),fill(more?'M150 126 L150 25 C225 25 276 107 237 177 Z':'M150 126 L150 25 Q225 25 246 95 Z','pool'),label(135,158,'sand'),label(more?191:183,64,'salt',I,18)]]]);
}
module.exports={ink,fill,disk,ball,shadow,story,scale,carbon,copper,sand,tile,label,dash,balance,composition};

