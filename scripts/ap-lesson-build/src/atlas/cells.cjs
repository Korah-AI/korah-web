const {B,G,R,Y,P,I,M,seq,p,oval,o,dots,t,ar,at,panel:f,story:s,cell,nucleus,leaf,membrane,channel,mito,dna}=require('./pen.cjs');
const cube=[p('M35 65 L90 25 L235 25 L180 65Z',G,G),p('M180 65 L235 25 L235 160 L180 200Z',P,P),p('M35 65 L180 65 L180 200 L35 200Z',B,B)];
const micro=[p('M15 200 L15 90 '+seq(10,i=>`Q${27+i*25} 5 ${39+i*25} 90`).join(' ')+' L265 200Z',G,G),nucleus(137,151,32)];
const ions=dots([[36,22],[64,48],[94,25],[174,24],[218,52],[242,23]],7,R,'coral');
const pump=p('M103 59 Q142 92 177 59 C214 94 151 110 181 151 Q144 195 96 152 C130 120 63 89 103 59Z',P,P);
const glucose=(x,y)=>at(p('M-15 0 L-7 -13 L7 -13 L15 0 L7 13 L-7 13Z',Y,'honey'),x,y);
const plant=(r)=>[p('M43 16 L237 16 L237 204 L43 204Z',G,G,6),o(140,110,r,r,B),nucleus(140-r*.62,110,17)];
const ves=(x,y,r)=>[o(x,y,r,r,B),p(oval(x,y,r-5),B,null,2),dots([[x-10,y-9],[x+9,y-6],[x,y+11]],6,P,'blush')];
const bacteria=[p('M52 63 C89 25 137 58 197 93 C272 136 206 202 153 171 L68 128 Q22 105 52 63Z',G,G),p('M75 82 C165 38 117 171 184 123 S89 139 75 82Z',P),dots([[70,110],[95,78],[147,95],[168,150],[192,122]],4),p('M212 149 Q245 139 239 170 Q235 200 270 191',G)];
const pore=[membrane(42),channel];
const redCell=[o(140,110,106,66,R,'blush'),p(oval(140,110,67,30),R,'coral'),p('M54 99 Q65 74 98 68',R)];
module.exports={
'2.2':s(micro,
 f('One small cube','Start with a cube one millimeter across. Six faces serve one cubic millimeter.',at(cube,64,52,.6),t(140,185,'6 ÷ 1 = 6')),
 f('Twice as wide','Double each edge. Now count four squares on every face and eight cubes inside.',cube,p('M107 65 L107 200 M35 132 L180 132 L235 92 M107 65 L162 25 M62 45 L207 45 L207 179',I)),
 f('More exchange surface','See how these tiny projections add membrane without adding a large interior? Those are microvilli.',micro,seq(4,i=>ar(27+75*i,3,27+75*i,40)))),
'2.3':s([membrane(40),channel,ions],
 f('One phospholipid','The blue head can contact water. The two tails avoid it. Notice the bend in one tail.',o(140,56,31,31,B,'pool'),p('M127 86 L125 186 M153 86 L154 138 L189 183',Y,null,10)),
 f('Two layers','Turn the lower row upside down. The tails meet inside, and both rows of heads face water.',membrane(),t(140,22,'outside'),t(140,170,'cytosol')),
 f('Fluid mosaic','The protein spans the layer. Neighboring lipids can slide sideways around it.',pore,ar(16,45,87,45),ar(268,175,190,175))),
'2.4':s(redCell,
 f('Small and nonpolar','Follow this pair of oxygen atoms into the oily interior. It needs no channel.',membrane(),dots([[54,31],[70,31]],9,R,'coral'),ar(74,41,169,183)),
 f('Hydrated sodium','Water molecules surround this charged sodium ion. Losing that shell is energetically costly.',o(140,110,22,22,R,'coral'),t(140,95,'+'),seq(6,i=>{let a=i*Math.PI/3,x=140+64*Math.cos(a),y=110+64*Math.sin(a);return [o(x,y,12,12,R,'blush'),dots([-1,1].map(k=>[x+18*Math.cos(a+k*.85),y+18*Math.sin(a+k*.85)]),7,B,'pool')]})),
 f('Selective passage','A selective pore provides a water-friendly route across the membrane for sodium.',pore,ions,dots([[140,80],[140,144]],8,R,'coral'),ar(141,165,141,208))),
'2.5':s([membrane(44),pump,ions],
 f('Downhill leak','Sodium is abundant outside. An open channel lets it leak back into the cell.',pore,ions,ar(140,23,140,191)),
 f('Three sodium out','The pump uses ATP. Follow three red sodium ions as the binding sites open outward.',membrane(45),pump,dots([[118,34],[140,22],[162,34]],8,R,'coral'),ar(140,149,140,50),t(68,174,'ATP')),
 f('Two potassium in','Two potassium ions bind outside and ride the returning pump into the cytosol.',membrane(45),at(pump,280,220,-1),dots([[129,194],[151,194]],8,B,'pool'),ar(140,34,140,172))),
'2.6':s([membrane(44),pump,glucose(140,55),glucose(70,33),glucose(220,26)],
 f('Outward facing','Look at the opening above the membrane. A glucose molecule fits the carrier pocket.',membrane(46),p('M94 53 L140 115 L186 53 Q225 167 140 164 Q55 167 94 53Z',P,P),glucose(140,78)),
 f('Enclosed cargo','The outer gate closes. The carrier briefly holds the sugar away from both solutions.',membrane(46),o(140,110,52,61,P),glucose(140,110)),
 f('Inward facing','Now the pocket faces the cytosol. Glucose leaves, freeing this carrier for another cycle.',membrane(46),p('M94 167 L140 105 L186 167 Q225 53 140 56 Q55 53 94 167Z',P,P),glucose(140,192),ar(140,129,140,171))),
'2.7':s([o(140,115,119,83,G),o(140,115,101,69,G,'pool'),seq(8,i=>o(140+64*Math.cos(i*.785),115+35*Math.sin(i*.785),8,13,Y,'honey'))],
 f('Water enters','In fresh water the central vacuole expands. The rigid cell wall resists that expansion.',plant(91),ar(5,100,76,100),ar(275,100,204,100)),
 f('Water leaves','Now surround the cell with salt. Water leaves and the living contents pull away from the wall.',plant(54),ar(90,95,10,95),ar(190,95,270,95),dots([[18,29],[265,35],[20,165],[252,185]],6,R)),
 f('Pumping water out','A freshwater protist has no rigid plant wall. Its star-shaped contractile vacuole collects and expels water.',o(140,115,122,80,G),nucleus(92,110,35),seq(8,i=>p(`M187 101 L${187+44*Math.cos(i*.785)} ${101+44*Math.sin(i*.785)}`,B,null,5)),o(187,101,24,24,B,'pool'),ar(201,80,247,14))),
'2.8':s([cell(),nucleus(104,113,37),ves(181,82,26),ves(174,147,24)],
 f('Coupled transport','Here sodium and a hexagonal glucose molecule travel inward together through one carrier.',membrane(49),pump,glucose(165,28),o(119,28,8,8,R,'coral'),ar(119,44,119,194),ar(164,44,164,194)),
 f('Endocytosis','For larger cargo, watch the surface fold inward. Pinching off creates a transport vesicle.',p('M10 59 L92 59 C113 59 58 152 140 152 C222 152 167 59 188 59 L270 59',B,null,6),dots([[119,95],[159,93],[140,125]],7,P),ar(140,9,140,71)),
 f('Exocytosis','Reverse the direction. A vesicle fuses with the surface and releases cargo outside.',ves(140,178,33),p('M10 91 L95 91 Q140 189 185 91 L270 91',B,null,6),ar(140,105,140,30),dots([[88,39],[191,22],[170,61]],7,P))),
'2.9':s([cell(140,110,105),nucleus(107,104,42),ves(195,98,32),at(mito,78,128,.37)],
 f('Pump protons in','The membrane encloses a lysosome. A pump moves protons into the lumen.',cell(),at(pump,97,-2,.3),ar(140,3,140,88),dots([[100,105],[169,117],[139,165],[110,138]],7,R)),
 f('Acidic interior','Inside this boundary, a high proton concentration favors the activity of digestive enzymes.',cell(),seq(12,i=>o(140+62*Math.cos(i*.524),110+59*Math.sin(i*.524),6,6,R,'coral')),t(140,94,'pH 5')),
 f('Breakdown','Compare a long chain entering the compartment with the smaller pieces released after digestion.',cell(),dots(seq(7,i=>[86+18*i,78]),9,P),ar(140,94,140,132),dots([[106,144],[154,144],[124,165],[176,163]],8,P))),
'2.10':s(bacteria,
 f('Engulfment','Trace the two arms of the host membrane wrapping around a smaller bacterial cell.',p('M224 49 C78 -65 -82 198 123 204 Q249 203 251 135 C172 204 71 43 224 49Z',B,B),nucleus(81,133),at(bacteria,126,37,.52)),
 f('Retention','The bacterium persists inside the host. Both partners can benefit from exchanging resources.',cell(140,110,105),nucleus(91,108),at(bacteria,113,56,.5),ar(92,62,158,69),ar(176,150,98,157)),
 f('Mitochondrion','Look inside the folded inner membrane. The small DNA loop is one clue to this organelle’s history.',mito,p(oval(57,100,12,18),P),ar(42,24,56,71)))
};

