const {graph,scene,plot,txt,eq,edge,spot,arc,p,at,o,dots,oval,seq,B,R,G,Y,P,I,M,V}=require('./calculus-pen.cjs');
const sq=x=>x*x, cube=x=>x*x*x, {sin,cos,exp,sqrt,abs,PI}=Math;
const cart=[p('M9 30 L16 9 L78 9 L94 30 L109 34 L109 57 L3 57 L3 34Z',B,'pool'),p('M25 15 L72 15 L82 31 L22 31Z',I,'paper'),p('M51 16 L51 31'),o(25,57,12,12,I,'shell'),o(86,57,12,12,I,'shell'),dots([[25,57],[86,57]],4,Y,'honey')];
const hole=(m,k,a,b,caption,words)=>plot([a-2,a+2,m*a+k-5,m*a+k+5],words,caption,({curve,point,guide,arr})=>{
 const l=m*a+k;return [curve(x=>m*x+k),[guide(a,l-4,a,l),guide(a-2,l,a,l)], [point(a,l,B,true),...(b==null?[]:[point(a,b,R)])],[arr(a-1.35,l+1,a-.2,l+.2),arr(a+1.35,l-1,a+.2,l-.2)]];
});
const track=(a,b,words)=>plot([0,4,0,16,'t','s'],words,'Secant in purple  •  tangent in red',({curve,rise,tangent})=>[curve(sq),rise(a,b,sq),tangent(a,sq(a),2*a)]);
const cubic=x=>cube(x)-3*x;
const limitBand=(a,fun)=>plot([-1,1,a-1.2,a+1.2],'Trace the narrowing space between the two boundaries. The wave can oscillate as often as it likes, but the gap closes at the center.','The bounds meet at '+a,({curve,area,point})=>[area(x=>a+sq(x),-1,1,x=>a-sq(x)),[curve(x=>a+sq(x)),curve(x=>a-sq(x))],curve(x=>a+sq(x)*fun(1/x),-1,1,R),point(0,a,R,true)]);
function circleView(rx,ry,x,y,m,words,caption){
 const scale=32, cx=600,cy=257;
 return scene(words,caption,[edge(315,cy,885,cy),edge(cx,62,cx,453),txt(908,cy-14,'x'),txt(cx,17,'y')],
 p(oval(cx,cy,scale*rx,scale*ry),B,null,4),
 [edge(cx,cy,cx+x*scale,cy-y*scale,V,4),edge(cx+x*scale,cy,cx+x*scale,cy-y*scale,Y)],
 m===null?[edge(cx+rx*scale,70,cx+rx*scale,449,R,4),edge(cx-rx*scale,70,cx-rx*scale,449,R,4),spot(cx+rx*scale,cy),spot(cx-rx*scale,cy)]:
 [edge(cx+x*scale-130,cy-y*scale+130*m,cx+x*scale+130,cy-y*scale-130*m,R,4),spot(cx+x*scale,cy-y*scale)]);
}
const scenes={
'1.1':scene('Watch the cart pass the four meter mark after two seconds. Now follow it to nine meters. The interval between those flags gives us a rate we can actually measure.','One second  •  five more meters',
 [edge(246,327,954,327,I,5),edge(246,344,954,344),seq(11,i=>edge(285+i*63,344,285+i*63,360))],
 seq(2,i=>[edge(537+i*315,332,537+i*315,117,I),at(p('M0 0 L66 19 L0 38Z',i?G:R,i?'fern':'coral'),537+i*315,118),txt(537+i*315,76,i?'3 s':'2 s'),txt(537+i*315,385,i?'9 m':'4 m')]),
 [at(cart,479,258),arc(601,254,789,254),at(cart,794,258)]),
'1.2':plot([-1,1,2,6,'h','rate'],'Move in from negative and positive time steps. The two estimates approach the same open circle. The original quotient cannot use a step of zero.','A missing step can have a limiting rate',({curve,guide,point})=>[curve(h=>4+h),guide(-1,4,0,4),seq(4,i=>[point(-.8/2**i,4-.8/2**i,G),point(.8/2**i,4+.8/2**i,R)]),point(0,4,B,true)]),
'1.3':hole(2,0,3,10,'Open at six  •  filled at ten','Start on the blue line, well away from three. Follow it toward the ring. The separate filled dot controls only the exact input.'),
'1.4':plot([1.88,2.12,3.76,4.24],'Imagine zooming into the table. Each input gets a vertical guide. Watch the two nearest dots close in from opposite sides.','Four samples near the target',({point,guide})=>[[1.9,2.1,1.99,2.01].map(x=>[guide(x,3.76,x,2*x),point(x,2*x,x<2?G:R)]),guide(1.88,4,2.12,4)]),
'1.5':plot([-1,1,0,14],'The two lower traces head toward four and one at zero. Follow the upper trace to see what doubling the first and tripling the second produces.','Blue f  •  green g  •  purple combination',({curve,point})=>[curve(x=>4+x),curve(x=>1-x,undefined,undefined,G),curve(x=>11-x,undefined,undefined,V),[point(0,4,B),point(0,1,G),point(0,11,V)]]),
'1.6':hole(1,3,3,null,'A canceled factor leaves a hole','The line continues on both sides of three. Keep the circle open even after simplifying, because the original denominator still excludes that input.'),
'1.7':plot([-1,4,0,6],'Compare the smooth blue curve at two with the hole on the straight line. Both have limits. Only one accepts direct substitution in the original expression.','Direct substitution or factor first?',({curve,point,guide})=>[curve(x=>(sq(x)+1)/(x+1)),curve(x=>x+2,-1,4,G),guide(2,0,2,4),[point(2,5/3),point(2,4,G,true)]]),
'1.8':limitBand(0,sin),
'1.9':plot([.9,1.1,1.9,2.1],'Plot the nearby outputs on the simplified line. Zoom in on the open circle. The two colored samples agree with our algebraic prediction.','Model and samples agree',({curve,guide,point})=>[curve(x=>x+1),[guide(.99,1.9,.99,1.99),guide(1.01,1.9,1.01,2.01)],[point(.99,1.99,G),point(1.01,2.01,G),point(1,2,B,true)]]),
'1.10':plot([-2,2,-2,2],'Read the left level, then the right level. The jump is the gap between them. Try placing one dot that could join both horizontal pieces.','Two distinct one-sided limits',({seg,point,guide})=>[[seg(-2,-1,0,-1,B,5),point(0,-1,B,true)],[seg(0,1,2,1,G,5),point(0,1,G,true)],guide(0,-.88,0,.88,R)]),
'1.11':hole(1,2,2,7,'Compare the dot with the limit','The graph approaches four, but the assigned height is seven. That visible gap is the exact condition continuity fails here.'),
'1.12':plot([0,4,0,3],'The first point belongs to the graph. Approach it from inside the interval. At four, approach the endpoint from the other direction.','Only the interior side matters at each end',({curve,point,arr})=>[curve(sqrt),[point(0,0),point(4,2)],[arr(.9,1.2,.12,.38),arr(3,2.3,3.91,2.15)]]),
'1.13':plot([0,4,0,9],'Adjust the steeper left branch until it reaches the same height as the right branch at two. The included dot fixes the target height.','The two branches must meet',({curve,guide,point})=>[curve(x=>x+4,2,4),point(2,6),guide(0,6,2,6),curve(x=>3*x,0,2,G)]),
'1.14':plot([0,4,-8,8],'Keep the two branches separate. Close to two the left branch drops sharply while the right branch climbs. The dashed vertical line is never crossed.','Opposite signs near the pole',({curve,guide,arr})=>[guide(2,-8,2,8,R),curve(x=>1/(x-2),0,1.875),curve(x=>1/(x-2),2.125,4),[arr(1.54,-3,1.77,-7),arr(2.46,3,2.23,7)]]),
'1.15':plot([-10,14,-3,9],'Follow each tail away from the vertical break. The vertical gap to the dashed horizontal line shrinks as the magnitude of the input grows.','End behavior  •  horizontal level three',({curve,guide})=>[guide(2,-3,2,9),guide(-10,3,14,3,R),curve(x=>3+7/(x-2),-10,.83),curve(x=>3+7/(x-2),3.17,14)]),
'1.16':plot([.5,2.5,-2,5],'Follow the parabola from the marked negative height to the positive one. Between them it passes through the horizontal axis. Continuity prevents a jump over zero.','A zero between one and two',({curve,point,guide})=>[curve(x=>sq(x)-2),[point(1,-1),point(2,2)],[guide(1,0,1,-1),guide(2,0,2,2)],point(sqrt(2),0,G)]),
'2.1':track(2,3,'Compare the chord joining the two cart readings with the red tangent at two. The rise over the shorter run is closer to the local slope.'),
'2.2':plot([0,4,0,16],'Hold the point at time two still. Each new secant uses a shorter interval. Notice how their directions converge toward the red tangent.','One fixed point  •  shrinking steps',({curve,rise,tangent})=>[curve(sq),[4,3,2.5,2.25].map(b=>rise(2,b,sq)),tangent(2,4,4)]),
'2.3':plot([1.8,2.2,3,5,'t','s'],'Use a reading just before two and one just after it. The vertical and horizontal guides show the full changes that belong in the quotient.','A centered secant',({curve,rise,point})=>[curve(sq),rise(1.9,2.1,sq),point(2,4,G)]),
'2.4':plot([-2,2,-1,3],'Both arms reach the origin. Follow the falling slope from the left and the rising slope from the right. The tangent direction changes abruptly.','Continuous corner  •  unequal slopes',({curve,arr,point})=>[curve(abs,-2,0,B),curve(abs,0,2,G),[arr(-1.5,1.2,-.45,.18),arr(.45,.18,1.5,1.2)],point(0,0)]),
'2.5':plot([0,2.2,0,52],'Trace the fifth power toward two. The red tangent there is steep. Compare the tangent rise with the tiny horizontal change it takes to produce it.','Fifth power and its tangent',({curve,tangent,guide})=>[curve(x=>x**5),tangent(2,32,80),[guide(1.8,16,2,16),guide(2,16,2,32)]]),
'2.6':plot([-2,2,-1,18],'Move the blue parabola up five units. At the same input the two tangent lines remain parallel. Vertical translation has preserved the slope.','Same slope after a vertical shift',({curve,tangent})=>[curve(x=>3*x*x),curve(x=>3*x*x+5,-2,2,G),tangent(1,3,6),tangent(1,8,6,V)]),
'2.7':plot([-3.14,3.14,-1.5,1.5],'The blue sine curve crosses zero heading upward. The green cosine curve reaches a peak there. Its height records the slope of sine.','Blue sine  •  green cosine',({curve,tangent,point})=>[curve(sin),curve(cos,-3.14,3.14,G),tangent(0,0,1),point(0,1,G)]),
'2.8':scene('Start with a rectangle. Stretch one side and then the other. The two strips matter to first order. The tiny corner multiplies two small changes together.','Two edge strips and a small corner',
 [p('M330 130 L780 130 L780 400 L330 400Z',B,B),txt(550,415,'width'),txt(254,240,'height')],
 [p('M780 130 L853 130 L853 400 L780 400Z',G,G),p('M330 64 L780 64 L780 130 L330 130Z',Y,'honey')],
 [p('M780 64 L853 64 L853 130 L780 130Z',R,'coral'),arc(951,116,868,93)]),
'2.9':plot([0,5,0,1.2],'The numerator grows at a constant rate. But the denominator grows too. Compare the tangent at one with the much flatter tangent at four.','A rising ratio with shrinking slopes',({curve,tangent})=>[curve(x=>x/(x+1)),tangent(1,.5,.25),tangent(4,.8,.04,G)]),
'2.10':plot([-1.57,1.57,-1,7],'Trace the tangent function near zero. Its slope is positive and grows steeper toward each end. The green secant squared graph records those slopes.','Blue tangent  •  green secant squared',({curve,point})=>[curve(Math.tan),curve(x=>1/sq(cos(x)),-1.57,1.57,G),[point(0,0,B),point(0,1,G)]])
};
module.exports={scenes,circleView,cubic};

