// Each specimen is drawn on a 280 x 220 local board. Absolute SVG commands
// make the same ink scalable from a close-up to a sequence of panels.
const {path,label,arrow}=require('../helpers.cjs');
const B='blue',G='green',R='red',Y='amber',P='pink',I='ink',M='muted';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const pigments={green:'fern',pink:'lilac',teal:'violet',muted:'paper'};
const p=(d,color=I,fill,width=3)=>path(d,{color,width,...(fill?{fill:color,paint:pigments[fill]||fill}:{})});
const oval=(x,y,a,b=a)=>`M${x-a} ${y} C${x-a} ${y-1.33*b} ${x+a} ${y-1.33*b} ${x+a} ${y} C${x+a} ${y+1.33*b} ${x-a} ${y+1.33*b} ${x-a} ${y}Z`;
const o=(x,y,a,b=a,c=B,f=c)=>p(oval(x,y,a,b),c,f);
const dots=(pts,r=5,c=G,f=c)=>p(pts.map(([x,y])=>oval(x,y,r)).join(' '),c,f,2);
const t=(x,y,s,color=I,size=21)=>label(x,y,s,{anchor:'middle',color,size});
const ar=(x,y,u,v)=>arrow(x,y,u,v,{color:G});
const round=n=>Math.round(n*10)/10;
function at(items,x,y,k=1,h=k) {
  const X=n=>round(x+k*n),Y=n=>round(y+h*n);
  return [items].flat(Infinity).map(e=>{
    if(e.type==='arrow')return ar(X(e.x1),Y(e.y1),X(e.x2),Y(e.y2));
    if(e.type==='label')return {...e,x:X(e.x),y:Y(e.y),size:Math.min(30,e.size*Math.abs(k))};
    let i=0;
    const d=e.d.replace(/-?\d*\.?\d+/g,n=>i++%2?Y(+n):X(+n));
    if(i%2||/NaN|[^MLQCSZ0-9. ,\-]/.test(d))throw Error('Invalid pen path '+d);
    return {...e,d,width:Math.max(1.6,round(e.width*Math.sqrt(Math.abs(k))))};
  });
}
function panel(title,words,...art){return {title,words,art:art.flat(Infinity)}}
function story(cover,...frames){return {cover:[cover].flat(Infinity),frames}}
const rim=(x,y,a,b,n)=>p(seq(n,i=>{
 const u=i*2*Math.PI/n;
 return 'M'+round(x+(a-5)*Math.cos(u))+' '+round(y+(b-5)*Math.sin(u))+' L'+round(x+a*Math.cos(u))+' '+round(y+b*Math.sin(u));
}).join(' '),B,null,1.3);
const cell=(x=140,y=110,r=88)=>[o(x,y,r,r*.95,B),p(oval(x,y,r-6,r*.95-6),B,null,1.6),rim(x,y,r,r*.95,Math.ceil(r*.6))];
const nucleus=(x,y,r=28)=>[o(x,y,r,r,P),p(oval(x,y,r-5,r-5),P,null,1.5),at([p('M-15 4 C-12 -7 -6 9 -9 -5 S-6 -15 0 -14 M-9 11 Q0 7 4 12 Q10 16 12 6',P,null,1.8),
 dots([[0,-25],[-25,0],[25,0],[0,25]],2.8,I,'paper')],x,y,r/28),o(x+4,y-3,r/4,r/4,P,'blush')];
const leaf=(x,y,k=1)=>at([p('M0 0 Q-12 -59 74 -74 Q72 8 0 0Z',G,G),p('M-10 11 L56 -55 M14 -14 L15 -38 M14 -14 L40 -16 M33 -33 L34 -50 M33 -33 L52 -35',G,null,2)],x,y,k);
const membrane=(gap=0)=>seq(14,i=>10+i*20).filter(x=>Math.abs(x-140)>gap).map(x=>[
  p(`M${x-3} 85 L${x-5} 105 M${x+3} 85 L${x+2} 96 L${x+5} 105 M${x-3} 135 L${x-5} 115 M${x+3} 135 L${x+2} 124 L${x+5} 115`,Y,null,2),
  dots([[x,78],[x,142]],7,B,'pool')]);
const channel=[p('M99 64 Q112 44 128 67 Q115 111 128 154 Q110 177 99 155 Q107 112 99 64Z',G,G),p('M181 64 Q168 44 152 67 Q165 111 152 154 Q170 177 181 155 Q173 112 181 64Z',G,G)];
const {mito}=require('./organelles.cjs');
const dna=(color=B)=>[p('M15 53 C56 53 62 167 104 167 S151 53 193 53 S236 162 267 162',color,null,5),p('M15 167 C56 167 62 53 104 53 S151 167 193 167 S236 58 267 58',P,null,5),
seq(16,i=>{let x=21+i*16,h=53*Math.cos((x-15)*Math.PI/89);return [p(`M${x} ${110-h} L${x} 110`,i%2?G:Y,null,4),p(`M${x} 110 L${x} ${110+h}`,i%2?Y:G,null,4),dots([[x,110-h]],2.7,color,'paper'),dots([[x,110+h]],2.7,P,'paper')]})];
module.exports={B,G,R,Y,P,I,M,seq,p,oval,o,dots,t,ar,at,panel,story,cell,nucleus,leaf,membrane,channel,mito,dna};

