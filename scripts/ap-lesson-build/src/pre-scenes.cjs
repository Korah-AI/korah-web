// Additional visual hooks. Each phase is timed to its own spoken evidence.
const {p,t,o,B,I,M,G,P,Y,V,a,card,at,seq}=require('./pre-pilot.cjs');
const line=(d,c=I,w=3)=>p(d,c,null,w),dot=(x,y,r=6,c=V,f=c)=>o(x,y,r,r,c,f);
const axis=()=>[line('M-135 0H135 M0 -110V110',M,2),line('M127 -6 L135 0 L127 6 M-6 -102 L0 -110 L6 -102')];
const pt=(r,u)=>[Math.round(r*Math.cos(u)),Math.round(-r*Math.sin(u))];
const ticks=(r,n)=>line(seq(n,i=>'M'+pt(r-9,2*Math.PI*i/n)+'L'+pt(r,2*Math.PI*i/n)).join(' '),M,2);
const dial=(r=98,n=12)=>[dot(0,0,r,I,'paper'),ticks(r,n),dot(0,0,5)];
const wheel=(x,y,r)=>[dot(x,y,r,I,'paper'),dot(x,y,r*.74,M,'paper'),dot(x,y,4)];
const bike=[wheel(-78,36,44),wheel(78,36,44),line('M-78 36 L-35 -30 L0 36 Z M-35 -30 H54 L0 36 M78 36 L48 -54 H78 M-35 -30 L-48 -54 H-64 H-24',B,5),dot(0,36,9),line('M0 36 L10 53 H22 M-129 83 H129')];
const bars=(vals,c=B)=>vals.map((h,i)=>p('M'+(-119+i*244/vals.length)+' 90v-'+h+'h'+(218/vals.length)+'v'+h+'Z',c,c,2));
const arch=(d,c=B)=>[line('M-130 68 H130 M-100 62 V74 M100 62 V74',M),line(d,c,5)];
const wave=(f,lo=-Math.PI,hi=Math.PI,scale=76,c=B)=>line(seq(121,i=>(i?'L':'M')+(i*2-120)+' '+(-scale*f(lo+(hi-lo)*i/120)).toFixed(2)).join(' '),c,4);
const lens=(art)=>[line('M66 66L119 119',I,15),dot(0,0,94,I,'paper'),dot(0,0,86,V,'paper'),art];
const scenes={};
function add(id,title,...stages){scenes[id]={title,stages}}
module.exports=(id,link)=>{
 if(!scenes[id])return card([link,'Start with a prediction']);
 const {title,stages}=scenes[id],draw={},say=[];
 function stage(speech,els,focus=false){
  const words=speech.trim().split(/\s+/),items=els.flat(Infinity);
  items.forEach((e,i)=>{
    const key='art-'+say.length+'-'+i;draw[key]=e;
    const pos=Math.floor((words.length-3)*i/items.length);
    words[pos]='[['+key+':'+Math.min(words.length-pos,Math.max(4,Math.ceil(words.length/items.length)))+']]'+words[pos];
    if(focus&&i===0) words[words.length-2]='[[>'+key+']]'+words[words.length-2];
  });
  say.push(words.join(' '));
 }
 stage(link,[t(600,36,title,V,30)]);
 stages.forEach(([speech,label,...els],i)=>{
  const x=240+i*360;
  const translated=els.flat(Infinity).map(el=>({...el,d:el.d.replace(/([MLQC])([^MLQCHVZmlqchvz]*)|([HV])(-?[\d.]+)/g,(_,cmd,args,hv,v)=>{
   if(hv)return hv+(+v+(hv==='H'?x:228));
   let n=0;return cmd+args.replace(/-?[\d.]+/g,k=>Math.round((+k+(n++%2?228:x))*10)/10+' ');
  })}));
  stage(speech,[...translated,t(x,380,label,[B,V,P][i],24),...(i===2?[a(758,120,815,166),line('M819 425 Q960 419 1101 425',V,3)]:[])],i===2);
 });
 return {draw,say:say.join(' ')};
};
const parab=()=>[axis(),line('M-94 -94 Q0 94 94 -94',B,4)];
const frac=(num,den)=>[line('M-85 0 H85',I,4),seq(num,i=>dot((i-(num-1)/2)*30,-43,11,P)),seq(den,i=>dot((i-(den-1)/2)*30,43,11,B))];
const cross=()=>line('M-41 -41L41 41 M41 -41 L-41 41',P,6);
const glass=(n)=>[line('M-69 -99 L-55 99 H55 L69 -99 M-69 -99 Q0 -79 69 -99'),p('M-60 '+n+'H60L53 96H-53Z',B,B),line(seq(8,i=>'M-47 '+(i*21-70)+'h17').join(' '))];
const receipt=(n)=>[p('M-76 -100H76V99L55 84L31 99L7 84L-19 99L-45 84L-76 99Z',I,'paper'),line('M-57 -78H57 M-57 -61H9 M-57 44H57 M-57 54H57',M),seq(n,i=>line('M-55 '+(i*17-35)+'h59 M24 '+(i*17-35)+'h29',V,4))];
add('1.3','Equal time steps',
 ['Take another look at that rider. Mark distance once every second.','Start the clock',bike],
 ['Steady speed would add the same distance in every interval.','Equal gains',bars([36,36,36,36])],
 ['Instead, the gains are one, three, five and seven. What stays constant about their differences?','Gains grow by two',bars([24,72,120,168],V)]);
add('1.4','Watch the direction of the slope',
 ['Picture a mountain road climbing toward a crest.','Climbing',arch('M-116 45 Q-40 -72 0 -72'),dot(-67,-16)],
 ['Right at the summit, a short piece of road looks level.','Local maximum',arch('M-116 45Q0 -189 116 45'),line('M-63 -72 H63',P,5),dot(0,-72)],
 ['Now add a valley. Count every switch between climbing and descending.','Two turns',arch('M-120 66C-40 -270 40 270 120 -66',V)]);
add('1.5','Where are the roots?',
 ['This parabola crosses the horizontal axis at two different inputs.','Two real zeros',axis(),line('M-100 -72 Q0 216 100 -72',B,4),dotsAt([-71,0],[71,0])],
 ['Slide the curve up until the crossings merge. One location now counts twice.','A repeated zero',parab(),dot(0,0,7,P)],
 ['Lift it higher. No real crossing remains, but a quadratic still has two complex roots counting multiplicity.','Beyond the real axis',axis(),line('M-81 -105 Q0 30 81 -105',V,5)]);
function dotsAt(...pts){return pts.map(([x,y])=>dot(x,y,6,P))}
add('1.6','Follow both tails',
 ['On the left, the curve heads downward as we travel farther out.','Left end',axis(),line('M-103 102 Q-47 -66 0 0 M-103 102 l-3 -24 M-103 102 l22 -11',B,5)],
 ['On the right, this curve heads upward. Its ends disagree.','Opposite directions',axis(),line('M-103 102 C-54 -165 54 165 103 -102 M103 -102 l-22 11 M103 -102 l3 24',V,5)],
 ['Compare a curve whose ends both rise. Which power controls what happens far away?','Matching directions',axis(),line('M-106 -100 C-83 239 0 -105 45 54 Q94 106 106 -100',P,4)]);
add('1.7','A fixed cost spread across orders',
 ['Suppose a studio charges a single setup fee for a print run.','One setup fee',receipt(1)],
 ['Twice the orders split that same fee into smaller shares.','Fee per print',dot(0,0,90,I,'paper'),ticks(90,8),line('M-90 0H90 M0 -90V90 M-63 -63 L63 63 M-63 63 L63 -63',V)],
 ['If paper costs extra per copy, what cost per print do we approach?','A long-run floor',line('M-119 -95V91H122 M-119 41H122'),line('M-108 -94 C-85 20 -33 30 120 37',P,5)]);
add('1.8','What makes a fraction zero?',
 ['Picture three counters divided equally among three groups.','Three over three',frac(3,3)],
 ['Remove the top counters. Each group now gets zero.','Zero over three',frac(0,3)],
 ['Remove the groups as well. Division by zero has no defined result.','Zero over zero',frac(0,0),cross()]);
add('1.9','Packing the same volume',
 ['Take a rectangular tank with a fixed volume.','Wide base',p('M-117 49H74L117 17H-76Z M-117 49V0H74V49 M74 0L117 -32V17 M-117 0L-76 -32H117',I,B)],
 ['Keep the depth fixed but halve the width. The required height doubles.','Twice as tall',p('M-70 75H26V-23H-70Z M26 75L70 43V-55L26 -23 M-70 -23L-26 -55H70',I,V)],
 ['As width approaches zero from above, can any finite height work as a ceiling?','Width approaches zero',line('M-75 -92V88 H115'),line('M-62 -96 Q-54 66 111 72',P,5),line('M-75 -112V96',V,4)]);
add('1.10','The missing reading',
 ['A sensor reports a steady increase from left to right.','Steady trend',axis(),line('M-114 48 L114 -88',B,5)],
 ['One reading drops out. The neighboring values still point toward the same height.','Missing input',axis(),line('M-114 48 L114 -88',B,5),dot(40,-44,11,P,'paper')],
 ['Zoom in. A predictable value at the gap does not put that point back into the domain.','Open circle',lens([line('M-66 40 L66 -40',B,5),dot(0,0,16,P,'paper')])]);
add('1.11','Two descriptions of one rectangle',
 ['Sketch a rectangle. Its area is the product of the side lengths.','Product',p('M-115 -68 H115V68H-115Z',I,B)],
 ['Cut it into four pieces. Their areas add to the same total.','Expanded sum',p('M-115 -68 H115V68H-115Z',I,B),p('M12 -68H115V5H12 Z M-115 5H12V68H-115Z',I,V),line('M12 -68V68 M-115 5H115')],
 ['When rewriting a fraction, keep track of any excluded inputs too.','Keep restrictions',line('M-126 0 H126 M-80 -8V8 M0 -8V8 M80 -8V8'),dot(80,0,11,P,'paper')]);
add('1.12','Move the turning point',
 ['Start with the lowest point at the origin.','Original',parab(),dot(0,0)],
 ['Move every point to the right by the same amount.','Shift right',axis(),line('M-40 -91 Q40 91 120 -91',B,4),dot(40,0)],
 ['Now reflect across the horizontal axis. Which coordinate changed sign?','Reflect vertically',axis(),line('M-40 91 Q40 -91 120 91',P,5),dot(40,0)]);
const ball=(x,y)=>[dot(x,y,22,I,Y),line('M'+(x-20)+' '+y+'h40 M'+x+' '+(y-21)+'v42')];
add('1.13','Choose a model for a throw',
 ['The ball starts above the ground and climbs.','Release',line('M-120 89 H120 M-98 70 Q-69 -28 -27 -65',B),ball(-98,70)],
 ['Near the top, it gains less height each second.','Highest point',arch('M-100 68 Q0 -210 100 68'),ball(0,-71)],
 ['At landing the flight ends. Should we trust the rule past this moment?','Limit the domain',arch('M-100 68 Q0 -210 100 68'),ball(100,68),line('M100 92V112',P,5)]);
add('1.14','Reconstruct a rental bill',
 ['Even before the first hour, the shop charges a fixed fee.','Starting fee',receipt(1)],
 ['Two receipts from different rental times let us isolate the hourly cost.','Compare charges',receipt(4)],
 ['Draw the line from the fee through a known bill. Can it predict a third bill?','Test a prediction',line('M-108 -96 V92 H118'),line('M-108 39 L105 -83',B,4),dotsAt([-108,39],[-37,-2],[34,-42],[105,-83])]);
const coins=(n)=>seq(n,i=>[p('M-69 '+(86-i*21)+'q69 27 138 0v-19q-69 -21 -138 0Z',I,Y),o(0,67-i*21,69,12,I,Y),line('M-48 '+(74-i*21)+'v9 M-30 '+(77-i*21)+'v9',I,2)]);
const colony=n=>[dot(0,0,101,I,'paper'),dot(0,0,93,B,'paper'),seq(n,i=>{const [x,y]=pt(70*Math.sqrt(i/n),i*2.4);return [dot(x,y,12,I,G),dot(x-4,y-4,3,V)]})];
const ladder=n=>[line('M-75 96 L-75 -101 M75 96 V-101'),line(seq(6,i=>'M-75 '+(80-i*32)+'h150').join(' '),M),seq(n,i=>line('M-72 '+(80-i*32)+'h144',V,7))];
const step=n=>[line('M-123 85 H118 M-118 -90V85'),line(seq(n,i=>'M'+(-103+i*42)+' '+(70-i*32)+'h42v-32').join(' '),B,5)];
const samples=(arr,c=V)=>arr.map((v,i)=>dot(-105+35*i,v,6,c));
const arrows=(r)=>[line('M-99 0H99 M80 -13 L99 0 L80 13',r,4)];
const gear=(x,y,r,c)=>[o(x,y,r,r,I,c),o(x,y,r*.58,r*.58,I,'paper'),dot(x,y,6),line(seq(12,i=>{let [u,v]=pt(r,i*Math.PI/6);return 'M'+(x+u)+' '+(y+v)+'l'+Math.round(u*.22)+' '+Math.round(v*.22)}).join(' '),I,7)];
const exp=[axis(),line('M-115 70 C-18 66 46 55 88 -105',V,5)];
const log=[axis(),line('M8 104 C10 7 36 -49 121 -62',P,5)];
const speaker=n=>[p('M-92 -39H-41L20 -89V89L-41 39H-92Z',I,B),line('M-42 -39 V39 M-76 -19V19 M-63 -19V19'),seq(n,i=>line('M'+(40+i*19)+' '+(-29-i*16)+'q'+(20+i*13)+' '+(29+i*16)+' 0 '+(58+i*32),V,4))];
add('2.1','How does the stack grow?',
 ['Start a savings challenge with two coins.','Day one',coins(2)],
 ['Tomorrow either add two coins or double the pile. Both plans give you four.','Two plans agree',coins(4)],
 ['On day three doubling gives eight. How many would adding two give you?','Doubling pulls ahead',coins(8)]);
add('2.2','Compare each new interval',
 ['Suppose the first increase in a balance is ten dollars.','First gain',bars([26])],
 ['If the balance doubles every year, the next gain doubles too.','Gains of 10 and 20',bars([26,52],V)],
 ['Track four gains. The gaps widen, but each successive ratio tells the same story.','A constant ratio',bars([23,46,92,184],P)]);
add('2.3','The multiplier acts on the whole group',
 ['Imagine two dots on a screen. Each becomes a pair at the next tick.','Two dots',colony(2)],
 ['Four dots now follow the same instruction.','Four dots',colony(4)],
 ['We end up with eight. Could the starting count and the multiplier trade places in our formula?','Eight dots',colony(8)]);
add('2.4','Regroup a growth process',
 ['Start with one dot. Each round doubles the count.','Initial value',colony(1)],
 ['After two rounds the single dot has become four.','Two doublings',colony(4)],
 ['Two more rounds give sixteen. We can describe that as two blocks of fourfold growth.','Two blocks',colony(16)]);
add('2.5','What survives each step?',
 ['A tank holds a fixed amount of liquid at the start.','Initial reading',glass(-76)],
 ['Drain half of what is present. Save that reading.','One half',glass(10)],
 ['Drain half of the remainder. One quarter of the starting amount remains. What does the model assume?','One quarter',glass(53)]);
add('2.6','Inspect the misses',
 ['Draw a line through the middle of these observations.','Fitted trend',line('M-120 60L120 -60',B,4),samples([23,22,35,29,3,-36,-91])],
 ['Measure vertically from the prediction to each observation. Those signed gaps are residuals.','Observed minus fitted',line('M-120 60L120 -60',B),samples([23,22,35,29,3,-36,-91]),line('M-105 52.5V23 M-70 35V22 M-35 17.5V35 M0 0V29 M35 -17.5V3 M70 -35V-36 M105 -52.5V-91',P)],
 ['Around zero the errors form a curve. What pattern did our straight line miss?','A pattern remains',line('M-129 0H129',I),samples([-29.5,-13,17.5,29,20.5,-1,-38.5],P)]);
add('2.7','Which machine works first?',
 ['Feed a number into a machine that doubles it. Start with three.','Double to six',gear(0,0,76,B)],
 ['The next machine adds one to that result. Six becomes seven.','Then add one',gear(-47,0,53,B),gear(58,0,38,P)],
 ['Swap the machines. Three becomes four, then eight. The order changed the answer.','Reverse order gives eight',gear(-58,0,38,P),gear(47,0,53,B)]);
add('2.8','Can you undo each step?',
 ['First double three, then add one. The output is seven.','Forward',gear(-47,0,53,B),gear(58,0,38,P)],
 ['To work backward, undo the last operation first. Subtract one.','Back to six',line('M112 0H-108 M-85 -18 L-108 0 L-85 18',P,5),dot(80,0,14)],
 ['Divide by two to recover three. On a graph, exchanging input and output reflects points across the diagonal.','Swap coordinates',axis(),line('M-100 100 L100 -100',M),dotsAt([33,-77],[77,-33]),line('M33 -77 L77 -33',B,4)]);
add('2.9','Count the doublings',
 ['One becomes two. Keep track of the number of steps.','First doubling',ladder(1)],
 ['Two becomes four, then four becomes eight.','Three doublings',ladder(3)],
 ['How many steps get us from one to thirty two? A logarithm reports that count.','Five doublings',ladder(5)]);
add('2.10','Reverse a power',
 ['Three steps of doubling carry one up to eight.','Input is the exponent',step(3)],
 ['Reverse the question. Start from eight and ask which exponent delivered it.','Recover the exponent',line('M105 -64H45V-14H-15V36H-75V86H-117 M-96 68L-117 86L-96 102',V,5)],
 ['That gives three. Try it with sixteen and predict the extra step.','One more step',step(4)]);
add('2.11','Stretch the horizontal scale',
 ['Mark a few positive inputs on the horizontal axis.','Positive inputs',axis(),dotsAt([12,0],[24,0],[48,0],[96,0])],
 ['Double the input at every step. A base two logarithm rises by one each time.','Equal vertical gains',axis(),line('M12 60 L24 20 L48 -20 L96 -60',V),dotsAt([12,60],[24,20],[48,-20],[96,-60])],
 ['Join the pattern smoothly. Even as the increases shrink per unit of input, the graph still rises.','Increasing more slowly',axis(),waveLog()]);
function waveLog(){return line(seq(111,i=>(i?'L':'M')+(i+6)+' '+(60-40*Math.log2((i+6)/12)).toFixed(2)).join(' '),P,5)}
add('2.12','Combine groups of doublings',
 ['Two doublings multiply by four.','A factor of four',ladder(2)],
 ['Three more doublings multiply the result by eight.','A factor of eight',ladder(3)],
 ['Multiplying the factors adds the step counts. Five doublings give a factor of thirty two.','Add the exponents',ladder(5)]);
add('2.13','When does a threshold break?',
 ['Suppose the count doubles every round from one.','Powers of two',bars([10,20,40,80,160])],
 ['Draw the target at eight. A count of exactly eight touches the line.','Meet the target',bars([10,20,40,80,160]),line('M-134 10H132',P,4)],
 ['If the rule says strictly above eight, which is the first whole round that qualifies?','Sixteen clears it',bars([10,20,40,80]),p('M76 90V-70H119V90Z',V,V),line('M-134 10H132',P,4)]);
add('2.14','What does the sound meter measure?',
 ['Choose a reference intensity for the sound.','Reference',speaker(1)],
 ['Multiply the intensity by ten. The sound level rises by ten decibels.','Ten times the intensity',speaker(2)],
 ['Multiply by ten again. Another ten decibels represents a hundred times the original intensity overall.','Twenty decibels higher',speaker(3)]);
add('2.15','One data set on two grids',
 ['Here are six values that double at every step.','Doubling values',bars([6,12,24,48,96,192])],
 ['Use a vertical grid where each new line stands for twice the previous value.','Logarithmic scale',line(seq(6,i=>'M-115 '+(88-35*i)+'H115').join(' '),M),seq(6,i=>dot(-100+40*i,88-35*i))],
 ['Now the points fall on a straight line. Read the tick values before deciding what grows at a constant rate.','Equal ratios',line(seq(6,i=>'M-115 '+(88-35*i)+'H115').join(' '),M),line('M-100 88L100 -87',P,5),seq(6,i=>dot(-100+40*i,88-35*i))]);
const pi=Math.PI;
function ferris(i){
 const xy=k=>pt(85,k*pi/4);
 return [line('M-100 109 H100 M-65 108 L0 0 L65 108 M-44 108 L0 25 L44 108',I,5),
 dot(0,0,85,I,'paper'),dot(0,0,73,V,'paper'),
 line(seq(8,j=>'M0 0L'+xy(j)).join(' '),B,2),dot(0,0,9,I,V),
 seq(8,j=>{const [x,y]=xy(j);return p('M'+x+' '+y+'l-12 9v14h24v-14Z',I,i===j?'pink':'paper',i===j?5:2)}),
 dot(...xy(i),6,P)];
}
function circle(u,shade=true){
 let [x,y]=pt(96,u);
 return [dot(0,0,96,I,'paper'),axis(),ticks(96,12),shade?p('M0 0L'+x+' '+y+'L'+x+' 0Z',B,B):[],line('M0 0L'+x+' '+y,V,5),dot(x,y,6,P)];
}
const sine=(n=1,h=68,shift=0)=>[axis(),wave(x=>Math.sin(x*n+shift),0,2*pi,h)];
const tide=h=>[p('M-122 '+h+'q30 -12 61 0q30 12 61 0q30 -12 61 0q30 12 61 0V90H-122Z',B,B),p('M-21 -95H21V102H-21Z',I,'paper'),line(seq(17,i=>'M-20 '+(i*11-86)+'h'+(i%4?12:29)).join(' '),I,2),line('M-120 '+(h+20)+'h55 M43 '+(h+13)+'h52',V)];
const radar=(r,u)=>[dot(0,0,100,I,'paper'),ticks(100,32),dot(0,0,66,M,'paper'),dot(0,0,33,M,'paper'),axis(),line('M0 0 L'+pt(r,u),V,5),dot(...pt(r,u),7,P)];
const radial=(fn,stop=2*pi)=>line(seq(241,i=>{let angle=i*stop/240;return(i?'L':'M')+pt(fn(angle),angle)}).join(' '),B,4);
add('3.1','Follow the purple cabin',
 ['At the bottom of the wheel, record the time and height.','Starting position',ferris(6)],
 ['Half a turn later, the cabin has reached its highest position.','Half a cycle',ferris(2)],
 ['Back at the bottom it begins the same trip again. Time between matching low points gives the period.','One full cycle',ferris(6),line('M-98 33 Q-120 0 -98 -38 l-16 6 M-98 -38 l3 15',P,4)]);
add('3.2','The coordinates of a turn',
 ['Imagine a wheel of radius one. We measure the angle counterclockwise from the right.','Unit radius',circle(pi/6,false)],
 ['Drop straight down to the axis. The horizontal coordinate is cosine, and the vertical coordinate is sine.','Two projections',circle(pi/6),line('M0 0 H83',P,6),line('M83 0V-48',G,6)],
 ['Divide rise by run. The slope of the radius gives tangent whenever the run is nonzero.','Rise over run',circle(pi/6),line('M-121 70L121 -70',P,4)]);
add('3.3','Build an exact value',
 ['Draw an equilateral triangle with unit sides.','Equal sides',p('M-100 86H100L0 -87Z',I,B)],
 ['Split it down the middle. The short leg is half the original base.','Half the base',p('M-100 86H100L0 -87Z',I,B),p('M0 -87V86H100Z',V,V),line('M0 68H18V86',I)],
 ['Put that right triangle inside a unit circle. The long leg gives the sine of sixty degrees.','Height is sine',circle(pi/3),line('M48 -83V0',P,5)]);
add('3.4','Turn circular motion into a graph',
 ['Start at the rightmost point. Its vertical coordinate is zero.','Start at zero',circle(0,false)],
 ['After a quarter turn, the point reaches its highest position.','Quarter turn',circle(pi/2,false)],
 ['Read the heights across one revolution. The crest comes first, then the trough.','One sine cycle',sine(),dotsAt([-120,0],[-60,-68],[0,0],[60,68],[120,0])]);
add('3.5','Track a tide gauge',
 ['Mark the low water line on the gauge.','Low tide',tide(53)],
 ['Compare it with the high water line. Half their separation is the amplitude.','High tide',tide(-53)],
 ['Set the center line halfway between those heights. The tide moves above and below it.','Midline',sine(1,53),line('M-120 0 H120',P,4)]);
add('3.6','Change one feature at a time',
 ['Draw one complete cycle across this window.','Original wave',sine(1,42)],
 ['Double every vertical distance from the midline. The peaks rise but stay at the same times.','Double amplitude',sine(1,84),wave(Math.sin,0,2*pi,42,M)],
 ['Now double the frequency instead. Two complete cycles fit in the original window.','Half the period',sine(2,42)]);
add('3.7','Build a height model',
 ['Decide where the clock starts. Here the cabin begins at the lowest point.','First observation',ferris(6)],
 ['It travels from the bottom to the top in half a revolution.','Second observation',ferris(2)],
 ['A negative cosine starts at a minimum. How far should we shift that curve vertically to represent actual height?','Choose a starting phase',sine(1,64,-pi/2),dotsAt([-120,64],[0,-64],[120,64])]);
add('3.8','When does a slope break?',
 ['A shallow radius gives a small positive rise for each unit of run.','Small positive slope',circle(pi/6)],
 ['As the radius approaches vertical, the horizontal leg shrinks toward zero.','Very steep',circle(pi*.46)],
 ['Just past vertical, the horizontal coordinate is negative. Which sign does the slope have now?','Negative slope',circle(pi*.56)]);
add('3.9','One height, two angles',
 ['Start at thirty degrees. The vertical coordinate is one half.','First quadrant',circle(pi/6)],
 ['Reflect across the vertical axis. The height stays exactly the same.','Second quadrant',circle(5*pi/6)],
 ['To return a single angle, inverse sine uses only the right semicircle, including its endpoints.','Restricted range',axis(),radial(u=>96,pi/2),line(seq(65,i=>(i?'L':'M')+pt(96,-pi*i/128)).join(' '),B,4),dot(83,-48)]);
add('3.10','Find the whole solution set',
 ['Mark the height one half on a unit circle.','Set the threshold',circle(pi/6,false),line('M-112 -48 H112',P,4)],
 ['A horizontal line finds two angles in one turn.','Equality',circle(5*pi/6,false),line('M-112 -48H112',P,4),dotsAt([-83,-48],[83,-48])],
 ['For strictly greater heights, trace only the upper arc between the crossings. Leave both endpoints out.','Strict inequality',axis(),dot(0,0,96,I,null),line(seq(81,i=>(i?'L':'M')+pt(96,pi/6+2*pi*i/240)).join(' '),G,7),dot(-83,-48,7,P,'paper'),dot(83,-48,7,P,'paper')]);
add('3.11','Inspect a reciprocal',
 ['Draw a sine wave and mark the places it reaches zero.','Sine equals zero',sine(1,38),dotsAt([-120,0],[0,0],[120,0])],
 ['The reciprocal cannot be defined at those inputs.','Excluded inputs',sine(1,38),line('M-120 -105V105 M0 -105V105 M120 -105V105',P)],
 ['Between those boundaries the reciprocal has the same sign as sine.','Cosecant branches',axis(),...[[.4,pi-.4],[pi+.4,2*pi-.4]].map(([l,h])=>line(seq(61,i=>{let u=l+(h-l)*i/60;return (i?'L':'M')+(-120+120*u/pi).toFixed(2)+' '+(-38/Math.sin(u)).toFixed(2)}).join(' '),V,5))]);
add('3.12','One radius, two squares',
 ['The radius of this right triangle is one.','Fixed hypotenuse',circle(pi/4)],
 ['Its legs change with the angle. The hypotenuse stays the same.','Different legs',circle(pi/3)],
 ['Add the squared leg lengths. Why must the sum stay equal to one?','Pythagorean identity',circle(pi/6),p('M0 0H83V83H0Z',B,B),p('M83 0V-48H131V0Z',P,P)]);
add('3.13','Send a radar position',
 ['Read the distance from the station and then the direction.','Range and angle',radar(85,pi/4)],
 ['A half turn points along the opposite ray.','Reverse the ray',radar(85,5*pi/4)],
 ['Using a negative radius on that opposite ray brings us back to the original point.','Same location',radar(85,pi/4),line('M0 0L-60 60',M,3)]);
add('3.14','Trace a polar flower',
 ['Use the angle to choose a direction and the function value to set the signed radius.','First sample',radar(100,0)],
 ['Follow one complete petal. Returning to the center means the radius reached zero.','One petal',axis(),line(seq(101,i=>{const u=-pi/6+pi*i/300;return(i?'L':'M')+pt(100*Math.cos(3*u),u)}).join(' '),V,5)],
 ['Continue around the origin. Watch for repeated points before counting petals.','Three petals',axis(),radial(u=>100*Math.cos(3*u))]);
add('3.15','Measure radial change',
 ['Start at the origin. Increase radius by the same amount per radian.','First half turn',axis(),radial(u=>8*u,pi)],
 ['After a complete turn, the ray points right again but the radius is larger.','Full turn',axis(),radial(u=>8*u)],
 ['After two turns, compare the radial gap along a single ray. Is that gap the distance traveled along the spiral?','Radial gap',axis(),radial(u=>8*u,4*pi),line('M50 0H101',P,6),dotsAt([50,0],[101,0])]);
