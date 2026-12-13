const {B,G,R,Y,P,I,M,seq,p,oval,o,dots,t,ar,at,panel:f,story:s,cell,nucleus,leaf,membrane,channel,mito,dna}=require('./pen.cjs');
const light=[o(44,38,20,20,Y,'honey'),seq(8,i=>{let a=i*.785;return p(`M${44+26*Math.cos(a)} ${38+26*Math.sin(a)} L${44+36*Math.cos(a)} ${38+36*Math.sin(a)}`,Y)})];
const shoot=(bend)=>[p(`M131 183 Q131 92 ${131-bend} 53 L${149-bend} 53 Q149 92 149 183Z`,G,G),leaf(140-bend,56,.61),at(leaf(0,0),139-bend,55,-.54,.54),p('M67 184 L210 184 M110 210 L140 184 L178 211 M140 184 L141 215',Y)];
const frog=[o(137,123,85,61,G),seq(2,i=>at([p('M80 110 C12 50 3 158 69 167 L36 190 L101 186 L63 150 Q75 130 80 110Z',G,G),p('M106 128 L101 182 L77 204 M101 182 L102 207 M101 182 L123 198',G,null,6)],i*280,0,i?-1:1,1)),o(140,88,91,54,G,G),seq(2,i=>[o(91+98*i,49,27,29,G,G),o(91+98*i,49,17,18,Y,'honey'),o(91+98*i,49,13,6,I,'eye')]),dots([[128,85],[152,85]],3,G),p('M70 99 Q140 134 210 99',I)];
const grasshopper=[p('M49 124 Q100 73 209 87 Q256 108 204 133 Q123 154 49 124Z',G,G),p('M199 92 Q131 56 23 114 L172 122Z',G,G),p('M155 125 L99 53 L60 177 L27 177 M178 131 L167 174 L189 174 M205 125 L211 174 L232 174 M229 92 L252 36 M220 89 L221 27',I,null,4),o(217,102,26,27,G),o(227,97,7,7,I,'eye'),p('M62 108 L167 94 M70 111 L162 112',G)];
// Draw each anatomical layer across the population in one continuous pass.
// Keep layers separate so pupils, markings and outlines stay on top.
function colony(specimens){
  const layers=new Map();
  for(const parts of specimens) parts.forEach(({d,...style},index)=>{
    const key=index+JSON.stringify(style);
    if(!layers.has(key))layers.set(key,{...style,d:''});
    layers.get(key).d+=d+' ';
  });
  return [...layers.values()];
}
const pond=n=>[o(140,111,135,98,B,'pool'),colony(seq(n,i=>at(frog,35+(i%4)*53+(i<4?12:0),34+Math.floor(i/4)*53,.17)))];
const star=[p('M140 10 Q154 9 168 79 Q267 69 253 90 L182 130 Q221 230 197 205 L140 162 Q65 225 75 196 L98 130 Q-9 65 41 82 L112 79Z',R,'coral'),seq(5,i=>{const a=i*1.257;return dots(seq(5,j=>[140+(20+j*15)*Math.sin(a),116-(20+j*15)*Math.cos(a)]),3,Y,'honey')}),o(140,116,15,15,Y,'honey')];
const mussel=[p('M18 140 Q33 72 173 38 C274 12 287 154 184 160 Q115 174 18 140Z',I,'shell'),p('M38 135 Q242 90 216 51 M56 139 Q181 143 229 98 M38 128 Q113 75 181 57',B,null,3)];
const bed=n=>seq(n,i=>at(mussel,3+i%4*68,32+Math.floor(i/4)*51,.25));
const meadow=n=>colony(seq(20,i=>{
  const j=i<n?0:1+(i-n)%3, color=[B,R,Y,G][j];
  const petals=seq(4+j,k=>oval(8*Math.cos(k*6.283/(4+j)),8*Math.sin(k*6.283/(4+j)),6));
  return at([p('M0 0 L0 20 L11 10',G),p(petals.join(' '),color,color),o(0,0,4,4,I,'honey')],39+i%5*50,22+Math.floor(i/5)*50);
}));
const fish=[p('M67 98 Q167 8 256 110 Q177 207 67 122 L11 169 L20 55Z',B,'pool'),p('M102 73 Q127 18 165 65 M135 143 L102 181 L94 137 M203 78 Q176 112 204 143 M229 123 L246 121',B),o(220,98,7,7,I,'eye'),seq(4,i=>p(`M${100+20*i} 90 Q${125+20*i} 110 ${100+20*i} 130`,G))];
const water=p('M7 86 Q39 69 73 86 Q105 103 139 86 Q173 69 207 86 Q242 103 273 86 L273 208 L7 208Z',B,B);
const plot=p('M24 15 L24 190 L268 190',I);
module.exports={
'8.1':s([light,shoot(39)],
 f('Directional light','The light comes from the left. Compare the illuminated and shaded sides of the stem.',light,shoot(0),ar(60,71,109,100)),
 f('Unequal growth','On the shaded right side, more auxin promotes elongation in this shoot.',shoot(0),dots(seq(6,i=>[145,67+19*i]),4,P),ar(179,65,179,168)),
 f('Curvature','The longer right side forms the outside of the curve. The tip turns toward the light.',light,shoot(66),ar(165,53,104,55))),
'8.2':s(grasshopper,
 f('Producer','This leaf captures light energy. After respiration some chemical energy remains in new plant material.',light,at(leaf(0,0),56,191,2.23),ar(61,69,104,110)),
 f('Primary consumer','A grasshopper eats plant tissue. Only part of the energy it takes in becomes new insect tissue.',grasshopper),
 f('Secondary consumer','The frog eats the insect. Some energy leaves as heat at each transfer.',at(frog,52,39,.8),seq(3,i=>p(`M${103+39*i} 57 Q${88+39*i} 42 ${103+39*i} 30 Q${118+39*i} 18 ${103+39*i} 3`,R)))),
'8.3':s(frog,
 f('Additions','Track births and immigration separately. Eggs represent potential recruits. The arrow shows a frog arriving.',pond(4),dots([[95,131],[115,131],[135,131],[105,150],[126,150]],7,G),ar(265,188,171,122)),
 f('Losses','Emigration moves a frog across the pond boundary. Deaths also reduce this population.',pond(5),ar(165,127,267,200)),
 f('Exponential growth','When the same fraction is added repeatedly, larger populations gain more individuals per interval.',plot,p('M31 180 C120 177 204 149 242 16',G,null,5),t(146,191,'time'))),
'8.4':s(pond(12),
 f('Low density','At low density, each frog can access more space and food. Few individuals are competing.',pond(3),at(grasshopper,97,91,.33)),
 f('Crowding','Now put many frogs in the same pond. Each individual has a smaller share of limited resources.',pond(12)),
 f('Carrying capacity','Trace the growth curve as it levels off near the carrying capacity marked K.',plot,p('M30 47 L246 47',R),t(260,28,'K'),p('M33 182 C155 182 83 52 249 52',G,null,5),t(140,192,'time'))),
'8.5':s(star,
 f('Predation','Follow the sea star toward its prey. Feeding removes mussels that would otherwise occupy rock.',at(star,3,11,.64),at(mussel,134,108,.53),ar(179,72,221,125)),
 f('Competitive release','Take away the predator. Mussels spread across the available attachment surface.',bed(12)),
 f('Space for neighbors','When predation opens patches, other organisms can establish themselves beside the remaining mussels.',bed(4),at(star,5,86,.52),seq(4,i=>[o(169+i%2*59,120+Math.floor(i/2)*50,22,21,Y),o(169+i%2*59,120+Math.floor(i/2)*50,9,9,I)]))),
'8.6':s(meadow(9),
 f('Equal abundance','Count five flowers of each type. This meadow has four species in equal proportions.',meadow(5)),
 f('One dominant species','The other meadow still has four species. Seventeen of twenty flowers now belong to just one.',meadow(17)),
 f('Sample two','Imagine picking two flowers at random with replacement. The dominant species makes a match more likely.',at(meadow(17),21,1,.59),p(oval(110,62,96,61),P),ar(141,127,141,170),dots([[119,191],[163,191]],15,B,'pool'))),
'8.7':s(fish,
 f('Runoff','Rain carries nutrients downhill from a field into the water. Follow the small gold dots.',water,p('M6 4 L181 88 L6 89Z',G,G),dots([[39,10],[68,26],[100,41],[132,56],[162,72],[193,98]],5,Y,'honey'),ar(120,13,202,68)),
 f('Algal bloom','With abundant nutrients algae multiply near the surface. Less light reaches deeper water.',water,seq(3,i=>dots(seq(16,j=>[17+j*16,80+12*i+8*Math.sin(j*.77)]),6,G)),at(fish,91,121,.42)),
 f('Oxygen depletion','As cells sink, decomposers use oxygen. The remaining fish have less dissolved oxygen available.',water,at(fish,6,92,.42),dots([[166,108],[186,137],[200,159],[225,184]],6,G),seq(5,i=>o(119+30*i,191-9*(i%2),10,5,P)),ar(233,104,236,161)))
};
