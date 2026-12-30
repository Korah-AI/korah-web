// Local historical sketches. Coordinates are centered on each panel.
// These are symbolic teaching illustrations, never facsimiles of historical documents.
const {p,o,seq,I,M,B,P,V,G,Y}=require('./physics-one.cjs');
const line=(d,c=I,w=3)=>p(d,c,null,w),fill=(d,f='paper',c=I)=>p(d,c,f,3);
const dot=(x,y,r,f='paper')=>o(x,y,r,r,I,f), oval=(x,y,w,h,f='paper')=>o(x,y,w,h,I,f);
const repeat=(n,fn)=>seq(n,fn);
const row=(x,y,n,w=100,h=12)=>line(repeat(n,i=>'M'+x+' '+(y+i*h)+'h'+(w-((i*19)%27))).join(' '),M,2);
const sheet=fill('M-73 -86H52L74 -64V86H-73Z M52 -86V-64H74');
const seal=[dot(35,48,21,'pink'),dot(35,48,13,'paper'),line('M26 47l7 7 12 -15',P,4)];
const pen=[fill('M-47 76Q-11 -16 85 -71Q81 -28 41 3L19 8L26 14Q-7 36 -47 76Z','teal'),line('M-69 93Q0 9 70 -56',V)];
const ground=line('M-125 80H126 M-108 90H39',M);
const building=[ground,fill('M-111 66H111V80H-111Z M-95 55H95V66H-95Z'),repeat(6,i=>fill('M'+(-85+i*31)+' -18h15v73h-15Z M'+(-88+i*31)+' -27h21v9h-21Z','blue')),fill('M-106 -27V-37L0 -79L106 -37V-27Z','teal'),line('M-69 -40L0 -67L69 -40Z',V)];
const human=(x,y,size=1,c='teal')=>[dot(x,y-38*size,14*size,c),fill('M'+(x-23*size)+' '+(y+24*size)+'q0 '+(-47*size)+' '+(23*size)+' '+(-47*size)+'t'+23*size+' '+47*size+'Z',c),line('M'+(x-9*size)+' '+(y+24*size)+'v'+29*size+'m'+18*size+' 0v-'+29*size,I,5)];
const group=[human(-62,20,.92,'pink'),human(59,22,.9,'green'),human(0,15,1.2),ground];
const tree=(x,y,s=1)=>[line('M'+x+' '+y+'v-'+67*s,I,7),dot(x-18*s,y-63*s,24*s,'green'),dot(x+18*s,y-63*s,24*s,'green'),dot(x,y-90*s,26*s,'green'),line('M'+x+' '+(y-18*s)+'l-'+17*s+' -'+38*s+'m'+17*s+' '+38*s+'l'+14*s+' -'+33*s)];
const cottage=(x,y,w=1)=>[fill('M'+x+' '+y+'h'+91*w+'v-'+60*w+'h-'+91*w+'Z','blue'),fill('M'+(x-9*w)+' '+(y-60*w)+'l'+54*w+' -'+41*w+'l'+55*w+' '+41*w+'Z','pink'),fill('M'+(x+12*w)+' '+y+'v-'+37*w+'h'+23*w+'v'+37*w+'Z'),fill('M'+(x+49*w)+' '+(y-41*w)+'h'+27*w+'v'+24*w+'h-'+27*w+'Z'),line('M'+(x+63*w)+' '+(y-40*w)+'v'+23*w)];
const stem=(x,y,s=1)=>[line('M'+x+' '+y+'v-'+80*s,G,4),repeat(3,i=>[oval(x-8*s,y-(30+i*17)*s,7*s,9*s,'green'),oval(x+8*s,y-(34+i*17)*s,7*s,9*s,'green')]),oval(x,y-80*s,7*s,12*s,'amber')];
const wagon=[fill('M-107 3H65L47 48H-91Z','amber'),fill('M-100 2Q-116 -76 -62 -76H15Q64 -76 56 2Z'),line('M-62 -76Q-23 -69 -33 2 M-5 -76Q29 -55 24 2 M65 20L121 5'),repeat(2,i=>[dot(-62+i*95,50,29),dot(-62+i*95,50,6,'pink'),line('M'+(-91+i*95)+' 50h58m-29 -29v58')]),ground];
const ship=[fill('M-119 17H119L83 58H-79Z','teal'),line('M-21 15V-94 M48 14V-76 M-107 34H103'),fill('M-27 -83L-100 7H-27Z M-14 -74Q40 -57 32 7H-14Z M54 -64L103 5H54Z'),line('M-126 68q21 14 42 0t42 0t42 0t42 0t42 0t42 0 M-114 86h78m31 0h60',B)];
const coin=(x,y,r)=>[dot(x,y,r,'amber'),dot(x,y,r-7),line(repeat(12,i=>{let a=i*Math.PI/6;return 'M'+(x+(r-11)*Math.cos(a))+' '+(y+(r-11)*Math.sin(a))+'l'+(-4*Math.cos(a))+' '+(-4*Math.sin(a))}).join(' '),V,2),dot(x,y-r*.16,r*.25,'teal'),oval(x,y+r*.28,r*.38,r*.14,'teal')];
const crowd=[human(-93,34,.8),human(-33,26,.9,'pink'),human(34,26,.9,'green'),human(107,32,.8),ground];
const sign=(x,y)=>[line('M'+x+' '+y+'v96',I,4),fill('M'+(x-45)+' '+(y-33)+'h90v54h-90Z','teal'),row(x-30,y-15,2,58)];
const wheel=(x,y,r)=>[dot(x,y,r,'teal'),dot(x,y,r-8),line(repeat(6,i=>'M'+x+' '+y+'l'+(r-8)*Math.cos(i*Math.PI/3)+' '+(r-8)*Math.sin(i*Math.PI/3)).join(' ')),dot(x,y,5)];
const paper=[sheet,row(-56,-63,4,95),row(-56,-6,5,102),line('M-53 63Q-18 36 -26 62T28 52',V)];
const artbook={
 manuscript:[paper,pen],treaty:[paper,seal],port:[ship,fill('M-122 30h50v48h-50Z M58 44h55v40H58Z','amber'),line('M-122 30l50 48M58 44l55 40')],
 census:[sheet,line('M-50 -57H32 M-55 -34H55V67H-55Z M-13 -34V67 M26 -34V67'),repeat(4,i=>line('M-55 '+(-14+i*21)+'h110 M-46 '+(-25+i*21)+'h20 M-3 '+(-23+i*21)+'l6 4 10 -9',B,2))],
 farm:[ground,cottage(-106,9,.9),tree(69,12,.89),repeat(5,i=>stem(-104+i*53,77,.58)),line('M-119 15H110',G)],
 migration:wagon,portrait:[oval(0,0,75,92,'teal'),oval(0,-20,32,40),fill('M-35 -19Q-46 -72 -1 -72Q40 -72 34 -20L12 -48Q-11 -23 -35 -19Z','pink'),line('M-14 -17h5M10 -17h5M0 -12l-5 6h8M-9 8h16'),fill('M-56 57Q-43 21 -16 23L0 44L14 23Q51 26 56 57Q0 111 -56 57Z','blue'),line('M0 44V83')],
 court:building,congress:[fill('M-69 -22Q-75 -76 -18 -80V-91H18V-80Q75 -76 69 -22Z','blue'),line('M-37 -39Q-37 -75 -6 -81M37 -39Q37 -75 6 -81'),building],
 mill:[ground,fill('M-112 74V-10L-51 -53V-10L12 -53V-10L70 -53V74Z','blue'),fill('M70 73V-86H98V73Z','pink'),repeat(4,i=>fill('M'+(-96+i*42)+' 4h24v31h-24Z')),wheel(63,46,35)],
 train:[ground,fill('M-115 36V-70H-24V-18H110V36Z','teal'),fill('M-100 -55H-46V-14H-100Z M59 -18L49 -73H96L86 -18Z'),line('M-123 -73H-16 M-17 -6H103'),wheel(-71,49,32),wheel(6,53,26),wheel(75,53,26),line('M-71 49L75 53',P,6)],
 ballot:[fill('M-98 -10H98V84H-98Z M-98 -10L-67 -37H66L98 -10Z','teal'),fill('M-31 -21L-57 -81L15 -94L38 -21Z'),line('M-57 -20H54 M-26 -58l13 12 18 -30',V,5),line('M-67 12H64M-67 26H26',M)],
 homes:[ground,cottage(-119,79,1.1),cottage(4,79,1.2),tree(-1,75,.67)],ship,
 press:[ground,fill('M-99 72V-77H96V72H74V-51H-75V72Z','amber'),fill('M-64 36H66V56H-64Z M-54 0H52V20H-54Z'),line('M0 -86V0 M-45 -26H48',V,6),row(-48,27,1,75)],
 fort:[ground,fill('M-115 70V-58H-94V-40H-73V-58H-52V-3H52V-58H73V-40H94V-58H115V70Z','blue'),fill('M-25 70V33Q0 -7 25 33V70Z'),line('M0 -3V-93L47 -73L0 -56 M-96 -10h25 M68 -10h25')],
 army:[group,line('M-112 71V-94l49 15 -49 15',P,5),line('M-79 -15h34 M-23 -31h46 M40 -16h40',V,6)],
 trade:[coin(-65,10,49),fill('M19 -24H109V63H19Z','amber'),line('M19 -24l90 87 M19 63l90 -87 M-86 -54H79l-14 -14 M79 -54l-14 14 M98 79H-76l12 -12M-76 79l12 12',V)],
 town:[ground,cottage(-115,49,.75),cottage(51,49,.75),fill('M-37 49V-47H42V49Z M-24 -47V-78H27V-47Z','teal'),dot(0,-22,16),line('M0 -33V-22H9 M-114 57H116')],
 chapel:[ground,cottage(-87,80,1.52),fill('M-35 -55L-17 -96L2 -55V-17H-35Z','teal'),dot(-16,-40,9)],
 map:[fill('M-120 -72L-41 -51L42 -85L120 -59V82L42 59L-41 91L-120 66Z'),line('M-41 -51V91M42 -85V59',M),line('M-98 -60Q-110 13 -47 19T72 74',B,5),line('M-105 36L-80 5L-60 30L-37 -5L-20 22 M20 -24L53 -50L76 -23',G),dot(79,3,15,'pink')],
 newspaper:[fill('M-105 -85H104V85H-105Z'),line('M-86 -55H84 M-86 -69H67',V,5),row(-88,-37,10,72),fill('M4 -38H84V15H4Z','blue'),row(4,29,4,77)],
 coin:coin(0,0,90),strike:[crowd,sign(-57,-52),sign(62,-57)],family:[group,human(32,53,.52,'pink')],shackles:[dot(-68,0,48),dot(-68,0,30,'teal'),dot(68,0,48),dot(68,0,30,'teal'),oval(0,0,32,11),line('M-106 -19h25 M82 -19h25',V,5)],
 protest:[group,sign(104-26,-54)],tree:[tree(0,83,1.48),ground],crops:[repeat(5,i=>stem(-95+48*i,76,1.4-i%2*.36)),ground],
 globe:[dot(0,0,91,'blue'),oval(0,0,45,91,null),oval(0,0,91,34,null),line('M-91 0H91 M0 -91V91 M-66 -60H66 M-66 60H66',V)]
};
function art(name,x,y,k=1){
 if(!artbook[name])throw Error('Unknown historical drawing '+name);
 return artbook[name].flat(Infinity).map(el=>({...el,d:el.d.replace(/-?\d*\.?\d+e-\d+/g,"0").replace(/([A-Za-z])([^A-Za-z]*)/g,(_,cmd,args)=>{
 let i=0;return cmd+args.replace(/-?\d*\.?\d+/g,s=>{const shift=cmd===cmd.toLowerCase()?0:cmd==='V'?y:cmd==='H'?x:i++%2?y:x;return Math.round((+s*k+shift)*10)/10+' '})
 })}));
}
module.exports={art,artbook};


Object.assign(artbook,{
 rails:[line('M-124 83L-18 -76M124 83L18 -76',I,5),repeat(9,i=>line('M'+(-29-i*12)+' '+(-70+i*18)+'h'+(58+i*24),V,5)),line('M-101 -56V-2M-122 -44H-80 M101 -56V-2 M80 -44H122 M-122 -44Q0 -1 122 -44')],
 telegraph:[fill('M-111 45H118V81H-111Z','amber'),line('M-75 45V-28H-52V45 M-89 3L63 -35',I,6),dot(67,-37,17,'pink'),fill('M42 45V25H77V45Z'),line('M-104 -76h31m14 0h7m16 0h38m24 0h7m14 0h30m13 0h8',B,6)],
 radio:[fill('M-113 -50Q-113 -65 -92 -65H91Q113 -65 113 -50V69H-113Z','amber'),dot(-46,-3,49,'teal'),repeat(7,i=>line('M-79 '+(-35+11*i)+'h65',I,4)),fill('M20 -39H90V-4H20Z'),line('M62 -31V-9 M-94 69v11M94 69v11',I,5),dot(39,34,13),dot(75,34,13)],
 auto:[ground,fill('M-122 48V-10H-72L-38 -63H53L82 -6H121V48Z','teal'),fill('M-57 -10L-30 -52H-3V-10Z M9 -52H47L68 -9H9Z','blue'),wheel(-74,53,25),wheel(75,53,25),line('M4 3v42M14 4h20 M88 7v22M97 7v22M106 7v22')],
 bank:[building,coin(85,40,48)],
 tower:[ground,fill('M-57 77V-27H-37V-61H-17V-82H17V-61H37V-27H57V77Z','teal'),line('M0 -82V-98',I,5),repeat(6,i=>line('M-28 '+(-17+i*16)+'h14m9 0h14m9 0h12',I,5))],
 battleship:[fill('M-122 17H124L84 57H-88Z','blue'),fill('M-84 16V-13H-26V-51H26V-13H85V16Z','teal'),line('M-63 -2L-128 -29 M67 -2L121 -27 M0 -51V-90 M-21 -75H21',I,6),line('M-126 69q21 12 42 0t42 0t42 0t42 0t42 0t42 0',B)],
 plane:[fill('M-12 -42Q0 -100 12 -42L17 -18L120 21V41L17 19L12 66L48 79V90H-48V79L-12 66L-17 19L-120 41V21L-17 -18Z','blue'),line('M-31 -49H31 M-12 1H12 M0 1V29',V,5)],
 wire:[repeat(3,i=>fill('M'+(-105+99*i)+' -75h12V77h-12Z','amber')),repeat(4,i=>line('M-126 '+(-53+i*36)+'h252 M-57 '+(-61+i*36)+'l13 15m-13 0l13 -15M48 '+(-61+i*36)+'l13 15m-13 0l13 -15',M,3))],
 barrel:[oval(0,64,56,21,'amber'),fill('M-56 64Q-80 0 -56 -64H56Q80 0 56 64Q0 90 -56 64Z','amber'),oval(0,-64,56,20),line('M-63 -35Q0 -12 63 -35 M-63 32Q0 55 63 32',M,8)],
 bread:[crowd,fill('M-125 26H125V86H-125Z','amber'),repeat(4,i=>oval(-90+i*60,17,27,14,'amber'))],
 dam:[fill('M-120 52L-68 -65H68L120 52Z','blue'),fill('M-49 -65H49L91 60H-91Z','teal'),line('M-69 -65H69M-111 50H111',I,7),repeat(5,i=>line('M'+(-42+i*21)+' -57v99',B,9)),line('M-120 75q19 -12 40 0t40 0t40 0t40 0t40 0t40 0',B)]
});

// Original regional schematics. Reference notes in HISTORY-EARLY-REVIEW.md.
const temple=[fill('M-115 72L-100 37H-85L-75 8H-63L-56 -21H56L63 8H75L85 37H100L115 72Z','amber'),line('M-104 37H94M-72 8H72 M-58 -21H58',I,3),repeat(2,i=>[fill('M'+(-50+i*55)+' -21 v-42 h46 v42Z','teal'),fill('M'+(-42+i*55)+' -21v-26h24v26Z'),fill('M'+(-54+i*55)+' -63l6 -16h41l7 16Z','pink'),fill('M'+(-39+i*44)+' -20h33v92h-33Z'),repeat(8,j=>line('M'+(-39+i*44)+' '+(-10+j*10)+'h33',M,2))])];
Object.assign(artbook,{
 mound:[ground,fill('M-122 75L-98 30L-75 28L-48 -9L54 -9L68 14L88 14L102 42L118 75Z','green'),line('M-96 32H77 M-47 -6H52 M77 14L89 46H103',G),fill('M-22 -7L-12 75H25L14 -7Z','amber'),repeat(7,i=>line('M'+(-19+i*1.35)+' '+(i*11)+'h34',I,1.8)),fill('M-40 -10V-45H38V-10Z','amber'),fill('M-48 -42L-28 -69H26L46 -42Z','amber'),line('M-24 -64L-34 -46 M-10 -64L-17 -46 M8 -64L14 -46 M23 -64L32 -46 M-10 -11V-32H6V-11')],
 shells:[oval(-60,23,53,52,'pink'),line('M-95 13C-80 -27 -37 -25 -26 7S-39 52 -57 52S-82 34 -70 20S-41 16 -52 30',V),line('M-108 -52Q10 -128 102 -9 M77 -14L102 -9L94 -38 M102 60Q27 98 -14 70 M7 69L-14 70L-3 89',B,4),fill('M17 42L34 -17L58 -5L81 50Z','teal'),line('M34 -16L45 36L81 50M45 36L17 42')],
 canals:[line('M-111 -59L-56 -88L-15 -60L36 -87L109 -59',I),fill('M-126 -48Q-51 -19 126 -45V-18Q29 4 -126 -21Z','blue'),repeat(4,i=>line('M'+(-95+i*61)+' -22v89',B,6)),repeat(3,i=>[stem(-77+i*61,66,.68),stem(-52+i*61,74,.76)]),ground],
 desert:[ground,fill('M-108 77V-21H-37V-70H49V-28H102V78Z','amber'),line('M-107 -15H49 M-37 -22V77 M48 -26V77 M-92 77V35H-70V77 M-7 77V29H16V77 M63 77V37H84V77 M-20 -49H-7V-35H-20Z M18 -46H31V-32H18Z'),line('M33 78L-3 -31M50 78L14 -31',V,4),repeat(6,i=>line('M'+(30-5.3*i)+' '+(69-i*16)+'h17',V)),repeat(6,i=>dot(-97+i*25,0,4))],
 salmon:[fill('M-115 -21L-69 1Q11 -87 108 -3Q87 41 -1 42Q-43 39 -69 15L-115 44L-97 7Z','pink'),fill('M-40 -20L-21 -57L27 -37Z M-10 14L-26 55L19 23Z','teal'),dot(72,-6,5),line('M51 -29Q25 0 54 35 M107 -3L85 6 M-118 72q26 -14 52 0t52 0t52 0t52 0',B),repeat(6,i=>dot(-45+i*13,0,2))],
 riverhouse:[fill('M-109 67V-31L-45 -69L108 -46V66Z','amber'),fill('M-122 -27L-46 -83L115 -51L103 -23L-47 -54Z','teal'),line('M-46 -52V66M-98 66V17H-71V66 M-41 -23H105 M-41 0H105 M-41 21H105 M-41 45H105',I),line('M-117 82q24 -11 48 0t48 0t48 0t48 0t48 0',B)],
 pyramid:[temple,ground],lakecity:[temple,line('M-119 80q24 -11 48 0t48 0t48 0t48 0t48 0 M-94 91H86',B),line('M-118 31L-99 14L-82 31M93 25L109 6L125 25',M)],
 shield:[group,dot(-43,30,29,'teal'),dot(47,30,29,'amber'),dot(-43,30,12),dot(47,30,12),line('M-97 77L-87 -70L-96 -54M-87 -70L-79 -51M92 79L86 -69L77 -52M86 -69L96 -48',I,3)],
 council:[group,fill('M-119 48 Q0 10 119 48 V65 Q0 31 -119 65Z','amber'),line('M-87 58V80M87 58V80'),line('M-31 40L-14 19L32 26L16 47Z',B)],
 longhouse:[ground,fill('M-117 67V-19Q-116 -73 -74 -73H75Q113 -69 113 -19V67Z','amber'),line('M-48 66V-27Q-51 -73 -80 -73 M-110 0H113 M-111 25H113 M-92 67V19H-73V67',I),repeat(5,i=>line('M'+(-23+29*i)+' 67v-90q0 -50 -32 -50',V,2))],
 refuge:[tree(-76,80,.92),tree(79,78,.78),line('M-29 71Q45 37 6 6Q-17 -16 20 -36',V,5),line('M-8 -32L20 -36L7 -15',V,5),ground]
});
// Early Republic and Civil War material culture. Symbolic details only.
Object.assign(artbook,{
 canal:[fill('M-120 -30L-62 -77H68L120 -30L120 82H-120Z','blue'),fill('M-122 -28L-60 -79L-87 81H-124ZM121 -28L62 -79L87 81H122Z','amber'),fill('M-73 -8L-32 37H43L73 -8Z','teal'),fill('M-43 -9V-32H44V-9Z'),line('M-30 -27V-12M-7 -27V-12M17 -27V-12M-50 52H57M-29 65H13',B),line('M-80 9L-45 -24M-103 7V35',I,4)],
 gin:[ground,fill('M-104 -20L-75 -84H15L52 -20Z','amber'),fill('M-100 -19H65V52H-100Z','teal'),line('M-86 53V82 M49 53V82 M-86 -6H-37V38H-86Z',I,5),repeat(5,i=>line('M'+(-80+9*i)+' -6v44',M)),wheel(56,1,53),line('M53 -2L105 26H121',I,6),repeat(5,i=>dot(-66+i*18,-63-(i%2)*12,14))],
 cotton:[ground,repeat(3,i=>{const x=-86+i*86;return [line('M'+x+' 76v-108m0 76l-27 -22m27 1l27 -21',G,5),oval(x-21,23,14,7,'green'),oval(x+22,2,13,7,'green'),dot(x-16,-31,18),dot(x+16,-31,18),dot(x,-54,22),line('M'+(x-29)+' -23l29 18 29 -18',G,4)]})],
 spinning:[ground,wheel(-53,-1,72),line('M-54 -1L-98 75M-54 -1L-4 76M-54 -1L66 -7 M-53 -72L61 -29M-53 71L61 16M-112 75H115M70 -63V76',I,4),fill('M52 -39H90V19H52Z','amber'),repeat(5,i=>line('M51 '+(-32+i*10)+'h39',V))],
 barrel:[ground,repeat(3,i=>{const x=[-61,56,0][i],y=i===2?-21:70;return [fill('M'+(x-47)+' '+y+'q-13 -41 0 -82h94q13 41 0 82Z','amber'),oval(x,y-82,47,11,'amber'),line('M'+(x-52)+' '+(y-20)+'h104m0 -41h-104',I,5),line('M'+(x-13)+' '+y+'v-71m27 0v71',I,2)]})],
 school:[ground,fill('M-96 78V-17H98V78Z M-112 -17L0 -74L112 -17Z','amber'),fill('M-15 -62V-85H15V-62Z M-28 -85L0 -99L28 -85Z'),fill('M-23 78V10H23V78Z'),repeat(2,i=>[fill('M'+(-83+131*i)+' 6h36v38h-36Z','blue'),line('M'+(-65+131*i)+' 6v38m-18 -19h36')]),dot(0,-39,9)],
 tent:[ground,tree(-98,67,.91),fill('M-70 70L-13 -75H35L116 70Z','teal'),fill('M-13 -75L39 70H-70Z'),line('M-17 -22V69 M-17 -18L18 70 M-18 -17L-51 70 M-12 -72L-91 71 M34 -75L124 71',I),human(66,42,.69)],
 broadside:[fill('M-77 -96H77V96H-77Z'),line('M-61 -77H61M-61 -60H61M-61 75H61',V,5),oval(0,-22,36,28,'teal'),line('M-26 -15L-18 -36L17 -29L26 -7Z',I),row(-58,19,4,107,13)],
 bay:[ship,line('M-103 -63L-103 -92L-39 -92L-54 -77L-39 -63Z',P,3),line('M-102 -83H-59M-102 -74H-59',P,2)],
 artillery:[ground,fill('M-80 -4L99 -56L110 -21L-64 34Z','teal'),line('M94 -60L109 -16 M-75 8L-122 76 M-73 25L-121 76',I,6),wheel(-20,29,48),dot(85,66,11),dot(61,66,11),dot(73,47,11)],
 fieldpost:[ground,fill('M-118 65H115V78H-118Z','amber'),repeat(10,i=>fill('M'+(-116+23*i)+' 66v-94l10 -15 10 15v94Z','amber')),line('M-108 -3H106 M-108 31H106 M0 -28V-95L66 -76L0 -56',V,4)],
 bridge:[ground,line('M-128 44H127 M-114 43L-68 -38L-13 43 L45 -38L111 43 M-67 -38H48',I,5),line('M-126 62Q-94 51 -62 62T2 62T66 62T130 62',B),line('M-109 50V79 M107 49V80M0 42V79',I,7)],
 march:[crowd,line('M-102 -5V-67L-69 -53L-102 -42',V,3),line('M-37 -70H95M70 -87L97 -70L70 -55',B,4)],
 seat:[ground,fill('M-58 32V-77Q0 -103 58 -77V32Z M-78 33V5H78V33Z','teal'),line('M-61 32L-68 76M61 32L68 76M-39 -40H39M-39 -24H39',I,5),fill('M-24 -48V-76H24V-48Z','amber')],
 plots:[fill('M-125 -51L-11 -77L124 -26L93 83L-101 66Z','green'),line('M-57 -67L-48 68M4 -70L9 77M64 -46L55 80M-114 7L111 34',I),cottage(17,18,.44),line('M-86 -26l20 25m-22 -12l11 10M-37 40l23 -21 M24 66l22 -18',G,3)]
});
