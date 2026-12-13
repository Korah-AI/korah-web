const {B,G,R,Y,P,I,M,seq,p,oval,o,dots,t,ar,at,panel:f,story:s,cell,nucleus,leaf,membrane,channel,mito,dna}=require('./pen.cjs');
const enzyme=p('M98 64 L119 107 L161 107 L182 64 C272 57 263 204 143 192 C26 211 6 71 98 64Z',B,B);
const sugar=p('M100 16 L182 16 L160 58 L121 58Z',Y,'honey');
const bound=[enzyme,at(sugar,0,46)];
const sun=[o(45,45,19,19,Y,'honey'),seq(10,i=>{let a=i*.628;return p(`M${45+26*Math.cos(a)} ${45+26*Math.sin(a)} L${45+38*Math.cos(a)} ${45+38*Math.sin(a)}`,Y)})];
const chl=[o(140,110,128,80,G),p(oval(140,110,120,72),G),seq(3,i=>seq(5,j=>o(78+i*62,139-13*j,27,10,G,'pool')))];
const rotor=[membrane(26),p('M124 58 L156 58 L156 160 L124 160Z',P,P),o(140,173,44,24,P,'blush'),ar(140,24,140,146),dots([[29,54],[87,22],[185,35],[239,17],[257,53]],6,R)];
const receptor=[membrane(23),p('M99 29 L140 60 L181 29 L156 77 L156 159 L181 193 L140 177 L99 193 L124 159 L124 77Z',P,P)];
const ligand=p('M114 25 L140 49 L166 25 Q140 -3 114 25Z',Y,'honey');
const vessel=[p('M5 73 Q120 32 275 73 L275 155 Q120 114 5 155Z',R,'blush'),seq(4,i=>[o(34+i*68,105+9*Math.cos(i*2),24,15,R,'coral'),o(34+i*68,105+9*Math.cos(i*2),12,5,R)])];
const pancreas=[p('M31 84 Q49 24 119 69 C154 98 238 44 257 80 C271 119 172 99 120 153 Q34 206 31 84Z',Y,'honey'),p('M49 147 Q94 87 241 84 M83 117 L74 74 M117 102 L121 136 M171 89 L182 106',R),dots([[68,100],[109,79],[151,115],[211,79]],6,P)];
const X=(x,y,c=B)=>at([p('M-16 -35 Q0 0 16 35 M16 -35 Q0 0 -16 35',c,null,10),o(0,0,5,5,I,'honey')],x,y);
const spindle=[cell(140,110,109),dots([[46,110],[234,110]],7,Y),seq(2,i=>p(`M46 110 Q90 ${16+i*188} 140 ${65+90*i} Q190 ${16+i*188} 234 110`,G,null,2))];
const graph=p('M25 17 L25 193 L268 193',I);
module.exports={
'3.1':s([enzyme,sugar],
 f('Active site','Match the angled sides of the sugar with the pocket in blue.',bound,ar(49,14,102,71)),
 f('Lower barrier','Follow the lower curve. The enzyme lowers the peak while the starting and ending levels stay fixed.',graph,p('M33 129 C117 129 83 18 139 18 S157 165 256 165',R),p('M33 129 C100 129 102 86 139 86 S171 165 256 165',G),ar(139,31,139,74)),
 f('Products leave','The two fragments separate. Notice the original pocket is ready for the next substrate.',enzyme,p('M51 18 L89 18 L89 54 L70 54Z M200 18 L238 18 L221 54 L200 54Z',Y,'honey'),ar(119,83,98,45),ar(162,83,184,45))),
'3.2':s([graph,p('M34 186 C134 165 159 11 184 21 S190 158 248 186',R),ar(118,15,165,29)],
 f('Working fold','At a suitable temperature the folded chain holds the binding pocket in place.',bound,p('M58 97 Q102 131 71 137 Q102 183 140 141 Q176 187 219 108',B)),
 f('Excess heat','Follow the same blue chain as it unfolds. The pocket has lost its shape.',sugar,p('M23 167 C93 33 97 215 39 185 S224 64 203 129 S138 66 178 83 S245 207 258 99',B,null,7)),
 f('Competition','Here the fold is intact. A red competitor occupies the pocket and keeps sugar out.',enzyme,sugar,p('M103 66 L177 66 L159 104 L121 104Z',R,'coral'))),
'3.4':s([sun,at(leaf(0,0),71,205,2.34)],
 f('Thylakoids','Zoom inside a chloroplast. Light excites electrons in the membranes of these stacked discs.',chl,at(sun,5,0,.6),ar(52,31,75,65)),
 f('Proton gradient','Protons collect inside the thylakoid. Their return through this purple enzyme drives ATP production.',rotor),
 f('Calvin cycle','Follow carbon dioxide into the cycle. Some carbon exits as G3P while the rest regenerates the acceptor.',t(140,0,'CO₂'),ar(140,32,140,59),ar(126,73,63,128),ar(66,146,207,146),ar(214,126,151,73),ar(220,146,244,180),t(240,188,'G3P'))),
'3.5':s(mito,
 f('Glycolysis','Count six carbons in glucose. Glycolysis splits them into two groups of three.',dots(seq(6,i=>[60+32*i,42]),14,Y,'honey'),ar(114,66,67,137),ar(166,66,213,137),dots([32,65,98,182,215,248].map(x=>[x,164]),14,G)),
 f('Matrix reactions','Inside the matrix, oxidation releases carbon dioxide and transfers electrons to carriers.',mito,ar(99,73,74,28),t(63,0,'CO₂'),ar(181,144,214,185),t(216,188,'NADH')),
 f('Inner membrane','Electron transport builds a gradient across the inner membrane. Trace proton return to the matrix through ATP synthase.',rotor,ar(51,185,51,30))),
'4.1':s([vessel,dots([[63,85],[136,115],[200,73],[263,119]],7,G)],
 f('Direct contact','These neighboring cells share a tiny passage. A messenger can move straight across.',cell(79,110,61),cell(201,110,61),p('M110 97 L170 97 M110 123 L170 123',G,null,6),dots([[118,110],[139,110],[160,110]],5,R)),
 f('Local signal','Follow the dots across the short gap from one cell to its neighbor.',cell(55,110,48),cell(225,110,48),dots([[110,98],[125,131],[142,107],[163,82],[169,123]],6,Y,'honey'),ar(91,48,190,48)),
 f('Long distance','An endocrine cell releases hormone into blood. Only cells with a matching receptor respond.',vessel,dots([[57,83],[92,128],[163,85],[248,122]],7,G),ar(51,32,219,32))),
'4.2':s([receptor,ligand],
 f('Reception','Watch the triangular signal dock at the outer end of the receptor.',receptor,ligand,ar(54,22,104,27)),
 f('Shape change','Binding changes the inner surface. Now a relay protein can dock on the cytosolic side.',receptor,ligand,o(140,199,23,13,G),ar(56,184,94,184)),
 f('Response','The relay activates an enzyme. The original hormone stayed outside throughout this process.',o(52,70,29,22,G),ar(85,76,129,117),at(bound,99,51,.73))),
'4.3':s([at(receptor,50,0,.64),at(ligand,50,0,.64),dots([[118,142],[165,150],[79,177],[133,193],[198,180]],9,Y)],
 f('First relay','The receptor on the left activates a G protein. That relay contacts the membrane enzyme on the right.',at(receptor,0,0,.56),at(ligand,0,0,.56),at(membrane(34),132,0,.52),o(205,63,20,44,G),o(128,138,37,24,P),ar(160,126,194,108)),
 f('Amplification','One active enzyme makes many cyclic AMP molecules. Follow their spread through the cytosol.',o(140,40,43,27,G),seq(5,i=>[ar(140,75,38+i*51,140),o(38+i*51,163,11,11,Y,'honey')]),t(140,187,'cyclic AMP')),
 f('Kinase cascade','Each active kinase can modify several targets. Count how the number grows at each row.',o(140,24,18,18,P),seq(2,i=>[ar(140,48,70+140*i,80),o(70+140*i,102,17,17,P),seq(3,j=>[ar(70+140*i,124,26+140*i+44*j,165),o(26+140*i+44*j,186,13,13,G)])]))),
'4.4':s(pancreas,
 f('After a meal','The red curve rises after a meal. The horizontal line marks the earlier glucose level.',graph,p('M31 150 L265 150',M),p('M31 150 Q92 150 108 96 Q138 22 186 42',R,null,5)),
 f('Insulin release','Beta cells in the pancreas release insulin into circulation as glucose rises.',at(pancreas,33,-12,.76),at(vessel,2,115,.98,.57),dots([[80,133],[118,153],[165,128],[205,173]],6,G)),
 f('Negative feedback','The curve returns toward baseline. The original stimulus for secretion is getting weaker.',graph,p('M31 150 L265 150',M),p('M31 150 Q92 150 108 96 Q138 22 165 42 Q185 153 264 150',G,null,5),ar(243,52,210,115))),
'4.5':s([spindle,X(140,65),X(140,155,R)],
 f('S phase','Inside the nucleus, the DNA is copied before any chromosomes line up.',cell(),nucleus(140,110,69),at(dna(),83,50,.42),at(dna(),83,86,.42)),
 f('Metaphase','These two duplicated chromosomes line up at the equator. Fibers reach them from opposite poles.',spindle,X(140,65),X(140,155,R)),
 f('Anaphase','Now sisters separate. Each pole receives one copy of each color.',cell(140,110,109),seq(2,i=>at([p('M48 110 L84 79 M48 110 L84 141',G),p('M113 57 L83 79 L113 98',B,null,8),p('M113 122 L83 141 L113 163',R,null,8)],i*280,0,i?-1:1,1)))),
'4.6':s([cell(),X(114,110),X(171,110,R),ar(232,14,181,66)],
 f('Missing attachment','Look at the bottom chromosome. Only one pole has a clear attachment to it.',cell(140,110,109),p('M46 110 L140 65 L234 110 M46 110 L140 155',G),X(140,65),X(140,155,R),ar(229,179,166,159)),
 f('Checkpoint delay','The checkpoint holds separation until attachment is corrected. Both sisters should face opposite poles.',spindle,X(140,65),X(140,155,R),p('M253 30 L253 68 M270 30 L270 68',R,null,7)),
 f('If control fails','Compare the two daughters. Both red copies went left, leaving the right cell missing that chromosome.',cell(72,110,66),cell(208,110,66),p('M48 86 L48 134 M204 86 L204 134',B,null,8),p('M74 86 L74 134 M98 86 L98 134',R,null,8)))
};
