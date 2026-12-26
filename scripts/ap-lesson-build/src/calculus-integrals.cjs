const {graph,scene,plot,txt,eq,edge,spot,arc,p,at,o,dots,oval,seq,B,R,G,Y,P,I,M,V}=require('./calculus-pen.cjs');
const sq=x=>x*x, cube=x=>x*x*x, {sin,cos,exp,sqrt,abs,PI}=Math;
const riemann=(n,mode,words)=>plot([0,2,0,4.5],words,n+' strips  •  '+(mode===0?'left endpoints':'right endpoints'),g=>{
 const h=2/n;
 return [seq(n,i=>g.area(()=>sq((i+mode)*h),i*h,(i+1)*h,()=>0,i%2?B:G)),g.curve(sq),seq(n,i=>g.point((i+mode)*h,sq((i+mode)*h)))];
});
function field(fn,words,caption,solutions=[],start){
 return plot([-2,2,-1,5],words,caption,({X,Y,curve,point})=>{
 const rows=seq(11,j=>p(seq(13,i=>{
   const x=-1.8+.3*i,y=-.7+j*.54,m=-55*fn(x,y)/155,dx=15/Math.hypot(1,m);
   return 'M'+(X(x)-dx)+' '+(Y(y)-dx*m)+' L'+(X(x)+dx)+' '+(Y(y)+dx*m);
 }).join(' '),M,null,2.5));
 return [rows,solutions.map((fn,i)=>curve(fn,-2,2,[B,G,V][i],4)),start?point(...start):[]];
 });
}
const shift=x=>x*x+4*x+5;
module.exports={
'6.1':plot([0,6,-2,4,'min','L/min'],'The upper rectangle records the water entering in two minutes. Now trace the lower rectangle. It takes away part of that gain because the flow is negative.','Signed area tracks net volume',g=>[g.area(()=>3,0,2),g.area(()=>-1,2,6,()=>0,R),[g.seg(0,3,2,3,G),g.seg(2,-1,6,-1,R)],g.guide(2,3,2,-1)]),
'6.2':riemann(2,0,'The left edge sets each height. Notice the first rectangle is flat because its sample is zero. Look at how much of the rising curve remains uncovered.'),
'6.3':riemann(10,1,'Now use ten equal widths. Each top right corner sits on the curve. When the widths shrink further, those little gaps shrink too.'),
'6.4':plot([0,3,0,9,'t','rate'],'The blue area ends at two. Slide its boundary a little farther. The gold strip adds approximately the old height times the small change in width.','The new strip determines the rate',g=>[g.area(sq,0,2,()=>0,B),g.curve(sq),g.strip(2,2.22,sq),g.guide(0,4,2,4),g.point(2,4)]),
'6.5':plot([0,4,-2.5,3],'Follow the blue rate across zero. The green total reaches its highest point exactly there, then falls as the rate becomes negative.','Rate in blue  •  total in green',g=>[g.area(x=>2-x,0,2,()=>0,B),g.area(x=>2-x,2,4,()=>0,R),g.curve(x=>2-x),g.curve(x=>2*x-.5*x*x,0,4,G),g.guide(2,0,2,2),g.point(2,2)]),
'6.6':plot([0,4,-2,3],'Each block is two units wide. The left block contributes five. The right block is below zero, so it takes away three. Read the same trip backward to reverse the sign.','Combine adjacent intervals',g=>[g.area(()=>2.5,0,2),g.area(()=>-1.5,2,4,()=>0,R),g.guide(2,2.5,2,-1.5),g.arr(3.8,1.2,.2,1.2)]),
'6.7':plot([0,2,0,4.5],'Compare the smooth shaded region with the old rectangles. The thin guide lines still show where the strips began. An antiderivative lets us find the exact total.','Exact area beneath a parabola',g=>[g.area(sq,0,2),seq(7,i=>g.guide((i+1)/4,0,(i+1)/4,sq((i+1)/4))),g.curve(sq),g.point(2,4)]),
'6.8':plot([-2.25,2.25,-7,7],'Follow these three curves at the same input. The tangent directions match even though the heights differ. The constant selects a vertical position.','One rate  •  three possible starting heights',g=>[-3,0,3].map((k,i)=>[g.curve(x=>cube(x)-4*x+k,-2.25,2.25,[B,G,V][i]),g.seg(-.4,k+1.6,.4,k-1.6,R),g.point(0,k)])),
'6.9':plot([0,1,0,2.2,'x','u'],'Use the green curve to translate each old input into a new one. Zero maps to one and one maps to two. The differential also changes the strip widths.','New variable  •  new endpoints',g=>[g.curve(x=>1+sq(x),0,1,G),[0,.25,.5,.75,1].map(x=>[g.guide(x,0,x,1+sq(x)),g.guide(x,1+sq(x),0,1+sq(x)),g.point(x,1+sq(x))])]),
'6.10':plot([-5,1,0,10],'Look at the low point of the quadratic denominator. Move two units left and one unit up from the origin. That shift is what completing the square reveals.','The denominator has minimum one',g=>[g.curve(shift),g.guide(-2,0,-2,10),g.guide(-2,1,0,1),g.point(-2,1)]),
'6.14':plot([-3,3,-1.2,1.2],'The green reciprocal is positive on both sides. Adding a factor of twice x gives the blue curve a sign change. That factor is the clue for substitution.','Same denominator  •  different numerators',g=>[g.curve(x=>1/(1+sq(x)),-3,3,G),g.curve(x=>2*x/(1+sq(x))),g.point(0,1,G),g.point(0,0,B)]),
'7.1':plot([0,80,-7,3,'T','rate'],'The horizontal coordinate now measures temperature. Follow the line toward twenty. On the warm side the rate is negative and on the cold side it is positive.','The room temperature is an equilibrium',g=>[g.curve(t=>-.1*(t-20)),g.point(20,0,G),[g.point(10,1),g.point(80,-6)],g.arr(60,-3,27,-.2)]),
'7.2':plot([0,50,0,90,'min','°C'],'Start at eighty and follow the cooling curve. Its initial tangent falls six degrees per minute. As the drink nears room temperature that tangent flattens.','Approaching room temperature',g=>[g.guide(0,20,50,20,G),g.curve(t=>20+60*exp(-t/10)),g.tangent(0,80,-6),g.tangent(25,20+60*exp(-2.5),-6*exp(-2.5),V)]),
'7.3':field((x,y)=>x-y,'First read the short strokes. Above the diagonal they slope down. Below it they slope up. The green diagonal marks where the strokes are horizontal and does not itself solve the equation.','Slope field for x minus y',[x=>x],[1,3]),
'7.4':field((x,y)=>2-y,'Start at zero on the vertical axis and trace the rising solution. Above two another solution falls toward the same horizontal row. Neither crosses the equilibrium.','A stable equilibrium at height two',[x=>2-2*exp(-x),()=>2,x=>2+3*exp(-x)],[0,0]),
'7.6':field((x,y)=>2*x*y,'The same field admits a family of curves. Try tracing the horizontal solution at zero. Dividing by the height would silently remove that member.','Different constants  •  one slope field',[x=>exp(sq(x)),x=>.25*exp(sq(x)),()=>0],[0,1]),
'7.7':field((x,y)=>2*x*y,'The red dot fixes the starting height at three. Only the violet curve passes through it while following the same little slopes.','The initial condition selects one solution',[x=>exp(sq(x)),x=>.4*exp(sq(x)),x=>3*exp(sq(x))],[0,3]),
'7.8':plot([0,6,0,420,'hours','count'],'Step forward three hours at a time. The first rise adds one hundred and the next adds two hundred. Equal time intervals produce equal factors here.','A constant doubling time',g=>[g.curve(x=>100*2**(x/3)),g.rise(0,3,x=>100*2**(x/3)),g.rise(3,6,x=>100*2**(x/3))]),
'8.1':plot([0,4,0,32,'hours','°C'],'Replace the sloped roof by a horizontal one. The little wedge lost on the right exactly fills the extra space on the left. Total area is unchanged.','A rectangle with the same area',g=>[g.area(()=>24,0,4,()=>0,B),g.curve(t=>20+2*t),g.area(()=>24,0,2,t=>20+2*t,Y),g.area(t=>20+2*t,2,4,()=>24,G),g.seg(0,24,4,24,V,4)]),
'8.2':plot([0,4,-2.5,2.5,'s','m/s'],'Trace the negative triangle first. The cart travels left for two seconds and then turns. The second triangle restores the displacement but adds to the distance.','Equal distances in opposite directions',g=>[g.area(t=>t-2,0,2,()=>0,R),g.area(t=>t-2,2,4),g.curve(t=>t-2),g.point(2,0)]),
'8.3':plot([0,6,-3,5,'min','L/min'],'The large triangle represents the initial gain. The smaller triangle represents later loss. Notice that the peak volume occurs at the crossing between them.','Positive then negative net flow',g=>[g.area(t=>4-t,0,4),g.area(t=>4-t,4,6,()=>0,R),g.curve(t=>4-t),g.point(4,0)]),
'8.4':plot([0,1,0,1],'At a fixed input, slide vertically from the parabola to the line. The thickness of that gold strip is tiny, but its height captures the entire gap.','Vertical slice  •  top minus bottom',g=>[g.area(x=>x,0,1,sq),g.curve(sq),g.curve(x=>x,0,1,V),g.strip(.49,.55,x=>x,sq),[g.point(0,0),g.point(1,1)]]),
'8.5':plot([0,1,0,1],'This time fix the height. Move right from the sideways parabola to the line. The horizontal gold segment measures the required width.','Horizontal slice  •  right minus left',g=>[g.area(sqrt,0,1,x=>x),g.curve(sqrt),g.curve(x=>x,0,1,V),seq(6,i=>{let y=.5+.01*i;return g.seg(y*y,y,y,y,Y,4)}),[g.point(0,0),g.point(1,1)]]),
'8.6':plot([-1.1,1.1,-1.4,1.4],'Inspect all three intersections. The blue cubic is higher on the left. At the central crossing the violet line takes over as the upper boundary.','Two lobes  •  opposite vertical order',g=>[g.area(cube,-1,0,x=>x),g.area(x=>x,0,1,cube,Y),g.curve(cube),g.curve(x=>x,-1.1,1.1,V),[-1,0,1].map(x=>g.point(x,x))])
};
