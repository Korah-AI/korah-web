const {p,t,o,B,I,M,G,P,Y,V,a,card,scene,teach,check,open,graph,tank}=require('../pre-pilot.cjs');
const fill=graph([0,1,2,3],[0,3,6,9,12],'Time (min)','Volume (L)');
const hike=graph([0,1,2,3,4],[0,10,20,30,40],'Time (min)','Height above trailhead (m)');
module.exports={slug:'1-1-change-in-tandem',topic:'1.1',unit:1,title:'Change in Tandem',
objectives:[{code:'1.1.A',statement:'Compare outputs to describe how two quantities vary together.'},{code:'1.1.B',statement:'Sketch a graph from a description of how the quantities change.'}],
beats:[
teach('opening','hook','Two readings, one moment',card(
['Imagine turning on a tap and starting a stopwatch together.','What changes as the seconds pass?'],
['Look away for a moment. When you look back, which two readings have changed?','Time and water volume'])),
teach('model','example','Follow the water',scene([
['Our tank starts with three liters. Here it is a little later, holding nine.',...tank(9)],
['The tap adds three liters every minute, with no leaks.',p('M152 52 H263 Q295 52 295 84 V95 H270 V85 Q270 75 257 75 H152Z',I,'paper'),p('M211 52 V33 H224 V52 M189 33 H245 M265 95 H301',I),p('M275 100 Q269 171 278 228 M290 100 Q299 155 290 228',B,null,4)],
['Read the graph across for time and up for volume. Let’s plot the starting amount first.',...fill.base],
['One minute brings us to six liters. Two minutes brings us to nine.',...fill.plot([3,6,9])],
['That’s our snapshot. A minute later, the volume reaches twelve liters.',a(918,166,885,205),...fill.plot([9,12],V,2)],
['Each step to the right goes with a step up.',t(408,76,'2 min',V,25),a(411,110,384,226)]
],'More time, more water')),
teach('pairs','idea','Pair the quantities',card(
['Time is our input. Volume is the output paired with it.','$t\\longmapsto V(t)'],
['The two in parentheses names the minute. Nine is the volume then.','$V(2)=9\\text{ L}'],
['At each instant, there’s just one volume. That makes volume a function of time.','One input gives one output.'])),
teach('worked','example','Compare two moments',card(
['Let’s start at minute one and stop at minute three.','$V(1)=6,\\qquad V(3)=12'],
['Two minutes pass. Subtract the earlier volume from the later one.','$\\Delta t=3-1=2\\text{ min}'],
['Six liters went in. Two additions of three liters agree with that.','$\\Delta V=12-6=6\\text{ L}'])),
check('check','Read the pair','At minute two, the tank holds nine liters. Which ordered pair has time first?',
[['(9, 2)','Nine measures liters. Put the minute first.'],['(2, 9)'],['(2, 6)','Six is the gain since the start. Include the original three liters.'],['(0, 3)','That describes the starting instant. Move to minute two.']],
[['Exactly. The horizontal coordinate names the time, and the vertical coordinate names the volume.','$ (t,V)=(2,9)']]),
teach('transfer','example','A trail with a level stretch',scene([
['Now imagine hiking up a ridge. Trace the trail from left to right.',p('M110 414 L248 148 L382 148 L510 287 V415Z',G,G),p('M110 414 L248 148 L382 148 L510 287',I,null,5),p('M189 414 L272 230 L337 195 L416 299 L464 345 M239 414 L278 302 M369 232 L380 264',V)],
['You reach a lookout and walk along a level stretch before heading downhill.',p('M253 148 V106 M306 148 V106 M361 148 V106 M244 108 H373 M244 126 H373',I),o(326,81,10,10,I,Y),p('M326 91 L320 119 L309 147 M320 119 L339 147 M300 107 L325 98 L346 112',I,null,4),t(317,36,'Lookout',V),a(406,71,369,143)],
['Let’s switch to a graph of height against time. The horizontal axis now measures minutes.',...hike.base],
['Over two minutes you climb forty meters. For the next minute your height stays constant.',...hike.plot([0,20,40]),...hike.plot([40,40],G,2)],
['Then your height falls to twenty meters. Time keeps moving forward throughout.',...hike.plot([40,20],P,3),a(963,322,962,218)]
],'Rising, level, then falling')),
teach('mistake','mistake','Same height, different times',card(
['If you noticed two visits to twenty meters, that’s a good catch.','$h(1)=20,\\quad h(4)=20'],
['Different times can share a height. Only two heights at one instant would break the function rule.','Repeated outputs are fine.'])),
check('practice','Read the level stretch','Between minutes two and three, height stays at forty meters. What follows?',
[['Time stops.','The horizontal coordinate advances by one minute.'],['You must be standing still.','Walking along a level path also fits the evidence.'],['Height increases by forty meters.','Compare the two endpoint heights.'],['Height changes by zero meters.']],
[['You’ve separated motion from height. You can walk and still have zero vertical change.','$40-40=0\\text{ m}']]),
teach('bend','idea','Two ways to climb',scene([
['Start both hikes at the trailhead. Sketch time to the right and height above the trailhead upward.',p('M138 108 V395 H497 M696 108 V395 H1055',I,null,3),t(138,76,'Height (m)',I),t(696,76,'Height (m)',I),t(331,430,'Time (min)',I),t(889,430,'Time (min)',I)],
['At time zero, height is zero. That makes zero an input where each graph meets the horizontal axis.',o(138,395,6,6,I,V),o(696,395,6,6,I,V)],
['On the first climb you gain height faster and faster. Start almost flat, then bend upward.',p('M138 395 Q304 395 470 127',B,null,5),t(272,137,'Concave up',B),a(302,191,410,214)],
['On the second climb you gain height quickly at first, then more slowly. Start steep and flatten out.',p('M696 395 Q862 127 1028 127',P,null,5),t(944,300,'Concave down',P),a(919,270,871,187)],
['Both slopes stay positive inside the interval. The difference is how the slope changes.',t(600,25,'Same starting and ending heights',V,24)]
],'Both rise, but the bends differ')),
teach('tip','exam-tip','Read left to right',card(
['Name the input interval when you describe a decrease.','From minute 3 to minute 4'],
['A positive height can still be falling. Read the change, not just the final value.','$20-40=-20\\text{ m}'])),
open('At minutes one, two and three, heights are five, eight and five meters. Can height be a function of time? Explain.',
['Yes. Each listed time has only one height.','Five meters can occur at two different times.'],
[['Yes. Each time has a single height.','One height per time'],['Five meters is allowed twice, because those readings happened at different times.','$h(1)=h(3)=5\\text{ m}']]),
teach('recap','recap','Back to the tank',card(
['You’ve connected changes in one quantity to changes in another.','Track both coordinates.'],
['Remember those six liters in two minutes? Next we’ll ask how much that is per minute.','$\\Delta V=6\\text{ L},\\quad\\Delta t=2\\text{ min}']))
]};
