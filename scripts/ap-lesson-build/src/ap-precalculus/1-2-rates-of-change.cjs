const {p,t,o,B,I,M,G,P,Y,V,a,card,scene,teach,check,open,graph}=require('../pre-pilot.cjs');
const tank=graph([0,1,2,3],[0,3,6,9,12],'Time (min)','Volume (L)');
const bike=graph([0,1,2,3,4],[0,4,8,12,16],'Time (s)','Distance (m)');
module.exports={slug:'1-2-rates-of-change',topic:'1.2',unit:1,title:'Rates of Change',
objectives:[{code:'1.2.A',statement:'Compare rates at two points using nearby average rates.'},{code:'1.2.B',statement:'Describe variation over different intervals using average rates and their units.'}],
beats:[
teach('opening','hook','How fast is the tank filling?',card(
['Remember the tank? Between minutes one and three, six liters went in.','6 liters in 2 minutes'],
['Suppose a second tap adds six liters in three minutes. Is it equally fast?','6 liters in 3 minutes'])),
teach('model','example','Read a slope triangle',scene([
['Here are the readings from our first tap. Each dial shows a different moment.',o(201,240,86,86,I,'paper'),o(411,240,86,86,I,'paper'),t(305,48,'Volume gauges (0–12 L)',V,24),t(201,118,'Minute 1',B),t(411,118,'Minute 3',B)],
['The left gauge shows six liters. The right one shows twelve.',p([201,411].map(x=>Array.from({length:13},(_,i)=>{let r=(135+22.5*i)*Math.PI/180;return 'M'+(x+65*Math.cos(r))+' '+(240+65*Math.sin(r))+' L'+(x+75*Math.cos(r))+' '+(240+75*Math.sin(r))}).join(' ')).join(' '),I,null,2),p('M201 240 V184 M411 240 L451 280',P,null,5),o(201,240,6,6,I,V),o(411,240,6,6,I,V),t(201,348,'6 L',V,26),t(411,348,'12 L',V,26)],
['Put those readings back on our graph. Watch how the triangle forms underneath the line.',...tank.base,...tank.plot([3,6,9,12])],
['Start at minute one. Move two minutes right, then six liters up.',p('M750 275 H1020 L1020 135Z',V,'teal',2),p('M1006 275 V261 H1020',I),t(817,295,'2 min',V),t(1081,209,'6 L',P)],
['That diagonal joins the two readings. Its slope tells us the average rate.',a(775,133,869,209),t(711,97,'Secant',V)]
],'Rise divided by run')),
teach('ratio','idea','Give the rate a unit',card(
['Divide the six extra liters evenly over the two elapsed minutes.','$\\frac{V(3)-V(1)}{3-1}=\\frac{12-6}{2}'],
['That’s three liters per minute. Multiply back and you’ll recover six liters.','$3\\text{ L/min}\\times2\\text{ min}=6\\text{ L}'],
['Our second tap manages only two liters per minute. Same gain, different pace.','$6\\div3=2\\text{ L/min}'])),
teach('rule','idea','Keep the order consistent',card(
['Pick any two different input values. Call the earlier one a and the later one b.','$a<b'],
['Subtract in the same order on top and bottom. The denominator measures the interval length.','$\\frac{f(b)-f(a)}{b-a}'])),
check('check','Watch the starting amount','A tank starts at three liters and reaches twelve after three minutes. What is its average filling rate?',
[['4 L/min','Twelve includes the starting water. Subtract three liters before dividing.'],['9 L/min','Nine is the gain over all three minutes. Find the gain per minute.'],['3 L/min'],['5 L/min','Adding the readings counts the original water twice. Find the difference.']],
[['You accounted for the starting water. Nine new liters over three minutes gives three liters per minute.','$\\frac{12-3}{3}=3\\text{ L/min}']]),
teach('transfer','example','A cyclist speeding up',scene([
['Now a cyclist starts from rest on a straight path. We’ll use a simple model.',p('M96 397 H507 M120 412 H226 M376 412 H478',M),o(188,325,70,70,I,'paper'),o(425,325,70,70,I,'paper'),o(188,325,61,61,M,'paper'),o(425,325,61,61,M,'paper')],
['Distance in meters equals elapsed seconds squared. Let’s plot the first four seconds.',p([188,425].map(x=>Array.from({length:6},(_,i)=>{let u=61*Math.cos(i*Math.PI/6),v=61*Math.sin(i*Math.PI/6);return 'M'+(x-u)+' '+(325-v)+' L'+(x+u)+' '+(325+v)}).join(' ')).join(' '),M,null,1),p('M188 325 L251 214 L292 325Z M251 214 H382 L292 325 M425 325 L367 179 H399 M251 214 L239 184 H217 H264',B,null,6),o(292,325,19,19,V,'paper'),p('M292 325 L308 352 H326 M292 325 L276 298 H258',I),t(292,448,'Distance = time squared',B,22),...bike.base],
['At two seconds we’re four meters from the start. At four seconds we’ve reached sixteen.',p('M615 415 Q817.5 415 1020 135',B,null,4),o(615,415,5,5,I,V),o(817.5,345,6,6,I,V),o(1020,135,6,6,I,V)],
['Join the first two marked points. Then connect the next pair. Compare those straight lines.',p('M615 415 L817.5 345',G,null,4),p('M817.5 345 L1020 135',P,null,4)],
['The second secant climbs farther over the same horizontal distance. It’s steeper.',t(754,175,'Steeper',P),a(810,190,925,228),p('M160 205 H98 M173 224 H124 M187 239 H145',V)]
],'Equal times, unequal gains')),
teach('compare','example','Calculate both rates',card(
['In the first two seconds, four meters divided by two gives two meters per second.','$\\frac{4-0}{2-0}=2\\text{ m/s}'],
['In the next two, twelve more meters gives six meters per second.','$\\frac{16-4}{4-2}=6\\text{ m/s}'],
['Check the distances. Four plus twelve accounts for the whole trip.','$4+12=16\\text{ m}'])),
teach('nearby','example','What would the speedometer show?',card(
['Zoom in around one second. Square the times just before and after it. Our rider goes from zero point eight one to one point two one meters.','$d(0.9)=0.81,\\quad d(1.1)=1.21'],
['That’s four tenths of a meter in two tenths of a second. We estimate two meters per second at one second.','$\\frac{1.21-0.81}{1.1-0.9}=2\\text{ m/s}'],
['Now center that same short window on three seconds. The rider covers one point two meters. That’s about six meters per second, three times as fast.','$\\frac{3.1^2-2.9^2}{3.1-2.9}=\\frac{1.2}{0.2}=6\\text{ m/s}'])),
teach('trap','mistake','Average versus momentary',card(
['If you got four meters per second for the whole trip, you’re right.','$16\\div4=4\\text{ m/s}'],
['That average doesn’t mean the rider held that speed. The two shorter intervals tell a different story.','Compare shorter intervals.'])),
check('practice','Interpret a negative rate','A battery falls from ninety to sixty percent in five hours. What is the average change per hour?',
[['−6 percentage points per hour'],['6 percentage points per hour','Charge fell. Subtract the earlier reading from the later one.'],['−30 percentage points per hour','Thirty points disappeared across five hours. Divide by the elapsed time.'],['12 percentage points per hour','Sixty is the final reading. Start with the change in charge.']],
[['Right. The negative sign tells us the charge is falling on average.','$\\frac{60-90}{5}=-6']]),
teach('tip','exam-tip','Compare fairly',card(
['For unequal intervals, a bigger gain can hide a slower rate.','Compare gain per unit of input.'],
['Divide first. Then compare the rates using matching units.','$\\text{Average rate}=\\frac{\\Delta y}{\\Delta x}'])),
open('A rider covers six meters in two seconds, then eight more in four seconds. Which interval has the greater average speed? Explain.',
['The first interval has the greater average speed.','Six divided by two is three meters per second, greater than eight divided by four, or two meters per second.'],
[['The first interval wins, even with the smaller distance.','$6/2=3\\text{ m/s}'],['The second interval took twice as long and averaged just two meters per second.','$8/4=2\\text{ m/s}']]),
teach('recap','recap','One more look at the rider',card(
['You used two secants to see a rate increase.','$2\\text{ m/s}\\longrightarrow6\\text{ m/s}'],
['Next, we’ll follow that same squared time model one second at a time. What pattern will appear?','$0,\\ 1,\\ 4,\\ 9,\\ 16\\text{ meters}']))
]};



