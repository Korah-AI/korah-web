// Coordinate plots and geometry use the same pen as the biology atlas.
// Plot annotations live outside the data rectangle so intercepts stay readable.
const {path,label,line,dot,math,arrow}=require('./helpers.cjs');
const {p,at,o,dots,oval,seq,B,R,G,Y,P,I,M}=require('./atlas/pen.cjs');
const V='teal', round=x=>Math.round(x*100)/100;
const txt=(x,y,s,c=I,size=22)=>label(x,y,String(s),{color:c,size,anchor:'middle'});
const eq=(s,y,size=32)=>math(600,y,s,{size,anchor:'middle',w:1080});
const edge=(x,y,a,b,c=M,w=2)=>line(x,y,a,b,{color:c,width:w});
const spot=(x,y,color=R,open=false)=>dot(x,y,{color,open});
const arc=(x,y,a,b)=>arrow(x,y,a,b,{color:V});
function graph(x0,x1,y0,y1,xname='x',yname='y'){
 const X=x=>round(290+620*(x-x0)/(x1-x0)),Y=y=>round(420-330*(y-y0)/(y1-y0));
 const xy=(x,y)=>X(x)+' '+Y(y);
 const base=[p(seq(9,i=>'M'+(290+i*77.5)+' 90 L'+(290+i*77.5)+' 420').join(' ')+
   seq(7,i=>'M290 '+(90+55*i)+' L910 '+(90+55*i)).join(' '),M,null,.55)];
 const ox=X(Math.max(x0,Math.min(0,x1))),oy=Y(Math.max(y0,Math.min(0,y1)));
 base.push(p(seq(17,i=>{const x=290+38.75*i,h=i%2?3:6;return 'M'+x+' '+(oy-h)+' L'+x+' '+(oy+h)}).join(' ')+
   seq(13,i=>{const y=90+i*27.5,h=i%2?3:6;return 'M'+(ox-h)+' '+y+' L'+(ox+h)+' '+y}).join(' '),I,null,1.7));
 base.push(edge(284,oy,923,oy,I),edge(ox,426,ox,75,I),
   p('M911 '+(oy-6)+' L924 '+oy+' L911 '+(oy+6)+' M'+(ox-6)+' 88 L'+ox+' 74 L'+(ox+6)+' 88',I),
   txt(978,oy-16,xname,V),txt(ox,25,yname,V));
 for(const x of [x0,(x0+x1)/2,x1])base.push(txt(X(x),438,round(x),M,19));
 for(const y of [y0,(y0+y1)/2,y1])base.push(txt(237,Y(y)-13,round(y),M,19));
 function curve(fn,a=x0,b=x1,color=B,w=4){
   let d='',pen=false;
   for(let i=0;i<=144;i++){
     const x=a+(b-a)*i/144,y=fn(x);
     if(!Number.isFinite(y)||y<y0-1e-7||y>y1+1e-7){pen=false;continue}
     d+=(pen?' L':' M')+xy(x,y);pen=true;
   }
   if(!d)throw Error('Empty curve '+fn);
   return p(d.trim(),color,null,w);
 }
 function area(fn,a,b,g=()=>0,c=G){
   const sweep=(f,l,h)=>seq(65,i=>{const x=l+(h-l)*i/64;return xy(x,f(x))});
   return path('M'+sweep(fn,a,b).concat(sweep(g,b,a)).join(' L')+'Z',{width:1.8,color:c,fill:c,soft:true});
 }
 const seg=(a,b,c,d,color=V,w=3)=>edge(X(a),Y(b),X(c),Y(d),color,w);
 const point=(x,y,c=R,open=false)=>spot(X(x),Y(y),c,open);
 const guide=(x,y,u,v,c=M)=>p(seq(13,i=>{
   const pos=j=>xy(x+(u-x)*j/26,y+(v-y)*j/26);
   return 'M'+pos(i*2)+' L'+pos(i*2+1);
 }).join(' '),c,null,2);
 const tangent=(x,y,m,c=R)=>[curve(t=>y+m*(t-x),x0,x1,c,3),point(x,y,c)];
 const rise=(a,b,fn)=>[guide(a,fn(a),b,fn(a)),guide(b,fn(a),b,fn(b)),seg(a,fn(a),b,fn(b)),point(a,fn(a)),point(b,fn(b))];
 const arr=(a,b,c,d)=>arc(X(a),Y(b),X(c),Y(d));
 const strip=(a,b,f,g=()=>0,c='amber')=>area(f,a,b,g,c);
 return {base,curve,area,seg,point,guide,tangent,rise,arr,strip,X,Y,xy};
}
function scene(words,caption,...layers){return {words,caption,layers:layers.map(l=>[l].flat(Infinity))}}
function plot(range,words,caption,draw){
 const g=graph(...range);
 return scene(words,caption,g.base,...draw(g));
}
module.exports={graph,scene,plot,txt,eq,edge,spot,arc,p,at,o,dots,oval,seq,B,R,G,Y,P,I,M,V};

