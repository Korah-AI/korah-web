
const h = require('../src/helpers.cjs');
const {graph} = require('../src/calculus-pen.cjs');
const colors = ['blue', 'pink', 'teal', 'green', 'amber', 'green'];
const label = (x, y, text, color = 'ink', size = 22) =>
  h.label(x, y, String(text), {anchor: 'middle', color, size});
const line = (x1, y1, x2, y2, color = 'ink', width = 3) => h.line(x1,y1,x2,y2,{color,width});
const oval = (cx, cy, r, color, soft = true) => h.ellipse(cx,cy,r,r,{color,fill:color,soft,width:2.5});
const dots = (x,y,color) => h.dot(x,y,{color});
const arrow = (x1,y1,x2,y2) => h.arrow(x1,y1,x2,y2,{color:'teal'});
const round = n => Math.round(n * 1000) / 1000;

function niceCeil(x) {
  const base = 10 ** Math.floor(Math.log10(x || 1));
  return base * Math.ceil(x / base);
}
function axes(xName,yName,xs,ys) {
  const loX = Math.min(...xs);
  const hiX = Math.max(...xs);
  const loY = Math.min(0,...ys);
  const hiY = niceCeil(Math.max(0,...ys));
  return graph(loX,hiX === loX ? loX + 1 : hiX,loY,hiY === loY ? loY + 1 : hiY,xName,yName);
}
function series(fields,caption){
 const [xn,yn,raw,target]=fields;
 const curves=raw.split('/').map(s=>s.split(';').map(p=>p.split(',').map(Number)));
 const all=curves.flat(),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 const a=Math.min(...xs),b=Math.max(...xs),lo=Math.min(0,...ys),hi=Math.max(0,...ys);
 const X=x=>round(290+620*(x-a)/(b-a||1)),Y=y=>round(384-263*(y-lo)/(hi-lo||1));
 const frame=[line(290,103,290,384),line(290,384,935,384),label(457,45,yn,'teal',22),label(600,444,xn,'blue',21)];
 frame.unshift(h.path(Array.from({length:9},(_,i)=>'M'+(290+77.5*i)+' 121 L'+(290+77.5*i)+' 384').join(' ')+Array.from({length:5},(_,i)=>'M290 '+(121+i*65.75)+' L910 '+(121+i*65.75)).join(' '),{color:'muted',width:.6}));
 const end=all[Number(target??all.length-1)];
 for(const v of new Set([lo,hi,0,end[1]])){
  if(v!==end[1]&&Math.abs(Y(v)-Y(end[1]))<25)continue;
  frame.push(line(281,Y(v),290,Y(v)),label(224,Y(v)-11,v,'ink',18));
 }
 if(lo<0&&hi>0)frame.push(line(290,Y(0),910,Y(0),'muted',1));
 for(const v of new Set([a,b,end[0]])){
   if(v!==end[0]&&Math.abs(X(v)-X(end[0]))<60)continue;
   frame.push(line(X(v),384,X(v),392),label(X(v),399,v,'ink',19));
 }
 const marks=curves.flatMap((ps,i)=>[h.path(ps.map(([x,y],j)=>(j?'L':'M')+X(x)+' '+Y(y)).join(' '),{color:colors[i],width:3}),...ps.map(([x,y])=>dots(X(x),Y(y),colors[i]))]);
 const [x,y]=end;
 const guides=[];
 if(X(x)>290)guides.push(line(290,Y(y),X(x),Y(y),'green',2));
 if(Y(y)<384)guides.push(line(X(x),384,X(x),Y(y),'green',2));
 return {caption,layers:[frame,marks,[oval(X(x),Y(y),7,'pink'),...guides]]};
}
const {at,seq,p,oval:ovalPath}=require('../src/atlas/pen.cjs');
const {fill,ink,disk,ball,story}=require('./lab.cjs');
const {glass,flask,mol}=require('./atlas.cjs');
const paints=['pool','blush','lilac','fern','honey','coral'];
function bars(fields,caption){
 const [title,raw,target]=fields;
 const data=raw.split(';').map(s=>[s.slice(0,s.lastIndexOf(':')),Number(s.slice(s.lastIndexOf(':')+1))]);
 const nums=data.map(d=>d[1]),low=Math.min(...nums,0),high=Math.max(...nums,0);
 const Y=n=>round(364-226*(n-low)/(high-low||1));
 const k=Number(target??data.length-1),n=data.length,w=Math.min(122,434/n);
 const xs=data.map((_,i)=>n===1?600:352+(496/(n-1))*i);
 const frame=[label(600,44,title,'ink',24),line(244,391,244,110),line(244,Y(0),962,Y(0)),
   ...seq(5,i=>[line(235,138+i*56.5,244,138+i*56.5),...(i%2?[]:[label(193,127+i*56.5,Number((high-i*(high-low)/4).toPrecision(3)),'muted',18)])]).flat()];
 const marks=data.flatMap(([name,value],i)=>{
   const x=xs[i],a=x-w/2,b=x+w/2,y=Y(value),base=Y(0),up=Math.min(y,base),down=Math.max(y,base);
   return [fill(`M${a} ${down} L${a} ${up} L${b} ${up} L${b} ${down} Z`,paints[i%6],2.8),
   ...(down-up>21?[ink(`M${a+8} ${up+7} L${a+8} ${down-8}`,2,'muted'),seq(3,j=>ink(`M${b-8-j*8} ${down-13} L${b-14-j*8} ${down-5}`,1.7))].flat():[]),
   label(x,401,name,'ink',Math.min(21,Math.max(16,240/name.length))),
   label(x,up-35,value,colors[i%6],21)];
 });
 const x=xs[k],y=Math.min(Y(nums[k]),Y(0));
 return {caption,layers:[frame,marks,[arrow(x+98,y-47,x+w/2-5,y+3),ink(`M${x-47} 438 Q${x} 434 ${x+47} 439`,3,'teal')]]};
}
function particles(fields,caption){
 const tokens=fields.map(raw=>raw.split(';'));
 const names=[...new Set(tokens.flatMap(([, ...groups])=>groups.map(g=>g.split(':')[0])))];
 function draw(parts,x){
   const [title,...groups]=parts;
   const atoms=groups.flatMap(g=>{let [s,n]=g.split(':');return seq(+n,()=>s)});
   const cols=Math.min(4,Math.ceil(Math.sqrt(atoms.length*1.4))), rows=Math.ceil(atoms.length/cols);
   const r=Math.min(30,119/rows);
   const body=atoms.flatMap((s,i)=>{
     const a=x+((i%cols)-(cols-1)/2)*83,b=252+(Math.floor(i/cols)-(rows-1)/2)*(230/rows)+Math.sin(i*3.8)*7;
     if(['H₂O','CO₂','H₂','O₂','N₂','I₂','NH₃'].includes(s))return mol(s,a-(/₂$/.test(s)&&s!=='CO₂'?11:0),b,.68,i*.31);
     return [disk(a,b,r,r,paints[names.indexOf(s)%6]),label(a,b-11,s,'ink',s.length>4?15:18)];
   });
   return [[fill(`M${x-180} 96 L${x+180} 96 L${x+169} 370 Q${x+158} 408 ${x-158} 385 L${x-180} 96 Z`,'paper'),
   disk(x,96,181,14,'pool'),ink(`M${x-162} 122 L${x-157} 227 M${x+158} 233 L${x+155} 334`,3,'muted'),label(x,419,title,'teal')],body];
 }
 const a=draw(tokens[0],tokens.length===1?600:337);
 if(tokens.length===1)return {caption,layers:[a[0],a[1],[arrow(843,203,776,229)]]};
 const b=draw(tokens[1],863);
 return {caption,layers:[[...a[0],...b[0]],a[1],[...b[1],arrow(534,257,661,250)]]};
}
function levels(fields, caption) {
  const [quantity,raw] = fields;
  const data = raw.split(';').map(s=>s.split(':'));
  const xs = data.map((_,i)=>330+(540/(data.length-1||1))*i);
  const hi = Math.max(...data.map(([,value])=>Number(value)));
  const lo = Math.min(...data.map(([,value])=>Number(value)));
  const y = value => 365 - 215*(Number(value)-lo)/(hi-lo||1);
  const ruler = [line(205,397,205,84),label(600,47,quantity,'teal')];
  const shelves = data.flatMap(([name,value],i)=>[
    line(xs[i]-68,y(value),xs[i]+68,y(value),colors[i%colors.length],4),
    label(xs[i],y(value)-37,name,'ink',21),label(xs[i],y(value)+13,value,colors[i%colors.length],20),
  ]);
  const tracing = data.slice(1).map(([,value],i)=>arrow(xs[i]+72,y(data[i][1]),xs[i+1]-69,y(value)));
  return {caption,layers:[ruler,shelves,tracing.length?tracing:[dots(xs[0],y(data[0][1]),'pink')]]};
}

function molecule(fields, caption) {
  const [central,raw,extra] = fields;
  const cx=600,cy=252;
  const ligands = raw.split(';').map(s=>s.split(','));
  const bonds = [];
  const atoms = [];
  for (const [ax,ay,s,order='1'] of ligands) {
    const x = Number(ax), y = Number(ay);
    const length = Math.hypot(x,y);
    const dx = x/length, dy = y/length;
    const color = s === 'O' ? 'pink' : s === 'N' ? 'green' : s === 'Cl' || s === 'F' ? 'teal' : 'blue';
    for (let i=0;i<Number(order);i++) {
      const offset = 9*(i-(Number(order)-1)/2);
      bonds.push(line(cx+dx*37-dy*offset,cy+dy*37+dx*offset,cx+x-dx*25-dy*offset,cy+y-dy*25+dx*offset,'ink',3));
    }
    atoms.push(oval(cx+x,cy+y,30,color),label(cx+x,cy+y-14,s,'ink',24));
  }
  const markings = (extra||'').split(';').filter(Boolean).flatMap(s=>{
    const [x,y,labelText] = s.split(',');
    if (labelText==='pair') return [dots(cx+Number(x)-6,cy+Number(y),'green'),dots(cx+Number(x)+6,cy+Number(y),'green')];
    return [label(cx+Number(x),cy+Number(y),labelText,'teal',19)];
  });
  return {caption,layers:[[oval(cx,cy,40,'green'),label(cx,cy-17,central,'ink',27)],bonds,[...atoms,...markings]]};
}

function shells(fields, caption) {
  const [name,raw,ion] = fields;
  const radii = [69,113,153,180].slice(0,raw.split(',').length);
  const cx=515,cy=254;
  const rings = radii.map(r=>h.ellipse(cx,cy,r,r,{color:'blue',width:2}));
  const electrons = raw.split(',').flatMap((num,i)=>Array.from({length:Number(num)},(_,j)=>{
    const angle=(j/Number(num))*2*Math.PI + i*0.18;
    return dots(round(cx+radii[i]*Math.sin(angle)),round(cy-radii[i]*Math.cos(angle)),i===radii.length-1?'pink':'blue');
  }));
  return {caption,layers:[[oval(cx,cy,34,'green'),label(cx,cy-13,name,'ink')],rings,[...electrons,label(805,223,ion,'teal')]]};
}

function reaction(fields, caption) {
  const [before,after,condition] = fields;
  function formula(x,y,s,color) {
    return h.math(x,y,s,{anchor:'middle',color,size:s.length>55?24:s.length>32?28:35,w:400});
  }
  const left = formula(320,193,before,'blue');
  const right = formula(880,193,after,'teal');
  return {caption,layers:[[left,label(320,270,'before','ink')],[arrow(499,215,698,215),label(600,135,condition,'green')],[right,label(880,270,'after','ink')]]};
}
const parsers = {series,bars,particles,levels,molecule,shells,reaction};
function from(s, caption) {
  const [kind,...fields] = s.split('|');
  if (!parsers[kind]) throw Error('Unknown chemistry scene ' + kind);
  return parsers[kind](fields,caption);
}

module.exports = {from,axes,label,line,oval,arrow};
