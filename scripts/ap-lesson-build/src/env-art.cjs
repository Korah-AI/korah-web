const {o,p,dots,leaf,at,seq,B,G,I,M,R,P,Y}=require('./atlas/pen.cjs'),V='teal',e=require('./atlas/ecology.cjs');
// Every illustration uses a 280 by 220 field with absolute coordinates for scaling.
const box=(x,y,w,h,c=V)=>p('M'+x+' '+y+' L'+(x+w)+' '+y+' L'+(x+w)+' '+(y+h)+' L'+x+' '+(y+h)+'Z',I,c);
const l=(d,c=I,w=3)=>p(d,c,null,w);
const circle=(x,y,r,c=G)=>o(x,y,r,r,I,c);
const place=(art,x,y,k=1)=>at(art,x-140*k,y-110*k,k);
const row=(art,n,y=110)=>seq(n,i=>place(art,140+(i-(n-1)/2)*260/n,y,1/n));
const sea=[p('M10 72 Q56 58 105 72 Q140 82 188 70 Q230 58 270 72 L270 202 L10 202Z',B,'pool'),l('M25 91 L103 91 M150 96 L211 96 M29 109 L54 109 M177 176 L246 176',B,2)];
const ground=[p('M8 164 Q79 141 160 159 L270 160 L270 203 L8 203Z',Y,'honey'),dots([[24,174],[47,183],[78,168],[139,194],[184,183],[224,176],[249,190]],3,Y)];
const tree=[p('M111 197 L130 133 L94 98 L111 91 L135 113 L149 47 L165 58 L157 110 L194 85 L194 106 L157 137 L173 197Z',I,'honey'),p('M83 111 C45 115 37 59 82 59 Q95 15 125 33 C146 -5 204 17 195 51 C249 37 257 122 201 118 Q180 143 150 118 Q95 136 83 111Z',G,G),l('M139 126 L145 84 M152 106 L171 89 M145 93 L125 79 M79 83 Q83 66 108 68 M167 49 Q183 42 187 57',I,2)];
const rain=[p('M52 83 Q5 77 37 47 Q47 36 71 37 Q105 -15 143 30 Q197 1 210 45 Q258 41 249 80Z',I,'pool'),l(seq(9,i=>'M'+(49+i*24)+' 96 L'+(24+i*24)+' 145').join(' '),B,4)];
const sun=[circle(140,110,58,'honey'),l(seq(14,i=>{const u=i*Math.PI/7;return 'M'+(140+69*Math.cos(u))+' '+(110+69*Math.sin(u))+' L'+(140+95*Math.cos(u))+' '+(110+95*Math.sin(u))}).join(' '),Y,5)];
const rock=[p('M28 173 L45 84 L111 31 L210 51 L255 114 L230 182 L95 202Z',I,'muted'),l('M45 84 L121 116 L111 31 M121 116 L210 51 M121 116 L145 163 L230 182 M145 163 L95 202 M130 66 L158 62 M77 141 L56 161',I,3)];
const sprout=[l('M140 160 L140 68',G,7),leaf(139,104),at(leaf(0,0),140,138,-1,1),l('M139 155 L149 178 L170 193 M147 174 L136 192 M140 155 L113 169 L87 191 M116 168 L95 168',Y)];
const crop=[ground,sprout];
const grain=[ground,seq(5,i=>place(sprout,39+50*i,123,.55))];
const forest=[ground,row(tree,3,122),place(tree,99,82,.8),place(tree,193,96,.71)];
const fish=e['8.7'].cover, hopper=e['8.2'].cover,frog=e['8.3'].cover, meadow=e['8.6'].cover;
const water=[sea,place(fish,111,135,.47),dots([[175,126],[186,114],[187,92]],4,B,'paper'),l('M211 193 Q173 137 211 147 Q232 150 219 120 M226 194 Q251 159 242 138',G,5)];
const lake=[sea,place(tree,49,56,.41),p('M6 61 L78 58 L114 84 L264 190 L271 212 L7 212Z',I,'honey'),place(fish,204,101,.29)];
const stream=[ground,p('M21 32 L92 32 Q247 83 145 102 Q79 127 264 161 L228 206 Q2 143 91 92 Q151 72 21 32Z',B,'pool'),l('M103 58 Q171 78 118 93 M114 143 L162 166',B),place(tree,215,74,.55)];
const bloom=[sea,dots(seq(31,i=>[15+8*i,78+7*Math.sin(i)]),7,G),dots(seq(13,i=>[22+18*i,100+5*Math.cos(i)]),5,G),place(fish,140,157,.43)];
const chain=[place(sprout,47,134,.42),place(hopper,133,111,.35),place(frog,222,68,.39),l('M65 81 L96 65 L84 62 M96 65 L91 80 M153 58 L174 36 L159 38 M174 36 L174 52',V)];
const factory=[box(28,102,226,91,'muted'),box(56,55,28,72),box(154,46,30,81),p('M27 122 L95 93 L95 122 L168 93 L168 122 L253 93 L253 134 L27 134Z',I,'teal'),seq(5,i=>box(44+41*i,146,25,23,'pool')),l('M61 47 Q35 24 70 12 M76 44 Q58 28 82 10 M166 36 Q147 27 170 7',M,6)];
const molecule=[l('M64 102 L213 102 M64 119 L213 119',I,5),circle(61,110,35,'coral'),circle(140,110,40,'muted'),circle(219,110,35,'coral')];
const soil=[box(12,61,256,141,'honey'),p('M12 61 Q108 46 159 61 Q207 72 268 61 L268 111 Q92 84 12 114Z',I,'muted'),seq(8,i=>place(rock,28+31*i,158+10*Math.cos(i),.12)),l('M12 65 L268 65',G,7)];
const mountain=[p('M5 189 L92 32 L129 100 L178 18 L275 189Z',I,'muted'),p('M62 87 L92 32 L125 91 L99 74 L77 99Z M150 65 L178 18 L210 75 L179 61 L166 81Z',B,'paper'),l('M92 108 L64 145 M180 77 L141 149 M177 132 L165 163',M)];
const arrowUp=l('M144 160 L144 41 M127 59 L144 41 L161 59',V,6);
const pond=[sea,place(frog,90,57,.36),place(fish,171,151,.51)];
const drop=[p('M140 16 C120 56 67 112 82 155 C95 228 221 199 199 120 Q179 79 140 16Z',I,'pool'),l('M111 123 Q86 151 132 173',B,5)];
const microbes=seq(4,i=>at([o(54,42,43,26,I,i%2?G:P),l('M27 44 Q50 3 59 41 Q61 61 75 39 M94 43 Q125 3 118 52 M94 52 Q124 34 133 66',V),dots([[40,56],[71,27]],3,I)],11+i%2*128,12+Math.floor(i/2)*99,1));
const A={ground,tree,forest,rock,soil,sea,stream,water,sun,rain,mountain,meadow,lake,microbes,hopper,frog,fish,pond,bloom,chain,crop,grain,factory,molecule,drop,
leaf:leaf(60,191,2.1),air:[rain[0],l('M37 119 L198 119 Q244 119 223 90 M55 146 L235 146 Q265 146 253 169 M24 177 L162 176',B,5)],
desert:[ground,place(sun,225,46,.42),p('M103 170 L103 121 Q44 120 54 65 Q69 52 74 66 L75 91 L105 97 L105 30 Q122 6 137 30 L137 79 L165 73 L167 49 Q186 36 191 50 Q197 105 137 105 L137 170Z',I,G),l('M119 45 L119 157 M64 77 L62 87 M177 60 L177 76',G)],
roots:[soil,place(sprout,123,61,.86),dots([[89,114],[114,125],[145,124],[149,107],[77,132]],6,P,'pink')],
fossil:[soil,p('M29 148 L66 102 L112 123 L123 162 L81 186 L44 174Z',I,I),place(drop,201,134,.48)],
evap:[sea,place(sun,228,43,.4),at([arrowUp],13,2,.77),at([arrowUp],-43,-15,.79)],
pyramid:[p('M25 195 L62 139 L219 139 L257 195Z',I,G),p('M62 139 L104 77 L179 77 L219 139Z',I,B),p('M104 77 L140 19 L179 77Z',I,P),place(frog,140,55,.17),place(hopper,140,110,.29),row(leaf(65,188,1.8),5,166)],
web:[place(fish,69,134,.36),place(hopper,201,140,.4),place(frog,139,43,.36),place(leaf(70,179,1.9),140,188,.27),l('M118 179 L91 157 L94 170 M91 157 L105 156 M161 177 L190 159 L177 159 M190 159 L187 172 M62 101 L107 60 L95 60 M107 60 L105 74 M207 102 L171 60 L170 74 M171 60 L186 60',V)]};
module.exports=A;
const island=(x,y,k)=>place([o(140,159,131,52,I,'honey'),place(tree,129,99,.96)],x,y,k);
const fire=[ground,p('M126 195 C29 174 85 120 65 80 Q106 97 117 114 Q145 56 121 11 Q189 38 188 118 L216 79 C243 147 210 196 126 195Z',R,'coral'),p('M112 171 Q144 124 147 87 Q180 130 181 166 Q150 191 112 171Z',Y,'honey')];
const bird=[p('M54 91 Q12 68 6 49 Q71 41 101 72 Q143 37 172 92 Q203 72 220 93 L267 111 L223 121 Q199 145 153 145 Q99 197 48 160 L103 127 L29 141Z',I,'pool'),circle(205,105,5,I),l('M101 125 L151 98 M51 137 L91 117 M82 160 L138 138')];
const flower=[l('M140 78 L140 205',G,8),leaf(140,176,.57),seq(8,i=>circle(140+45*Math.cos(.785*i),78+45*Math.sin(.785*i),25,P)),circle(140,78,26,'honey'),dots([[130,63],[152,75],[135,89]],4,Y)];
const bee=[o(110,68,62,27,I,'pool'),o(169,52,34,33,I,'pool'),o(132,122,88,49,I,'honey'),l('M70 92 Q100 115 74 151 M99 80 Q128 126 105 163 M141 76 Q166 126 146 166 M181 83 Q199 113 185 154',I,12),circle(211,108,32,'honey'),circle(223,99,7,I),l('M213 77 L237 47 M196 79 L173 51 M117 175 L91 193 M158 173 L178 193')];
const nests=[p('M31 102 Q141 54 249 103 Q230 210 127 195 Q51 184 31 102Z',I,'honey'),seq(3,i=>o(91+50*i,91,23,34,B,'pool')),l('M29 108 Q131 157 252 107 M69 151 L221 127 M102 181 L206 141 M49 127 L167 174',Y,5)];
const crowd=n=>seq(n,i=>{const x=31+(i%6)*43,y=36+Math.floor(i/6)*88;return [circle(x,y,13,i%2?V:B),l('M'+x+' '+(y+14)+' L'+x+' '+(y+52)+' M'+(x-15)+' '+(y+30)+' L'+(x+15)+' '+(y+30)+' M'+(x-14)+' '+(y+72)+' L'+x+' '+(y+52)+' L'+(x+14)+' '+(y+72),I,5)]});
const chart=(d)=>[l('M23 16 L23 195 L268 195'),l(d,B,5)];
const cities=[ground,box(22,44,70,115),box(109,15,71,146,'pool'),box(191,85,70,76,'muted'),seq(6,i=>box(34+Math.floor(i/3)*88,65+i%3*28,41,12,'paper')),box(208,106,34,53,'paper')];
const wave=[p('M6 124 Q89 161 123 75 Q163 9 224 52 Q178 67 206 118 L270 170 L270 204 L6 204Z',B,'pool'),l('M20 158 Q108 178 150 91 M139 159 Q170 99 206 135',B),dots([[236,42],[213,25],[195,53]],6,B,'paper')];
Object.assign(A,{bird,bee,flower,nests,cities,fire,wave,
islands:[sea,island(76,74,.52),island(203,127,.35)],big:[sea,island(141,93,.93)],small:[sea,island(145,97,.23)],
flowers:[ground,row(flower,4,129)],variety:[ground,place(tree,76,91,.76),place(flower,189,118,.46),place(bee,231,54,.32)],
heat:[place(sun,143,69,.65),p('M105 196 Q122 159 165 169 L229 202 L52 202Z',I,'honey')],
bell:chart('M23 191 C93 191 76 29 142 29 C206 29 189 191 268 191'),
cover:[ground,row(sprout,7,133),place(tree,119,110,.49)],
many:row(fish,5),eggs:seq(20,i=>circle(44+i%5*47,41+Math.floor(i/5)*47,20,B)),
few:crowd(3),more:crowd(11),family:crowd(5),
survive:chart('M23 21 C102 22 207 11 228 157 Q239 188 266 191 M23 21 L268 191 M23 21 C36 197 79 172 268 191'),
limit:[chart('M23 189 C166 181 74 56 268 64'),l('M23 64 L266 64',P,3)],
rise:chart('M23 189 Q217 198 268 20'),
ages:seq(7,i=>box(32+i*13,174-i*24,216-26*i,22,i%2?P:B)),
stable:seq(7,i=>box(48+(i>4?i*6:0),174-i*24,184-(i>4?i*12:0),21,i%2?G:B)),
crossing:[cities,l('M40 195 L221 195 M205 181 L221 195 L205 209',V,6)],
rates:[chart('M23 36 C108 26 166 56 164 113 Q199 185 266 181'),l('M23 42 Q58 43 71 117 Q85 187 266 186',P,4)]
});
const world=[circle(140,110,94,'pool'),p('M63 61 L92 27 L153 38 L121 72 L141 86 L102 97 L88 128 L65 94Z M122 122 L184 144 L127 191 L117 154Z M192 53 L228 95 L193 135 L171 116 L182 91 L156 70Z',G,G),l('M106 5 L174 214',I,4)];
const dust=dots(seq(18,i=>[27+i%6*42,110+Math.floor(i/6)*35+10*Math.cos(i)]),6,M,'muted');
const hut=[box(56,102,168,93,'honey'),p('M21 103 L141 23 L263 103Z',I,'coral'),box(127,137,39,58),box(75,124,34,32,'pool'),l('M75 140 L109 140 M92 124 L92 156')];
const log=[p('M46 99 L197 25 Q240 6 261 79 Q267 110 225 126 L77 193Z',I,'honey'),o(54,146,41,53,I,'honey'),o(54,146,30,40,Y,'honey'),o(54,146,16,20,I,'paper'),l('M109 135 L229 82 M111 153 L195 118 M91 97 L182 51')];
const fence=[l('M23 93 L256 93 M23 135 L256 135',I,8),seq(6,i=>box(31+41*i,64,13,124,'honey'))];
const net=[p('M3 35 L277 35 L208 185 L71 185Z',B,'pool'),l(seq(8,i=>'M'+(6+i*38)+' 36 L'+(73+i*19)+' 185').join(' ')+seq(6,i=>' M'+(11+i*11)+' '+(53+i*22)+' L'+(269-i*11)+' '+(53+i*22)).join(' '),B,1.6),place(fish,142,117,.44)];
const terraces=p('M5 46 L57 46 L57 88 L102 88 L102 129 L159 129 L159 85 L213 85 L213 40 L273 40 L273 204 L5 204Z',I,'honey');
const cow=[o(123,105,84,49,I,'paper'),p('M50 70 Q81 44 109 62 L83 111 L44 107Z M137 101 L173 65 L196 99 L171 129Z',I,I),l('M49 98 Q26 118 25 153 M63 135 L64 190 M93 146 L87 190 M158 148 L164 190 M188 133 L194 190',I,8),p('M181 68 L162 31 L199 48 L237 46 L260 23 L256 71Z',I,'honey'),o(220,79,37,43,I,'paper'),o(220,105,32,17,I,'pink'),dots([[210,104],[230,104],[203,73],[235,73]],4,I)];
const sprinkler=[grain,l('M141 158 L141 56 L119 56 L167 56 M141 56 Q68 2 12 98 M141 56 Q217 2 269 98',B,4),dots([[23,99],[31,94],[254,94],[96,54],[211,65]],4,B)];
const pipe=[box(13,25,147,38,'muted'),box(125,56,35,54,'muted'),place(drop,141,158,.4)];
const wind=[l('M16 60 L224 60 Q261 60 246 28 M62 111 L243 111 Q273 111 255 136 M22 164 L181 164 Q214 164 201 191',B,6),place(leaf(65,191,2),39,113,.31)];
Object.assign(A,{hut,net,log,world,fence,pipe,cow,wind,sprinkler,
rift:[box(4,141,271,59,'coral'),p('M6 141 L6 65 L111 65 L132 141Z M149 141 L167 65 L275 65 L275 141Z',I,'muted'),l('M139 173 L139 69 L127 91 M139 69 L152 91 M98 39 L14 39 L29 23 M177 39 L257 39 L238 23',R,5)],
subduct:[p('M9 76 L97 81 L245 177 L221 206 L86 118 L9 114Z',I,'pool'),p('M117 75 L174 70 L203 19 L238 69 L272 67 L272 130 L201 131Z',I,'honey'),l('M202 157 L202 46 M193 27 L208 31',R,6),l('M16 52 L85 52 L67 39 M270 46 L242 46 L252 34',V,5)],
slide:[p('M13 16 L136 16 L136 210 L13 210Z',I,'pool'),box(143,14,121,196,'honey'),l('M75 173 L75 58 L58 77 M75 58 L90 77 M197 57 L197 173 L179 151 M197 173 L215 151',V,7)],
sand:seq(12,i=>circle(42+i%4*64,42+Math.floor(i/4)*66,30,'honey')),clay:seq(7,i=>box(21+i%2*22,27+i*24,210,18,'honey')),
layer:[place(world,140,145,.66),l('M10 145 Q140 -14 270 145 M10 115 Q140 -23 270 115 M10 82 Q140 -34 270 82',B,5)],
cells:[world,l('M47 110 L233 110 M56 68 L225 68 M56 152 L225 152 M67 104 Q94 55 115 101 L104 91 M152 107 Q178 162 201 117 L188 123',V,4)],
basin:[mountain,place(stream,136,165,.53)],
rays:[place(world,196,111,.79),seq(5,i=>l('M8 '+(48+31*i)+' L121 '+(48+31*i)+' L105 '+(38+31*i),Y,5))],
leeward:[mountain,place(rain,61,60,.39),place(sun,238,42,.34),l('M16 140 Q92 113 147 13 L127 22',B,4)],
upwell:[sea,l('M221 191 Q265 87 89 98 L113 112 M89 98 L119 88',V,5),place(wind,109,44,.34),place(fish,125,149,.44)],
pasture:[ground,place(cow,79,124,.59),place(cow,198,87,.54)],
cut:[ground,seq(4,i=>[box(25+63*i,120,37,40,'honey'),o(43+63*i,121,18,7,I,'paper')]),place(log,102,66,.42)],
drip:[grain,l('M14 135 L263 135',I,8),seq(5,i=>place(drop,42+i*49,164,.19))],
bugs:row(hopper,3),mine:[terraces,place(rock,129,103,.27),l('M7 176 L92 176 M182 173 L259 173 M165 145 L242 145',Y,4)],
farm:[grain,place(hut,216,61,.51)],farmfish:[sea,place(net,135,126,.72),l('M44 51 L44 194 M235 51 L235 194',I,5)],
gardens:[ground,place(cities,191,76,.68),place(tree,50,95,.67),place(sprout,130,138,.47)],
road:[cities,p('M100 155 L179 155 L261 215 L11 215Z',I,'muted'),l('M140 160 L140 177 M140 193 L140 214',I,5)],
tiles:[p('M7 117 L265 117 L265 202 L7 202Z',I,'honey'),seq(5,i=>box(9+54*i,80,43,30,'muted')),seq(4,i=>place(drop,58+54*i,142,.21))],
terrace:[terraces,place(sprout,38,25,.24),place(sprout,83,64,.25),place(sprout,135,105,.24),place(sprout,188,61,.25)]
});
const panel=[p('M54 42 L269 42 L216 161 L5 161Z',I,'pool'),l('M103 42 L50 161 M159 42 L106 161 M214 42 L161 161 M41 77 L253 77 M24 119 L236 119',B),l('M101 163 L101 191 L179 191 L179 163 M80 195 L197 195',I,6)];
const tower=[p('M60 191 Q110 92 83 48 L195 48 Q172 115 220 191Z',I,'muted'),o(139,48,57,10,I,'paper'),l('M72 171 L209 171 M68 179 L214 179 M99 37 Q62 14 114 8 M146 31 Q188 25 153 2',M,4)];
const rotor=[circle(140,109,89,'pool'),seq(9,i=>{const a=i*6.283/9;return p('M140 109 L'+(140+72*Math.cos(a))+' '+(109+72*Math.sin(a))+' L'+(140+64*Math.cos(a+.44))+' '+(109+64*Math.sin(a+.44))+'Z',I,V)}),circle(140,109,19,'paper')];
const dam=[sea,p('M62 31 L99 31 L131 205 L35 205Z',I,'muted'),l('M55 84 L83 84 L133 163 L219 163',B,11),place(rotor,157,162,.41)];
const battery=[box(41,50,198,139,'muted'),box(71,36,31,16),box(178,36,31,16),l('M63 84 L114 84 M89 60 L89 108 M168 84 L218 84',V,6),p('M142 96 L110 141 L144 141 L132 177 L176 124 L145 124 L161 96Z',I,'honey')];
const turbine=[p('M121 206 L138 86 L147 86 L162 206Z',I,'muted'),p('M138 89 L109 17 L116 9 L153 78 L229 49 L245 62 L152 96 L73 157 L54 153Z',I,'pool'),circle(144,89,14,V),l('M19 206 L261 206')];
const car=[p('M34 94 L82 83 L117 36 L194 36 L235 87 L266 97 L266 159 L14 159 L14 118Z',I,'teal'),p('M102 82 L126 48 L184 48 L213 82Z',I,'paper'),l('M156 48 L156 159 M122 103 L143 103'),[71,218].map(x=>[circle(x,157,34,I),circle(x,157,18,'paper')])];
const steam=[place(tower,199,113,.76),place(factory,73,142,.61)];
const smoke=[cities,place(dust,141,6,.91),l('M18 90 Q121 55 266 90',M,5)];
const chem=[circle(101,113,49,B),circle(179,113,49,B)];
const three=[circle(83,138,43,'pool'),circle(140,84,43,'pool'),circle(197,138,43,'pool')];
const lamp=[p('M111 151 Q103 126 83 96 C55 18 206 -16 207 77 Q202 118 170 151Z',I,'honey'),box(110,149,60,40,'muted'),l('M109 161 L170 161 M109 177 L170 177 M124 149 L113 78 L142 102 L168 78 L155 149',I)];
const h2=[circle(116,110,23,'paper'),circle(163,110,23,'paper')];
const mask=p('M76 71 L149 45 L211 70 L196 154 L138 182 L83 148Z',I,'pool');
const lungs=[p('M130 80 Q66 12 31 147 Q17 204 116 169Z M149 78 Q199 15 250 148 Q254 194 165 169Z',I,'coral'),l('M140 19 L140 83 L89 116 M140 83 L194 119 M91 115 L65 103 M91 115 L79 149 M194 119 L186 155 M194 119 L219 113',I,7)];
Object.assign(A,{panel,tower,rotor,dam,battery,turbine,car,steam,smoke,chem,three,lamp,h2,lungs,
grid:[l('M54 194 L130 18 L154 18 L226 194 L54 194 M78 145 L181 104 L104 76 L169 62 M199 145 L103 104 L170 76 L118 62 M26 66 L255 66 M55 34 L228 34 M8 105 L272 105',I,5),seq(6,i=>circle(26+i%2*228,66+Math.floor(i/2)*18,6,B))],
nuclear:[circle(60,107,11,P),l('M76 105 L97 105 L87 95 M97 105 L87 115'),seq(4,i=>circle(126+i%2*29,92+Math.floor(i/2)*29,18,i%2?B:P)),l('M173 96 L206 52 M172 115 L204 159'),circle(223,43,20,B),circle(223,169,20,P)],
refine:[box(109,11,55,182),seq(6,i=>l('M109 '+(24+i*30)+' L164 '+(24+i*30)+' L208 '+(24+i*30),I)),place(drop,55,116,.48),place(car,226,161,.39)],
earthheat:[soil,l('M91 18 L91 158 L166 158',B,9),l('M166 158 L192 158 L192 21 L183 31 M192 21 L205 31',R,9),l('M56 186 L223 186',R,7)],
smog:[smoke,place(sun,222,38,.3)],cap:[smoke,l('M12 21 L261 21 M12 39 L261 39',R,6)],
dust:[dust,place(car,149,62,.51)],
filter:[box(116,17,55,188,'muted'),seq(7,i=>l('M120 '+(34+i*21)+' L167 '+(34+i*21),I)),place(dust,55,98,.4),l('M181 110 L267 110 L249 95 M267 110 L249 125',B,5)],
noise:[place(car,73,126,.53),seq(4,i=>l('M'+(152+i*21)+' '+(81-i*19)+' Q'+(183+i*30)+' 108 '+(152+i*21)+' '+(149+i*16),V,4))],
wall:[place(car,66,144,.48),box(134,22,14,173),place(hut,214,144,.45),l('M9 190 L268 190')]
});
const bin=[p('M57 62 L76 198 L204 198 L223 62Z',I,'teal'),box(43,44,195,20,'muted'),box(108,25,65,19,'paper'),l('M103 91 L111 170 M140 91 L140 170 M178 91 L171 170',V,5)];
const bottle=p('M113 14 L167 14 L167 59 Q204 68 204 94 L204 194 Q140 207 76 194 L76 94 Q76 68 113 59Z',I,'pool');
const tank=[box(15,71,250,107,'pool'),o(140,178,125,31,I,'pool'),o(140,70,125,33,I,'paper'),l('M140 23 L140 148 M59 141 L220 141 M61 135 L61 154 M219 135 L219 154',V,5),dots([[53,66],[68,71],[110,44],[166,80],[215,65]],5,B)];
const shell=[p('M32 116 Q17 57 71 51 Q91 6 138 30 Q182 8 206 51 Q277 55 250 117 L178 181 L192 196 L84 196 L97 181Z',I,'pink'),l('M45 109 L119 179 M74 53 L129 178 M139 30 L139 179 M206 51 L150 178 M248 111 L161 180',P,4)];
const reef=[sea,l('M44 193 L76 168 L75 126 M76 168 L114 163 L136 121 M103 169 L112 196 M149 193 L191 150 L174 123 M194 154 L227 144 L243 108',P,15),place(fish,129,88,.37)];
Object.assign(A,{bin,bottle:[bottle,box(110,14,60,19),box(80,104,119,43,'paper')],tank,shell,reef,
trash:[bin,place(bottle,63,76,.43),place(receipt(),196,150,.49)],
landfill:[terraces,p('M46 62 L116 52 L198 63 L155 118 L114 119Z',I,'muted'),l('M62 80 L110 136 L164 136 L210 77 M124 136 L124 173 L251 173',V,6),dots([[97,85],[125,95],[152,96],[157,73]],8,Y)],
wetland:[sea,place(tree,96,67,.59),l('M96 92 L56 148 L42 176 M96 92 L135 132 L139 166 M84 111 L99 171 M116 118 L164 158',I,6),place(fish,211,155,.33)],
heatpipe:[sea,place(pipe,108,29,.67),l('M97 96 Q171 77 225 122 Q168 148 93 96Z',R,4),place(fish,105,159,.4)],
tissue:[o(140,104,121,84,I,'pink'),o(104,98,34,38,I,'muted'),dots([[66,77],[128,154],[228,104],[181,62],[173,127],[109,40]],10,P)],
receptor:[p('M14 117 L93 117 L93 167 L164 167 L164 117 L262 117 L262 202 L14 202Z',I,'pool'),box(101,45,56,52,'pink'),l('M129 99 L129 146 M119 134 L129 146 L139 134',V,4)],
dose:[chart('M23 187 Q113 191 130 110 Q152 22 256 24'),l('M23 110 L130 110 L130 195',P),circle(130,110,6,P)],
exposure:[place(dust,140,68,.77),place(lungs,143,149,.63)],
coral:[sea,l('M45 194 L80 164 L72 113 M78 161 L119 135 M152 195 L170 140 L159 101 M170 140 L215 134 L223 105',I,19),l('M45 194 L80 164 L72 113 M78 161 L119 135 M152 195 L170 140 L159 101 M170 140 L215 134 L223 105','muted',13)],
ice:[sea,p('M11 72 L64 57 L75 24 L136 15 L169 50 L224 55 L261 76 L184 112 L97 114Z',I,'paper'),l('M65 57 L113 74 L98 101 M174 55 L136 70 L174 95',B)],
sunlight:[place(world,149,151,.58),l('M26 5 L103 111 L85 107 M103 111 L103 92 M131 93 L233 9 M217 9 L233 9 L232 25',Y,6)],
infrared:[place(world,142,149,.55),l('M113 98 Q30 37 159 24 M150 17 L159 24 L146 35 M189 42 Q241 66 180 107 L198 105 M180 107 L183 90',R,5),place(molecule,160,39,.33)],
damaged:[shell,l('M96 37 L112 77 L101 103 L132 142 M163 173 L201 123 L185 105 L217 89',I,5)],
patch:[ground,place(tree,48,98,.6),place(tree,231,105,.65),p('M127 19 L144 19 L196 205 L95 205Z',I,'muted'),l('M135 21 L143 197',I)],
link:[ground,place(tree,48,98,.6),place(tree,231,105,.65),place(sprout,108,138,.34),place(sprout,148,141,.39),place(sprout,181,137,.3),place(bird,140,68,.43)]
});
function receipt(){return [box(74,29,131,151,'paper'),l('M86 50 L191 50 M86 70 L191 70 M86 90 L191 90',M)]}
