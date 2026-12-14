const {graph,scene,plot,txt,eq,edge,spot,arc,p,at,o,dots,oval,seq,B,R,G,Y,P,I,M,V}=require('./calculus-pen.cjs');
const sq=x=>x*x, cube=x=>x*x*x, {sin,cos,exp,sqrt,abs,PI}=Math;
const {circleView,cubic}=require('./calculus-limits.cjs');
const turn=(words,caption,focus)=>plot([-2.15,2.15,-4,4],words,caption,g=>[g.curve(cubic),focus(g)]);
const box=(x,y,name,c)=>[p('M'+x+' '+y+' L'+(x+210)+' '+y+' L'+(x+210)+' '+(y+88)+' L'+x+' '+(y+88)+'Z',c,c),txt(x+105,y+27,name,c,24)];
const tank=(flow)=>scene(flow?'Compare the inlet on the left with the drain on the right. The water level responds to the difference between their rates.':'The height marks the current amount. Follow the outflow to see why the amount can be positive while its rate is negative.',
flow?'Net flow controls storage':'Volume and rate have different units',
 [p('M380 84 L380 410 L820 410 L820 84',I,null,6),seq(7,i=>edge(385,111+i*43,409,111+i*43))],
 [p('M413 210 Q458 188 526 210 Q588 232 645 210 Q717 188 814 210 L814 404 L413 404Z',B,'pool'),p(oval(606,306,76,23),B),txt(606,247,'water',B)],
 [p('M820 350 L918 350 L918 394 L889 394 L889 379 L820 379Z',I,M),arc(855,362,949,430),txt(946,295,'outflow',R)],
 flow?[p('M272 70 L504 70 L504 128 L472 128 L472 99 L272 99Z',I,M),arc(488,135,488,199),txt(300,20,'inflow',G)]:[arc(750,222,750,362),txt(593,106,'80 L')]);
function fence(river){
 return scene(river?'The river supplies one edge of the pen. Trace the two equal widths, then the single length across the bottom. Only these three edges use fencing.':'Walk all the way around this pen. Two lengths and two widths share the same fence budget. Increase one dimension and the other must shrink.',
 river?'Three fenced sides':'Four fenced sides',
 [p('M337 112 L863 112 L863 388 L337 388Z',G,G),txt(600,222,'Area',G,31)],
 river?[p('M266 47 Q448 16 612 49 Q755 76 940 40 L940 105 L266 105Z',B,'pool'),p('M389 72 Q488 42 548 72 M696 76 Q764 92 868 71',B)]:[edge(337,112,863,112,Y,7),txt(600,58,'length')],
 [edge(337,112,337,388,Y,7),edge(337,388,863,388,Y,7),edge(863,112,863,388,Y,7),txt(269,227,'width'),txt(931,227,'width'),txt(600,413,'length')],
 [seq(9,i=>o(337+65.75*i,388,6,6,I,'honey')),seq(5,i=>[o(337,112+55*i,6,6,I,'honey'),o(863,112+55*i,6,6,I,'honey')])]);
}
module.exports={
'3.1':plot([-3.14,3.14,-1.5,1.5],'Compare the original green wave with the compressed blue wave. Three cycles fit where one did before. At the origin the new tangent is three times as steep.','Same amplitude  •  three times the frequency',({curve,tangent})=>[curve(sin,-3.14,3.14,G),curve(x=>sin(3*x)),tangent(0,0,3)]),
'3.2':circleView(5,5,3,4,-.75,'Mark the point three comma four. The radius rises four units for a run of three. The red tangent is perpendicular to that radius, so its slope is negative three fourths.','Radius and tangent meet at a right angle'),
'3.3':plot([0,9,0,9],'Look at the point two comma eight. Reflect it across the diagonal to eight comma two. The new tangent climbs slowly because its rise and run have traded jobs.','Blue cubic  •  green cube root',({curve,tangent,guide})=>[guide(0,0,9,9),curve(cube),curve(Math.cbrt,0,9,G),guide(2,8,8,2),tangent(2,8,12),tangent(8,2,1/12,V)]),
'3.4':plot([-1,1,-1.6,1.6],'Read input as a sine value and height as the angle in radians. The curve gets steeper near the endpoints as the corresponding cosine shrinks.','Inverse sine  •  principal branch',({curve,tangent,point})=>[curve(Math.asin),tangent(.5,PI/6,2/sqrt(3)),[point(-1,-PI/2),point(1,PI/2)]]),
'3.5':scene('Look at the two branches feeding the product. The left factor is already simple. On the right the square feeds sine, so that branch needs a chain rule too.','Work from the last operation inward',
 box(495,44,'Multiply',V),[arc(540,142,370,209),arc(660,142,830,209)],
 [box(255,218,'Input x',B),box(735,218,'Sine',G)],[arc(840,315,840,365),box(735,373,'Square x',P)]),
'3.6':plot([-2,2,-12,12,'t','value'],'Compare the position curve in blue with the green velocity graph. At each turn of position velocity is zero. The straight violet line gives the slope of velocity.','Position  •  velocity  •  acceleration',({curve,point})=>[curve(cubic),curve(x=>3*x*x-3,-2,2,G),curve(x=>6*x,-2,2,V),[point(-1,0),point(1,0)]]),
'4.1':tank(false),
'4.2':plot([0,4,-5,5,'t','value'],'Position falls toward its minimum, then climbs again. Watch where the green velocity line crosses zero. That is where the cart reverses direction.','Blue position  •  green velocity',({curve,point,guide})=>[curve(x=>sq(x)-4*x),curve(x=>2*x-4,0,4,G),guide(2,-4,2,0),[point(2,-4),point(2,0)]]),
'4.3':plot([0,8,0,16,'min','L/min'],'The blue inlet starts above the green drain. At the intersection the two rates match. After that point the drain removes water faster than it arrives.','Inflow meets outflow at minute five',({curve,area,point})=>[area(x=>5+x,0,5,x=>2*x),area(x=>2*x,5,8,x=>5+x,R),curve(x=>5+x),curve(x=>2*x,0,8,G),point(5,10)]),
'4.4':scene('A horizontal slice of the cylinder has the same radius at every height. The highlighted layer shows how a small rise changes the entire volume.','Fixed radius  •  changing height',
 [p(oval(600,86,197,44),I),edge(403,86,403,398,I,4),edge(797,86,797,398,I,4),p(oval(600,398,197,44),I)],
 [p('M403 230 L797 230 L797 398 C797 457 403 457 403 398Z',B,B),p(oval(600,230,197,44),B,'pool')],
 [p(oval(600,187,197,44),G,G),edge(600,187,797,187,R,4),spot(600,187),txt(600,55,'fixed radius')],
 [edge(845,230,845,398,V,4),txt(918,300,'height'),arc(348,253,348,171)]),
'4.5':scene('The wall and floor form a right angle. Slide the lower end outward. Watch the top descend while the length along each ladder stays fixed.','Six by eight becomes eight by six',
 [edge(368,62,368,421,I,6),edge(368,421,906,421,I,6),p('M368 391 L398 391 L398 421',I)],
 [[6,8,B],[8,6,R]].map(([x,y,c])=>{const a=368,b=421-y*40,u=368+x*40,v=421;return [edge(a,b,u,v,c,13),seq(9,i=>o(a+(u-a)*(i+1)/10,b+(v-b)*(i+1)/10,4,4,I,'honey')),spot(a,b,c),spot(u,v,c)]}),
 [arc(319,100,319,178),arc(608,450,690,450),txt(795,335,'10 ft')]),
'4.6':plot([0,8,0,3.4],'The line touches the square root curve at four. Follow them a little to the right. The graph bends below its tangent, so the estimate is high.','The tangent is a local model',({curve,tangent,guide})=>[curve(sqrt),tangent(4,2,.25),guide(4,0,4,2),guide(7,sqrt(7),7,2.75)]),
'4.7':plot([-1,1,-1.2,1.8],'Both graphs meet at zero. The exponential minus one bends away from the straight denominator, but zooming in reveals a common tangent direction.','Near zero the slopes agree',({curve,point,arr})=>[curve(x=>exp(x)-1),curve(x=>x,-1,1,G),point(0,0),arr(-.5,.56,-.08,.08)]),
'5.1':plot([0,4,0,16],'First connect the two endpoints. Now slide a parallel line until it just touches the parabola between them. The two slopes agree.','Parallel secant and tangent',({curve,rise,tangent})=>[curve(sq),rise(1,3,sq),tangent(2,4,4)]),
'5.2':plot([-1,2,0,2.5],'Include both ends of the graph and the sharp corner. The corner is the lowest point even though a derivative is missing there.','Closed interval  •  three candidates',({curve,point})=>[curve(abs),[point(-1,1,B),point(2,2,B)],point(0,0)]),
'5.3':turn('Follow the outer green branches upward from left to right. The red section between the two critical numbers runs downhill.','Green increasing  •  red decreasing',({curve,guide})=>[curve(cubic,-2.15,-1,G,6),curve(cubic,-1,1,R,6),curve(cubic,1,2.15,G,6),guide(-1,0,-1,2),guide(1,0,1,-2)]),
'5.4':turn('Read the direction before and after each flat tangent. The left point changes from climbing to descending. The right one does the reverse.','Two changes in direction',({seg,point,arr})=>[seg(-1.6,2,-.4,2),seg(.4,-2,1.6,-2),point(-1,2),point(1,-2),arr(-1.9,.1,-1.44,1.95),arr(.32,-1.7,.7,-2.58)]),
'5.5':plot([-2,3,-4,20],'The small local hill is easy to see. Keep tracing to the right endpoint. That last height is much greater, and two candidates tie for the lowest value.','Compare every candidate height',({curve,point,guide})=>[curve(cubic),[-2,-1,1,3].map(x=>point(x,cubic(x))),guide(-2,18,3,18),guide(-2,-2,1,-2)]),
'5.6':turn('Watch the slope decrease toward the middle and increase after it. The bend changes at zero even though the graph is moving down there.','Inflection at the origin',({tangent,point})=>[tangent(-1,2,0,G),tangent(0,0,-3,V),tangent(1,-2,0,R),point(0,0)]),
'5.7':turn('The horizontal tangent on the right lies below its nearby curve. On the left the curve bends underneath the tangent. Curvature tells those cases apart.','Bending near stationary points',({area,seg,point})=>[area(cubic,.4,1.6,()=>-2),area(()=>2,-1.6,-.4,cubic,R),seg(.4,-2,1.6,-2),point(1,-2)]),
'5.8':plot([-2,2,-4,4],'For each input on the blue parabola, transfer its slope to a height on the green line. The negative slope on the left becomes a point below zero.','One slope becomes one new height',({curve,point,guide})=>[curve(sq),curve(x=>2*x,-2,2,G),[-1,0,1].map(x=>[guide(x,sq(x),x,2*x),point(x,sq(x),B),point(x,2*x,G)])]),
'5.9':plot([-2,2,-8,10],'Line up the turning points of the blue cubic with zeros on the green parabola. The violet line crosses zero at the minimum input of that parabola.','Each graph measures the preceding slope',({curve,guide,point})=>[curve(cubic),curve(x=>3*x*x-3,-2,2,G),curve(x=>6*x,-2,2,V),[-1,1].map(x=>[guide(x,cubic(x),x,0),point(x,0)]),point(0,0,V)]),
'5.10':fence(false),
'5.11':fence(true),
'5.12':circleView(4,2,0,0,null,'Locate the left and right extremes of this ellipse. The tangent lines stand vertically there. At the top and bottom the tangents would be horizontal.','Vertical tangents at the widest points')};
