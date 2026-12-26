const {B,G,R,Y,P,I,M,seq,p,oval,o,dots,t,ar,at,panel:f,story:s,cell,nucleus,leaf,membrane,channel,mito,dna}=require('./pen.cjs');
const finch=(depth=29)=>[
 p('M22 197 Q57 156 57 103 C48 15 181 10 193 83 Q215 100 190 124 Q158 145 161 202Z',I,'honey'),
 p('M66 137 Q110 112 146 158 Q124 186 77 192 M74 145 L52 186 M89 152 L75 177',Y),
 p('M70 90 Q133 44 180 83 Q104 87 135 131 Q98 124 70 90Z',I,'bronze'),
 p(`M182 ${101-depth} Q238 ${101-depth*.8} 265 109 Q229 ${103+depth} 181 ${101+depth} Q202 100 182 ${101-depth}Z`,I,'shell'),
 p('M188 102 Q224 101 264 109',Y),o(147,76,11,11,I,'eye'),o(150,72,3,3,B,'pool'),
 p('M68 106 L86 111 M77 121 L91 125 M107 49 L120 43 M120 52 L134 46',I,null,2)];
const seed=(x,y,k)=>at([p('M0 -22 Q34 4 0 22 Q-34 4 0 -22Z',Y,'honey'),p('M0 -15 Q-9 4 0 18',I,null,2)],x,y,k);
const axes=p('M24 20 L24 186 L265 186',I);
const bell=(x,c,h=120)=>p(`M${x-66} 181 C${x-24} 181 ${x-35} ${181-h} ${x} ${181-h} S${x+24} 181 ${x+66} 181`,c,null,4);
const shrub=(k)=>[p('M140 201 L140 69 M140 147 L80 94 M140 161 L198 102',G,null,6),leaf(135,121,k),at(leaf(0,0),130,135,-k,k),leaf(140,182,k*.87),at(leaf(0,0),135,187,-k*.87,k*.87),p('M72 202 L210 202',Y)];
const broccoli=[p('M125 202 L127 135 L69 73 L144 120 L214 66 L156 139 L160 202Z',G,G),seq(13,i=>o(140+69*Math.cos(i*.483),69+29*Math.sin(i*.483),23,23,G,G)),o(140,60,42,34,G,G),dots(seq(8,i=>[78+17*i,63+8*Math.sin(i)]),3,G)];
const pool=(n,k,cols=5)=>seq(n,i=>o(140+(i%cols-(cols-1)/2)*43,110+(Math.floor(i/cols)-(Math.ceil(n/cols)-1)/2)*40,14,14,(i*7%n)<k?R:B,(i*7%n)<k?'coral':'pool'));
const limb=(spread)=>[p('M45 12 Q64 4 63 26 L113 70 Q126 65 129 81 Q125 99 104 87 L48 40 Q29 39 45 12Z',Y,'honey'),
 p('M109 96 L157 135 M132 92 L173 121',B,null,11),o(177,139,14,13,P),seq(5,i=>{let a=.37+spread*(i-2);return at([p('M0 0 L27 0 M35 0 L54 0 M61 0 L79 0'.replace(/(\d+) 0/g,(_,n)=>n*Math.cos(a)+' '+n*Math.sin(a)),G,null,5)],177+17*Math.cos(a),139+17*Math.sin(a))})];
const moth=(dark)=>[p('M140 95 C12 -3 6 76 42 111 Q68 130 97 122 C61 175 118 209 140 141 C162 209 219 175 183 122 Q212 130 238 111 C274 76 268 -3 140 95Z',I,dark?'shell':'pool'),seq(2,i=>at([p('M138 106 L51 62 M127 112 L58 95 M124 122 L102 159 M139 94 Q130 62 114 61',dark?Y:M,null,2),dots([[83,68],[77,97],[111,147]],5,dark?Y:I)],280*i,0,i?-1:1,1)),o(140,118,9,45,I,'bronze')];
const tree=(flip=false)=>[p('M14 110 L68 110 L68 39 L217 39 M68 110 L68 149 L138 149 M138 110 L138 188 M138 110 L217 110 M138 188 L217 188',B,null,4),dots([[68,110],[138,149]],7,P),t(244,23,'C'),t(244,94,flip?'B':'A'),t(244,172,flip?'A':'B')];
const grass=(x,y,k=1,c=G)=>at([p('M0 0 Q-4 -53 -34 -65 Q-12 -30 0 0 Q5 -50 35 -60 Q11 -19 0 0 Q-9 -60 0 -88 Q11 -58 0 0Z',c,c),p('M-15 17 L0 0 L19 21 M0 0 L-2 24',Y)],x,y,k);
const globule=[o(140,110,93,93,B),seq(24,i=>{const a=i*Math.PI/12;return [o(140+91*Math.cos(a),110+91*Math.sin(a),7,7,B,'pool'),p(`M${140+82*Math.cos(a)} ${110+82*Math.sin(a)} L${140+70*Math.cos(a)} ${110+70*Math.sin(a)}`,Y)]})];
const rna=p('M107 137 Q49 79 119 94 C188 113 94 22 158 53 S118 166 191 144',G,null,6);
module.exports={
'7.1':s(finch(),
 f('Inherited variation','Compare the depth of the two beaks. Both shapes were present before the drought.',at(finch(14),0,60,.51),at(finch(39),137,60,.51)),
 f('Hard seeds remain','The deeper beak can crack tough seeds. That feeding advantage matters when softer food runs short.',at(finch(42),0,15,.84),seed(240,136,.9),seed(214,174,.65)),
 f('Reproductive success','Look at the offspring. The trait can spread if those successful parents pass it on.',at(finch(40),20,0,.54),seq(3,i=>at(finch(38),i*86,116,.35)))),
'7.2':s([seed(45,118,.55),seed(140,118,1.3),seed(234,118,2.15)],
 f('Directional','Read beak depth from left to right. The green distribution shifts toward deeper beaks.',axes,bell(96,M,93),bell(190,G),ar(102,43,184,43)),
 f('Stabilizing','Keep the center fixed this time. Fewer extremes leave a narrower distribution.',axes,at(bell(140,M,80),-84,0,1.6,1),at(bell(140,G,145),56,0,.6,1)),
 f('Disruptive','Both extremes do well. Notice the dip where intermediate beaks used to be common.',axes,bell(145,M,77),bell(91,G),bell(199,G))),
'7.3':s([at(shrub(1.3),0,41,.59),at(broccoli,128,41,.57)],
 f('Ancestral variation','Start with a wild mustard relative. Leaf size and flower development both vary among plants.',shrub(.67)),
 f('Select leaves','Choose parents with larger leaves generation after generation. Follow the enlarged blades in this kale line.',shrub(1.65)),
 f('Select buds','A different set of choices favors clustered flower buds. That is the structure we eat in broccoli.',broccoli)),
'7.4':s([p('M10 20 L110 95 L110 126 L10 201 M270 20 L170 95 L170 126 L270 201',M),dots([[66,26],[81,46],[115,44],[102,72],[140,109],[122,177]],9,B,'pool'),dots([[186,23],[154,57],[169,158],[181,190]],9,R,'coral')],
 f('Before the storm','Count the colors in this starting population. Eight of twenty allele copies are red.',pool(20,8)),
 f('Random survivors','Imagine only ten copies remain in this sample. Seven happen to be red after the storm.',pool(10,7)),
 f('Gene flow','Now a migrant brings a blue copy to the other population. Reproduction can spread that allele.',at(pool(6,1,2),-54,12,.85),at(pool(6,5,2),96,12,.85),ar(81,43,207,43),o(134,24,10,10,B,'pool'))),
'7.5':s([pool(20,8),p(oval(140,110,128,94),G)],
 f('Count alleles','Each circle is one allele. Eight red copies out of twenty give a recessive frequency of point four.',pool(20,8)),
 f('Random pairing','Each axis splits at sixty percent. The red corner covers four tenths times four tenths.',p('M40 10 L160 10 L160 130 L40 130Z',B,B),p('M160 10 L240 10 L240 130 L160 130Z M40 130 L160 130 L160 210 L40 210Z',G,G),p('M160 130 L240 130 L240 210 L160 210Z',R,'blush'),t(100,55,'36%'),t(200,55,'24%'),t(100,157,'24%'),t(200,157,'16%')),
 f('Two carrier routes','Read each row as a pair. Either parent could supply the recessive copy, so add both routes.',dots([[74,56],[205,155]],23,B,'pool'),dots([[205,56],[74,155]],23,R,'coral'),t(140,39,'+'),t(140,139,'+'))),
'7.6':s(limb(.27),
 f('Shared arrangement','Trace one upper bone, two forearm bones, the wrist and then five digits.',limb(.3)),
 f('Flipper','Bring the digits closer together. Even inside a paddle shape, the same bone sequence remains.',p('M30 9 Q120 1 242 128 Q316 222 185 193 Q94 150 30 9Z',B,B),limb(.13)),
 f('Wing','Now spread the digits to support a membrane. Different functions can preserve the underlying bone pattern.',p('M42 17 Q233 14 273 76 L257 156 L218 216 L84 146Z',P,P),limb(.44))),
'7.7':s([o(140,90,87,61,P),o(140,161,75,24,P),p('M15 133 Q140 117 265 133',G,null,6),dots([[118,74],[137,55],[155,36],[152,13]],10,Y,'honey')],
 f('Bacterial cell','Look for the little purple ribosomes distributed through the bacterial cytoplasm.',o(140,110,126,77,G),at(dna(),87,65,.4),dots([[54,81],[88,134],[166,66],[221,124],[162,155],[64,106]],7,P)),
 f('Eukaryotic cell','This cell has a nucleus. You can still find those same protein-building particles outside it.',cell(),nucleus(125,98,41),dots([[93,155],[174,136],[185,96],[143,162],[82,77]],7,P)),
 f('Common root','Trace both branches back to the lower junction. Shared machinery supports inheritance from a common ancestor.',p('M140 205 L140 124 L54 65 M140 124 L223 65',G,null,5),o(54,45,36,20,G),cell(223,43,33),dots([[140,124],[45,41],[62,47],[220,43]],6,P))),
'7.8':s(moth(false),
 f('Light bark','Compare the silhouettes on light bark. Which color is easier for a hunting bird to spot?',p('M9 14 L270 14 L270 208 L9 208Z',B,'pool'),at(moth(false),11,27,.53),at(moth(true),119,91,.52)),
 f('Dark bark','Keep the same moths and change only the background. Now the contrast reverses.',p('M9 14 L270 14 L270 208 L9 208Z',I,'shell'),at(moth(false),11,27,.53),at(moth(true),119,91,.52)),
 f('Later generations','If color is inherited and dark moths reproduce more, the dark fraction can rise.',seq(6,i=>at(moth(i!==1),i%3*92,23+92*Math.floor(i/3),.34)))),
'7.9':s(tree(),
 f('Trace backward','Start with A and B. Follow their branches left until you reach the first purple junction.',tree(),ar(198,148,153,148)),
 f('Older ancestor','To include C, keep going left to the earlier junction. This ancestor belongs to all three tips.',tree(),ar(16,175,60,124)),
 f('Rotate the node','Swap the positions of A and B around their junction. They still share exactly the same node.',tree(true))),
'7.10':s([at(finch(17),0,42,.51),at(finch(34),139,42,.51),p('M138 0 Q115 53 143 108 Q168 167 136 216',B,null,9)],
 f('Geographic split','A river divides a mixed population. Each side still starts with both variants.',pool(12,6,4),p('M138 1 Q121 50 142 110 Q161 167 139 219',B,null,12)),
 f('Divergence','With little gene flow, different variants become common on the two banks.',at(pool(6,1,2),-52,17,.84),at(pool(6,5,2),96,17,.84),p('M138 1 Q121 50 142 110 Q161 167 139 219',B,null,12)),
 f('Secondary contact','Remove the river and test mating. A persistent reproductive barrier would support speciation.',at(finch(16),0,36,.48),at(finch(38),280,36,-.48,.48),p('M125 153 L155 183 M155 153 L125 183',R,null,6))),
'7.11':s([grass(64,165,1.1),grass(140,165,1.6,Y),grass(222,165,1.3)],
 f('Standing variation','Before drought, this patch already contains several forms. Follow the tall central tuft.',seq(5,i=>grass(34+i*53,172,[.81,1.1,1.7,.96,1.15][i]))),
 f('Drought','The susceptible plants wilt. A tolerant individual remains capable of making seeds.',seq(5,i=>grass(34+i*53,172,i===2?1.55:.51,i===2?G:Y)),dots([[119,43],[133,29],[151,57]],5,Y)),
 f('Next generation','Seeds from survivors can restore abundance while leaving less variation than we started with.',seq(5,i=>grass(34+i*53,172,1.31,G)))),
'7.12':s([globule,rna],
 f('Building blocks','Small molecules are the starting point. Having those pieces alone does not give us inheritance.',dots([[54,60],[92,138],[188,69],[219,159]],13,Y,'honey'),dots([[132,78],[140,173],[42,105],[222,106]],10,G)),
 f('Folded RNA','Follow the green chain folding back on itself. Some RNA folds can catalyze chemical reactions.',at(rna,-53,-14,1.34),dots([[91,89],[109,73],[182,77]],8,Y,'honey')),
 f('Compartment','A lipid boundary can keep interacting molecules together. This is a hypothetical early compartment.',globule,rna,dots([[86,119],[122,65],[163,156],[193,109]],7,Y)))
};
