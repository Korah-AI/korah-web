const {path}=require('./helpers.cjs');
const {graph,scene,plot,txt,eq,edge,spot,arc,p,at,o,dots,oval,seq,B,R,G,Y,P,I,M,V}=require('./calculus-pen.cjs');
const sq=x=>x*x, cube=x=>x*x*x, {sin,cos,exp,sqrt,abs,PI}=Math;
// Oblique projection. Horizontal axis along the solid, receding base edge,
// and vertical section heights share one length scale in each plane.
function cross(kind){
 const square=kind==='square',rectangle=kind==='rectangle',triangle=kind==='triangle';
 function section(t){
  const x=294+402*t,y=384-28*t,w=(rectangle?120:180)*t;
  const project=(u,v)=>[x+u*.78,y-u*.47-v];
  const height=rectangle?2*w:w;
  const profile=square||rectangle?[[0,0],[w,0],[w,height],[0,height]]:
   kind==='triangle'?[[0,0],[w,0],[0,w]]:
   seq(49,i=>[w*(1+cos(PI*i/48))/2,w*sin(PI*i/48)/2]);
  const active=t===1;
  return [path(profile.map(([u,v],i)=>(i?' L':'M')+project(u,v).join(' ')).join('')+'Z',
    {color:active?V:B,width:active?4:2,fill:active?V:B,soft:!active}),
    edge(x,y,...project(w,0),R,4),...(active?[spot(x,y),spot(...project(w,0)),
      ...(square||rectangle||triangle?[]:[edge(...project(w/2,0),...project(w/2,w/2),Y,4)])]:[])];
 }
 const words={
   square:'Imagine standing a square on every red base segment. Near the tip the side is short. Moving right increases both the width and height of each slice.',
   rectangle:'The red edge still measures the width. Raise a rectangle twice that tall on every edge. At any position the area is double the corresponding square.',
   triangle:'Each triangular face occupies half a square. The red leg lies on the base, while the matching perpendicular leg rises upward.',
   semicircle:'Use that same red segment as a diameter. The gold radius reaches only halfway across that distance. Each curved face contributes a semicircular area.'
 };
 return scene(words[kind],rectangle?'Height equals twice the width':triangle?'A right triangle on each slice':square?'Side grows with the base width':'Diameter on the base  •  radius in gold',
 p(rectangle?'M294 384 L696 356 L789.6 299.6Z':'M294 384 L696 356 L836.4 271.4Z',G,G),seq(6,i=>section((i+1)/7)),section(1),
 [arc(930,158,833,232),txt(947,104,kind,V)]);
}
function revolve(axis,outer,inner,words,caption,parabolic=false){
 const cy=244, start=328,end=845,k=42,r=outer*k,h=inner*k;
 const ring=(x,radius)=>oval(x,cy,Math.max(1,radius*.32),radius);
 const cone=outer===0;
 const R0=cone?0:r,R1=cone?144:r;
 // The central opening stays paper colored. A full disk has no inner ellipse.
 const frame=(t,front=false)=>{
  const x=start+(end-start)*t,u=parabolic?R1*sqrt(t):R0+(R1-R0)*t;
  return [path(ring(x,u),{color:front?B:M,width:front?4:1.6,fill:B,soft:true}),
    ...(h?[p(ring(x,h),V,front?'paper':null,front?4:2)]:[])];
 };
 return scene(words,caption,
 [edge(240,cy,960,cy,V,3),txt(600,16,'axis at '+axis,V)],
 [p(parabolic?'M328 244 Q328 202 845 160 L845 328 Q328 286 328 244Z':'M328 '+(cy-R0)+' L845 '+(cy-R1)+' L845 '+(cy+R1)+' L328 '+(cy+R0)+'Z',B,B),
   ...(h?[edge(start,cy-h,end,cy-h,V),edge(start,cy+h,end,cy+h,V)]:[])],
 [seq(6,i=>frame((i+1)/7)),frame(1,true)],
 [edge(end,cy,end,cy-R1,R,5),spot(end,cy,I),spot(end,cy-R1,R),
  ...(h?[edge(end,cy,end,cy+h,G,5),spot(end,cy+h,G)]:[]),arc(959,125,905,181)]);
}
module.exports={
'8.7':cross('square'),
'8.8':cross('semicircle'),
'8.9':revolve('y = 0',0,0,'Rotate the rising line around the horizontal axis. The slices start at a point and grow into larger disks. Follow the red radius to the outer surface.','Cone  •  radius equals x'),
'8.10':revolve('y = 1',0,0,'Move the axis up by one and lift the slanted line by one too. The whole cone moves without changing the length of its red radius.','Shifted axis  •  radius still equals x'),
'8.11':revolve('y = 0',3,1,'The red radius reaches the outside. The shorter green radius reaches the tunnel. The white center is missing from every cross section.','Washer  •  outer three and inner one'),
'8.12':revolve('y = −1',4,2,'Keep the original rectangle and lower the axis to negative one. Now the red distance is four and the green distance is two. Compare the size of the tunnel with the previous example.','Shifted washer  •  outer four and inner two')
};
Object.defineProperties(module.exports,{cross:{value:cross},revolve:{value:revolve}});

