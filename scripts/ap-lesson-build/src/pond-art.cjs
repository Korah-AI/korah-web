const {path,label,ellipse,arrow}=require('./helpers.cjs');

// Dorsal view. Each segment starts at the thorax. The feet, rather than
// the abdomen, contact the water. The short forelegs are held up for prey.
// Anatomy reference https://www.nps.gov/articles/pecies-spotlight-water-strider.htm
const ink=(d,width=4)=>path(d,{width,color:'ink'});
const wash=(d,paint,color='ink')=>path(d,{width:3,color,fill:color,paint});
const leg=(x,y,kx,ky,tx,ty,fx,fy)=>{
  const vx=kx-x,vy=ky-y,len=Math.hypot(vx,vy);
  const a=Math.round(-vy/len*5), b=Math.round(vx/len*5);
  return `M${x-a} ${y-b} L${kx-a*.5} ${ky-b*.5} Q${kx} ${ky-4} ${kx+a*.5} ${ky+b*.5} L${x+a} ${y+b} Z M${kx} ${ky} L${tx} ${ty} L${fx} ${fy}`;
};
const rear=leg(568,218,394,154,236,168,174,166)+' '+leg(568,253,396,320,235,373,170,384);
const middle=leg(610,208,562,89,432,49,371,41)+' '+leg(611,258,636,389,755,454,816,463);
const front=leg(665,207,723,139,779,146,794,155)+' '+leg(666,248,759,310,810,286,818,274);
const contact=[[203,167],[201,379],[402,46],[785,459]];
function ring(x,y,w,h) {
  return `M${x-w} ${y} a${w} ${h} 0 1 0 ${2*w} 0 a${w} ${h} 0 1 0 ${-2*w} 0Z`;
}
const strider={
  water: path('M130 251 q67 -6 137 0 t62 0 M888 271 q44 -5 105 0 t93 0 M182 84 q43 -5 79 0 M365 427 q82 -6 142 1 M1044 315 q28 -4 61 0',{color:'blue',width:2}),
  indent: wash(contact.map(([x,y])=>ring(x,y,52,10)).join(' '),'pool','blue'),
  backlegs:wash(rear,'shell'),
  midlegs:wash(middle,'shell'),
  forelegs:wash(front,'shell'),
  abdomen:wash('M591 210 C533 197 457 224 368 251 Q350 260 373 266 C461 276 537 268 600 252 Z','shell'),
  thorax:wash('M560 213 Q609 181 662 202 Q689 224 662 248 Q613 271 567 257 Q580 236 560 213 Z','honey'),
  wing:wash('M572 216 Q495 210 385 255 Q476 240 571 249 L558 237 Z','bronze'),
  stripe:path('M398 257 Q496 237 565 234 M588 217 Q619 204 653 213 M584 249 Q625 254 656 237',{highlight:true,width:4}),
  head:wash('M652 205 Q697 184 724 212 Q740 233 702 252 Q671 257 655 243 Q671 222 652 205Z','shell'),
  eyes:wash(ring(696,202,15,12)+' '+ring(701,243,15,12),'eye'),
  glint:path('M693 198 l4 0 M698 239 l4 0 M678 224 q10 -4 20 -2',{highlight:true,width:5}),
  feelers:ink('M720 216 L766 192 L843 178 L895 147 M726 227 L783 231 L861 212 L918 224',3.6),
  stridername:label(924,50,'Water strider',{size:32,anchor:'middle',color:'ink',focus:true}),
  namearrow:arrow(828,65,620,184,{color:'teal',width:3}),
  ripple:path(contact.map(([x,y])=>`M${x-74} ${y-4} q19 -19 121 -11 M${x+74} ${y+1} q-9 21 -129 12`).join(' '),{color:'blue',width:2.4}),
  foot:label(974,357,'Surface dimple',{color:'blue',anchor:'middle',size:27,focus:true}),
  footarrow:arrow(938,398,838,452,{color:'blue',width:3}),
};
module.exports={strider};


