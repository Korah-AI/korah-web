// Reusable biological motifs. Positions are lesson board units. The same
// colors identify oxygen and hydrogen at both scales in the water lesson.
const {path,label,arrow}=require('./helpers.cjs');
function ring(x,y,r) {
  return `M${x-r} ${y} a${r} ${r} 0 1 0 ${2*r} 0 a${r} ${r} 0 1 0 ${-2*r} 0Z`;
}
const plot=(d,color,fill,width=3)=>path(d,{color,width,...(fill?{fill}:{} )});
function hydration(cx,anion){
  const O=[],H=[],bonds=[],attractions=[];
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    const offset=anion?133:96;
    const x=cx+offset*Math.cos(a),y=250+offset*Math.sin(a);
    O.push(ring(x,y,17));
    // One O–H vector points directly toward Cl−. The oxygen end faces Na+.
    for(const turn of anion?[180,76]:[-52,52]){
      const b=a+turn*Math.PI/180;
      const u=Math.round(x+33*Math.cos(b)),v=Math.round(y+33*Math.sin(b));
      H.push(ring(u,v,10));
      bonds.push(`M${x} ${y} L${u} ${v}`);
    }
    for(let j=0;j<3;j++) attractions.push(ring(cx+Math.cos(a)*(61+8*j),250+Math.sin(a)*(61+8*j),1.6));
  }
  return [plot(bonds.join(' '),'ink',null,4),path(O.join(' '),{fill:'red',paint:'blush',width:2.5}),
    path(H.join(' '),{fill:'blue',paint:'pool',width:2}),plot(attractions.join(' '),'teal','teal',1.8)];
}
function iceNetwork(){
  const pts=new Map(),edges=new Set();
  // Adjacent hexagons share edges, unlike three separate molecular rings.
  for(const [x,y] of [[829,192],[931,192],[880,280]]){
    const corners=Array.from({length:6},(_,i)=>[x+[0,51,51,0,-51,-51][i],y+[-59,-29,29,59,29,-29][i]]);
    corners.forEach((p,i)=>{
      pts.set(p.join(','),p);
      const q=corners[(i+1)%6];
      const [first,last]=[p,q].sort();
      edges.add('M'+first.join(' ')+'L'+last.join(' '));
    });
  }
  return [plot([...edges].join(' '),'teal',null,3),path([...pts.values()].map(([x,y])=>ring(x,y,10)).join(' '),{color:'blue',fill:'blue',paint:'pool',width:2})];
}
const thermal={
 sun:plot(ring(872,109,30)+' M872 62v-13 M872 156v13 M825 109h-13 M919 109h13 M905 76l11 -11 M839 76l-11 -11 M839 142l-11 11 M905 142l11 11','amber','amber',4),
 pondheat:plot('M772 203 q22 -10 44 0 t44 0 t44 0 t44 0 t44 0 M807 225 q22 -10 44 0 t44 0 t44 0 M829 247 q22 -10 44 0 t44 0','blue',null,4),
 skin:plot('M811 470 Q845 454 877 470 T956 470 L956 504 Q918 518 877 503 T811 503 Z','pink','pink'),
 sweat:plot('M865 451 C836 451 852 423 866 406 C873 424 896 451 865 451Z','blue','blue'),
 steam:arrow(883,414,913,361,{width:3}),
};
const fronds={
 duck:plot('M960 280 C893 326 833 244 886 214 C918 198 967 227 960 280Z M962 282 C1014 299 1075 242 1032 208 C995 188 953 241 962 282Z M951 244 C909 215 927 159 969 167 C995 176 994 218 966 240 Z','green','green'),
 veins:plot('M957 275 Q915 247 884 231 M965 276 Q996 243 1025 223 M960 240 L962 179 M932 257l-11 -26 M986 253l9 -26 M960 276 C951 331 978 365 963 416 M935 269 q-12 51 -1 99 M989 262 q12 52 0 99','green',null,2.5),
 waves:plot('M855 294 q43 -9 97 0 t108 0 M863 312h39 M1003 318h44','blue',null,2),
 dl:label(960,443,'duckweed',{anchor:'middle',size:27,color:'green'}),
};
function twistedDNA(){
  const line=sign=>Array.from({length:101},(_,i)=>[330+i*5.4,616+sign*44*Math.sin(i*Math.PI/25)]);
  const a=line(1),b=line(-1);
  const curve=pts=>'M'+pts.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join(' L');
  return {
    rungs:plot(a.map(([x,y],i)=>i%4?'':`M${x} ${y} L${x} ${b[i][1]}`).join(' '),'muted',null,2),
    strandone:plot(curve(a),'blue',null,9),
    strandtwo:plot(curve(b),'teal',null,9),
    over:plot(curve(a.slice(20,31))+' '+curve(a.slice(70,81)),'blue',null,9),
  };
}
function globin(x,y,color){
  return plot(`M${x-71} ${y} c-9 -40 44 -70 75 -52 c43 -16 83 21 61 58 c4 59 -62 58 -80 44 q-61 17 -56 -50Z m20 -16 q13 -27 48 -5 t43 -7 q20 40 -15 32 t-35 23 q-48 -7 -26 -23`,color,color);
}
module.exports={hydration,iceNetwork,thermal,fronds,twistedDNA,globin,ring};
