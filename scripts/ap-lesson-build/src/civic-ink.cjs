// Original board drawings in local coordinates around a shared pen origin.
const {p,o,seq,I,V,B,M,P,G,Y,arc,txt,teach}=require('./physics-one.cjs');
const {at}=require('./atlas/pen.cjs'); const l=(d,c=I,w=3)=>p(d,c,null,w),fill=(d,f='teal')=>p(d,I,f,3),circle=(x,y,r,c='teal')=>o(x,y,r,r,I,c);
const person=(x,y,c='teal')=>[fill('M'+(x-24)+' '+(y+55)+' Q'+(x-23)+' '+(y+19)+' '+x+' '+(y+20)+' Q'+(x+23)+' '+(y+19)+' '+(x+24)+' '+(y+55)+'Z',c),circle(x,y,17,'paper')];
const crowd=[person(-66,0),person(66,0),person(-31,-38,'pink'),person(31,-38,'pink'),person(0,19,'green')];
const sheet=[fill('M-61 -84 L33 -84 L62 -55 L62 83 L-61 83 Z','paper'),l('M33 -84 L33 -55 L62 -55 M-40 -56 L10 -56',V,5),l(seq(5,i=>'M-41 '+(-33+16*i)+' L39 '+(-33+16*i)).join(' '),M,2),l('M-40 59Q-29 27 -22 55 Q-11 44 -3 57 L20 57',B)];
const pillars=[fill('M-99 -24 L0 -76 L99 -24 Z'),l('M-95 -17 L95 -17 M-95 57 L95 57 M-102 67 L102 67 M-110 77 L110 77',I,5),seq(5,i=>{let x=i*38-76;return fill('M'+(x-10)+' -9 L'+(x+10)+' -9 L'+(x+7)+' 48 L'+(x-7)+' 48Z','paper')}),circle(0,-42,9,'pink')];
const dome=[fill('M-106 72 L-106 10 L-56 10 L-56 -9 L56 -9 L56 10 L106 10 L106 72 Z'),fill('M-52 -18 Q-45 -68 -9 -68 L-9 -83 L9 -83 L9 -68 Q45 -68 52 -18Z','paper'),l('M-23 -18 Q-21 -55 0 -66 Q21 -55 23 -18 M-56 -16 L56 -16 M-115 81 L115 81',V,4),l(seq(9,i=>'M'+(-88+i*22)+' 24 L'+(-88+i*22)+' 59').join(' '),I,8)];
const vote=[fill('M-80 5 L-54 -27 L60 -27 L80 5 L80 78 L-80 78Z'),l('M-80 5 L80 5 M-43 -9 L43 -9',I,5),fill('M-35 -10 L-41 -84 L34 -84 L35 -10','paper'),l('M-21 -49 L-6 -35 L18 -67',G,6),circle(0,41,17,'paper')];
const weights=[l('M0 -70 L0 64 M-72 -48 L72 -48 M-51 68 L51 68',I,6),circle(0,-48,7,'pink'),[-68,68].map(x=>[l('M'+(x-38)+' 20 L'+x+' -48 L'+(x+38)+' 20'),fill('M'+(x-38)+' 20 Q'+x+' 73 '+(x+38)+' 20 Z')])];
const plots=[l('M-88 -77 L-88 73 L100 73'),[46,97,75,137].map((h,i)=>{let x=-72+i*43;return fill('M'+x+' 66 L'+x+' '+(66-h)+' L'+(x+27)+' '+(66-h)+' L'+(x+27)+' 66Z',i%2?'pink':'teal')})];
const money=[fill('M-97 -44 L97 -44 L97 56 L-97 56Z','green'),l('M-86 -35 L86 -35 L86 47 L-86 47Z M-95 66 L98 66'),circle(0,6,33,'paper'),l('M13 -9 C-16 -24 -20 6 0 6 C23 7 13 37 -14 21 M0 -19 L0 33',G,4),circle(-62,5,9),circle(62,5,9)];
const school=[fill('M-90 69 L-90 -9 L0 -61 L90 -9 L90 69Z','pink'),fill('M-18 69 L-18 16 L18 16 L18 69Z','paper'),l('M-105 -8 L0 -69 L105 -8 M-103 77 L103 77 M0 17 L0 69',I,5),circle(0,-21,13,'paper'),l('M0 -28 L0 -21 L8 -21 M-62 14 L-62 45 M-48 14 L-48 45 M48 14 L48 45 M62 14 L62 45',B,6)];
const mic=[fill('M-28 -52 C-28 -96 28 -96 28 -52 L28 2 C28 43 -28 43 -28 2Z'),l('M-45 -13 Q-45 48 0 48 Q45 48 45 -13 M0 48 L0 78 M-37 78 L37 78',I,6),l('M-28 -42 L-5 -42 M-28 -25 L-5 -25 M-28 -8 L-5 -8 M60 -54 Q85 -27 60 0 M77 -69 Q114 -25 77 15',V,4)];
const news=[fill('M-94 -68 L79 -68 L79 -31 L98 -31 L98 69 L-94 69Z','paper'),l('M79 -31 L79 68 M-80 -21 L65 -21 M-80 -33 L65 -33'),l('M-74 -49 L46 -49',V,11),fill('M-76 -8 L-15 -8 L-15 49 L-76 49Z'),l(seq(5,i=>'M-1 '+(i*13-5)+' L63 '+(i*13-5)).join(' '),I,3)];
const map=[fill('M-97 -57 L-24 -79 L35 -51 L97 -70 L97 52 L35 78 L-24 50 L-97 73Z','paper'),l('M-24 -79 L-24 50 M35 -51 L35 78',I,2),l('M-81 43 C-53 -66 -1 88 68 -27',B,5),circle(-81,43,8),circle(68,-27,9,'pink')];
const badge=[fill('M0 -85 Q45 -61 78 -59 Q76 40 0 86 Q-76 40 -78 -59 Q-45 -61 0 -85Z'),circle(0,-6,39,'paper'),l('M-23 -8 L-6 10 L26 -28',G,7)];
const veto=[sheet,circle(27,24,45,'paper'),l('M-1 -3 L54 51 M54 -3 L-1 51',P,8)];
const people=[person(-45,-32),person(45,-32,'pink'),l('M-78 42 L78 42 M-58 56 L58 56 M-35 70 L35 70',B,5)];
const city=[school, l('M0 -67 L0 -104 L46 -104 L38 -92 L46 -78 L0 -78',V,4)];
const exec=[fill('M-96 68 L-96 -33 L96 -33 L96 68Z','paper'),fill('M-62 -24 L0 -70 L62 -24Z'),l('M-62 -15 L62 -15 M-68 58 L68 58 M-110 76 L110 76',I,5),l(seq(5,i=>'M'+(i*22-44)+' -4 L'+(i*22-44)+' 49').join(' '),V,9),l('M-78 -6L-78 14M78 -6L78 14M-78 28L-78 48M78 28L78 48',I,8)];
const press=[fill('M-55 -93 L55 -93 L55 93 L-55 93Z'),fill('M-44 -75 L44 -75 L44 65 L-44 65Z','paper'),circle(0,79,6),circle(0,-43,16,'pink'),l('M-31 -8 L31 -8 M-31 11 L31 11 M-31 30 L9 30',V,4)];
const art={court:pillars,law:sheet,people,city,congress:dome,vote,rights:badge,press,news,speech:mic,budget:money,school,group:crowd,states:map,judge:weights,data:plots,block:veto,executive:exec};
function scene(id,title,code,words){
 const stages=code.split(' ').map((part,i)=>{
 const [symbol,...label]=part.split(':'),x=241+i*360;
 if(!art[symbol])throw Error(symbol);
 return [words[i],...at(art[symbol],x,172,1.04),txt(x,301,label.join(' ').replaceAll('_',' '),V,23),...(i?[arc(x-218,168,x-145,168)]:[])];
 });
 return teach(id,'example',title,...stages,['Follow those steps back to the evidence.',l('M852 344 Q960 338 1068 344',V)]);
}
module.exports={scene,art};
