const { text, math, label, axes, curve, dot, line } = require('../helpers.cjs');
const center = { anchor: 'middle' };
const eq = (y, latex, color = 'ink') => math(600, y, latex, { ...center, size: 36, color });
const note = (y, t, color = 'blue') => label(600, y, t, { ...center, color, size: 27 });

module.exports = {
  slug: '1-1-change-at-an-instant', unit: 1, topic: '1.1',
  title: 'Can change occur at an instant?',
  objectives: [{ code: 'CHA-1.A', statement: 'Interpret an instantaneous rate using average rates over shrinking intervals containing that instant.' }],
  beats: [
    {
      id: 'freeze', kind: 'teach', role: 'hook', title: 'Freeze the video',
      say: '[[track:8]]Imagine filming a cart rolling along a straight track. [[position:12]]Its position in meters is {s of t equals t squared|$s(t)=t^2$}, with time in seconds. [[point:6]][[where:10]]Pause at two seconds. The cart is four meters from the start. [[ask:14]]Can you tell how fast it was moving from that single frame?',
      draw: {
        track: axes(80, 80, 450, 490, [-.5, 4], [-1, 11], {xticks:[1,2,3],yticks:[2,4,6,8,10],xlabel:'t',ylabel:'s'}),
        position: math(650, 105, 's(t)=t^2', {size:42}),
        point: dot(2,4,{on:'track',color:'blue'}),
        where: text(650,225,'At 2 seconds, position is 4 m.'),
        ask: label(650,345,'Velocity at 2 seconds?',{color:'amber'}),
      },
    },
    {
      id: 'secant', kind: 'teach', role: 'example', title: 'Play one more second', keep: true,
      say: '[[path:10]]Play the video again. Look at how the position changes. [[end:5]][[later:10]]At three seconds the cart is nine meters along the track. [[sec:10]]Join the two points. This line is a secant. [[rate:16]]Its slope is five meters divided by one second. [[avg:14]]That gives us five meters per second, averaged over the whole interval.',
      draw: {
        path: curve('track',t=>t*t,{from:0,to:3.25}),
        end: dot(3,9,{on:'track',color:'teal'}),
        later: math(650,440,'s(3)=9',{size:32}),
        sec: line(2,4,3,9,{on:'track',color:'amber'}),
        rate: math(650,515,'\\dfrac{9-4}{3-2}=5\\ \\text{m/s}',{size:32}),
        avg: note(675,'Average velocity from 2 to 3 seconds','amber'),
      },
    },
    {
      id:'units',kind:'check',role:'idea',title:'What did we measure?',
      say:'[[q:13]]The display reads five meters per second. Which claim does our calculation support?',
      draw:{q:eq(80,'\\dfrac{s(3)-s(2)}{3-2}=5\\ \\text{m/s}')},
      answer:{mode:'choice',answerIndex:2,options:[
        {text:'The cart was at 5 meters when the clock read 2 seconds.',misconception:'Position is measured in meters. The first frame shows 4 meters.'},
        {text:'The cart moved at 5 m/s throughout that second.',misconception:'A curved position graph changes slope. The average alone cannot establish a constant velocity.'},
        {text:'The cart averaged 5 m/s from 2 to 3 seconds.'},
      ]},
      reveal:{say:'[[a:12]]We used two frames, a full second apart. [[b:15]]Five describes that interval. To focus on two seconds, move the other frame closer.',
        draw:{a:note(265,'Two frames give an interval'),b:note(370,'Can we shrink the interval?','teal')}},
    },
    {
      id:'closer',kind:'teach',role:'example',title:'Move the second frame closer',
      say:'[[time:12]]This time, stop the video at two point one seconds. [[pos:12]]Squaring that time gives four point four one meters. [[dif:14]]The cart traveled point four one meters in a tenth of a second. [[v:13]]Divide those changes and you get four point one meters per second. [[small:18]]Try just one hundredth of a second instead. The average drops to four point zero one.',
      draw:{time:note(60,'From 2 to 2.1 seconds'),pos:eq(150,'s(2.1)=2.1^2=4.41'),dif:eq(260,'\\dfrac{4.41-4}{2.1-2}=\\dfrac{0.41}{0.1}'),v:eq(400,'4.1\\ \\text{m/s}','teal'),small:eq(535,'\\dfrac{2.01^2-4}{2.01-2}=4.01\\ \\text{m/s}','green')},
    },
    {
      id:'before',kind:'check',role:'idea',title:'Rewind the video',
      say:'[[before:12]]What if we use the frame just before two seconds? [[earlier:15]]At one point nine seconds, the cart was at three point six one meters. [[question:10]]What was its average velocity from there to two seconds?',
      draw:{before:note(60,'From 1.9 to 2 seconds'),earlier:eq(160,'s(1.9)=3.61,\\qquad s(2)=4'),question:eq(265,'v_{\\rm avg}=?')},
      answer:{mode:'choice',answerIndex:1,options:[
        {text:'0.39 m/s',misconception:'The displacement is 0.39 meters. How many seconds did it take?'},
        {text:'3.9 m/s'},
        {text:'−3.9 m/s',misconception:'Subtract in the same order on top and bottom. Position increases as time increases.'},
        {text:'4.1 m/s',misconception:'That interval started at 2 seconds. This one ends there.'},
      ]},
      reveal:{say:'[[calc:18]]Four minus three point six one is point three nine. Divide by point one and you get three point nine. [[compare:15]]That puts us just below four. The next tenth of a second gave us just above four.',
        draw:{calc:eq(390,'\\dfrac{4-3.61}{2-1.9}=3.9\\ \\text{m/s}','teal'),compare:eq(540,'3.9<4<4.1','green')}},
    },
    {
      id:'pattern',kind:'teach',role:'idea',title:'One instant, two directions',
      say:'[[formula:17]]Call the other time x. The change in position divided by the change in time looks like this. [[left:15]]Pick times just before two. The averages climb from three point nine to three point nine nine. [[right:16]]Pick times just after two. Those averages fall from four point one to four point zero one. [[target:16]]Both patterns suggest the same instantaneous velocity. Four meters per second. Can we explain why?',
      draw:{formula:eq(65,'\\dfrac{s(x)-s(2)}{x-2}=\\dfrac{x^2-4}{x-2}'),left:eq(220,'x=1.9,\\ 1.99\\qquad v_{\\rm avg}=3.9,\\ 3.99','amber'),right:eq(345,'x=2.1,\\ 2.01\\qquad v_{\\rm avg}=4.1,\\ 4.01','teal'),target:note(490,'Both estimates approach 4 m/s','green')},
    },
    {
      id:'zero',kind:'teach',role:'mistake',title:'Why freezing the video fails',
      say:'[[sub:13]]It’s tempting to take one last step and set x equal to two. [[zero:13]]Now the elapsed time is zero. That leaves zero divided by zero. [[trap:13]]Does that mean the cart stopped? No. We lost the interval we needed to measure motion. [[near:15]]Keep the times distinct and see what happens as the gap shrinks.',
      draw:{sub:eq(65,'x=2'),zero:eq(175,'\\dfrac{2^2-4}{2-2}=\\dfrac00','red'),trap:note(350,'Undefined average ≠ stopped cart','red'),near:note(470,'Use a nonzero time interval','teal')},
    },
    {
      id:'reason',kind:'teach',role:'idea',title:'Why four?',
      say:'[[factor:15]]Look at the numerator. It’s a difference of squares, so we can factor it. [[cancel:17]]As long as the two times are different, the common factor is nonzero. We can cancel it. [[result:13]]That leaves x plus two. Now picture x getting closer to two. [[instant:15]]The average gets as close to four as we like. That gives the velocity at that instant.',
      draw:{factor:eq(65,'x^2-4=(x-2)(x+2)'),cancel:eq(175,'\\dfrac{(x-2)(x+2)}{x-2},\\quad x\\ne2'),result:eq(335,'x+2\\ \\longrightarrow\\ 4','teal'),instant:note(475,'Instantaneous velocity at 2 s is 4 m/s','green')},
    },
    {
      id:'justify',kind:'teach',role:'exam-tip',title:'Give the number a meaning',
      say:'[[first:13]]Suppose your answer just says four. Four what? [[units:13]]Give the units and name the instant. Then explain where the number came from. [[why:20]]As the time intervals shrink toward two seconds from either side, the average velocities approach four meters per second.',
      draw:{first:eq(70,'4\\ \\text{m}\\quad\\text{or}\\quad 4\\ \\text{m/s}\\,?'),units:note(215,'Velocity at 2 seconds is 4 m/s','green'),why:note(350,'Justify it with averages on shrinking intervals')},
    },
    {
      id:'transfer',kind:'check',role:'idea',title:'Try a different instant',
      say:'[[at:13]]Same cart. This time freeze the video at three seconds. [[data:16]]Here are average velocities over shorter intervals ending or starting at three. [[prompt:13]]Estimate the instantaneous velocity. What evidence supports your estimate, and why use more than one frame?',
      draw:{at:note(55,'Velocity at 3 seconds?'),data:eq(175,'\\begin{array}{c|cccc}x&2.9&2.99&3.01&3.1\\\\\\hline v_{\\rm avg}&5.9&5.99&6.01&6.1\\end{array}'),prompt:note(385,'Use both sides and include units.','teal')},
      answer:{mode:'open',via:'either',expected:'About 6 m/s at 3 seconds. As the intervals shrink, the averages approach 6 from below and above. One frame gives zero elapsed time, so the average would be undefined.',criteria:['Estimates 6 meters per second at 3 seconds.','Uses average velocities on shrinking intervals from both sides to justify the estimate.','Explains that a zero time interval makes division undefined.']},
      reveal:{say:'[[evidence:14]]Five point nine nine and six point zero one bracket six. [[estimate:15]]As the intervals shrink, both sides suggest six meters per second. [[frame:12]]A single frame gives position, with no elapsed time to divide by.',
        draw:{evidence:eq(485,'5.99<6<6.01'),estimate:note(590,'Estimate at 3 s: 6 m/s','green'),frame:note(680,'One frame gives position only','muted')}},
    },
    {
      id:'recap',kind:'teach',role:'recap',title:'What should the graph show?',
      say:'[[back:15]]Back at two seconds, our cart was four meters along the track. [[velocity:16]]Its velocity was four meters per second. Same number, different measurements. [[quotient:17]]Now imagine graphing the average velocity against the other time, x. At two, there’s a hole. [[next:15]]How can a graph with a missing point still tell us the velocity? Bring that question to lesson one point two.',
      draw:{back:eq(75,'s(2)=4\\ \\text{m}'),velocity:note(185,'Instantaneous velocity is 4 m/s','green'),quotient:eq(315,'f(x)=\\dfrac{x^2-4}{x-2},\\qquad x\\ne2'),next:note(495,'1.2   What does the hole tell us?','blue')},
    },
  ],
};

