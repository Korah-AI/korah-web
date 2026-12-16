// Coordinates are in the same 1200-unit sketch space used by the Biology atlas.
const {p,oval,dots,t,B,G,R,Y,P,I,M,seq}=require('./atlas/pen.cjs');
const paint={blue:'pool',red:'blush',pink:'lilac',green:'fern',amber:'honey',ink:'eye',muted:'paper'};
const o=(x,y,w,h,c)=>p(oval(x,y,w,h),I,paint[c]||'paper',w>25?3.5:2.3);
const scene=(caption,...layers)=>({caption,layers:layers.map(l=>l.flat(Infinity))});
const atom=(x,y,r,s,c)=>[o(x,y,r,r,c,c),t(x,y-15,s,I,26)];
const stroke=(x,y,a,b,c=I,w=3)=>p('M'+x+' '+y+' L'+a+' '+b,c,null,w);
const pair=(x,y,c=I)=>dots([[x-9,y],[x+9,y]],4,c,c);
function shapes(){
 return [scene('Equal pulls cancel along one straight line',
  [atom(600,248,50,'C',M),...[-1,1].map(s=>atom(600+225*s,248,58,'O',R))],
  [-1,1].map(s=>[[-9,9].map(h=>stroke(600+s*50,248+h,600+s*167,248+h)),pair(600+s*225,170),pair(600+s*225,326)]),
  [t(600,382,'180°   ·   linear',G,26),p('M572 142 L416 142 L434 130 M416 142 L434 154 M628 142 L784 142 L766 130 M784 142 L766 154',B),t(600,68,'bond dipoles',B)]),
 scene('Two lone pairs leave a bent molecule',
  [atom(600,186,59,'O',R),pair(561,114),pair(639,114),t(600,52,'lone pairs',P)],
  [-1,1].map(s=>[stroke(600+s*46,222,600+s*149,302),atom(600+s*180,326,39,'H',B),p('M'+(600+s*187)+' 249 L'+(600+s*85)+' 170 L'+(600+s*107)+' 172 M'+(600+s*85)+' 170 L'+(600+s*92)+' 191',G)]),
  [t(600,320,'104.5°',G,25),p('M522 247 Q600 329 678 247',G),t(600,408,'net pull toward oxygen',P,23)])];
}
function water(x,y,a,negative){
 // A hydrogen points at anions. The oxygen points at cations.
 const u=a+(negative?Math.PI-0.912:0);
 const H=[-0.912,0.912].map(b=>[x+29*Math.cos(u+b),y+29*Math.sin(u+b)]);
 return [H.map(([i,j])=>stroke(x,y,i,j)),o(x,y,16,16,R,R),H.map(([i,j])=>o(i,j,10,10,B,B))];
}
function hydration(mg){
 const ions=mg?[328,600,872]:[415,785];
 const ion=(x,i)=>atom(x,238,44,i?'Cl−':mg?'Mg²⁺':'Na+',i?G:Y);
 const shell=(x,i)=>seq(6,j=>{let a=j*Math.PI/3;return water(x+94*Math.cos(a),238+94*Math.sin(a),a,i>0)});
 return scene(mg?'Two chlorides balance one magnesium ion':'Water turns differently around each ion',
 [ions.map(ion),t(600,48,'water orientation   ·   selected neighbors',M)],
 [shell(ions[0],0),t(ions[0],397,'O inward',R,24)],
 [t(mg?736:785,397,'H inward',B,24),ions.slice(1).map((x,i)=>shell(x,i+1))]);
}
function profile(levels){
 const multi=levels.length===5,x=multi?[305,446,584,733,896]:[305,595,896],y=levels.map(n=>405-3*n);
 const axes=[p('M245 88 L245 405 L979 405 M238 98 L245 87 L252 98 M967 398 L980 405 L967 412',I),
 t(305,45,'energy  (kJ/mol)',I,21),t(620,428,'reaction progress',I),
 seq(6,i=>[t(202,393-i*60,String(i*20),M,18),stroke(238,405-i*60,253,405-i*60,M,2)])];
 const curve=[stroke(258,y[0],305,y[0],B,4),...x.slice(1).map((z,j)=>{
 const h=(x[j]+z)/2;
 return p('M'+x[j]+' '+y[j]+' C'+h+' '+y[j]+' '+h+' '+y[j+1]+' '+z+' '+y[j+1],B,null,4)
 }),stroke(896,y.at(-1),967,y.at(-1),B,4)];
 const guides=x.map((z,i)=>[o(z,y[i],4,4,P,P),t(z,y[i]-39,String(levels[i]),P,21)]);
 function barrier(i){
 const a=x[i-1]+52,b=y[i],d=y[i-1];
 return [stroke(x[i-1],d,a+6,d,G,1.7),stroke(a,b,x[i]-9,b,G,1.7),p('M'+a+' '+d+' L'+a+' '+b+' L'+(a-6)+' '+(b+10)+' M'+a+' '+b+' L'+(a+6)+' '+(b+10),G)];
 }
 return scene(multi?'Measure each climb from its own starting level':'Compare the final energy with the starting energy',axes,[curve,guides],
 [t(821,45,multi?'barriers   '+(levels[1]-levels[0])+'  and  '+(levels[3]-levels[2]):'activation energy   '+(levels[1]-levels[0]),G,22),barrier(1),multi?barrier(3):[]]);
}

// Solve electroneutrality for [H+] instead of drawing a generic sigmoid.
function titration(weak){
 const ka=10**-4.74;
 function ph(v){
   const total=25+v,acid=2.5/total,na=.1*v/total;
   let lo=0,hi=14;
   for(let j=0;j<60;j++){
     const mid=(lo+hi)/2,h=10**(-mid);
     if(h+na>1e-14/h+acid*(weak?ka/(ka+h):1))lo=mid;else hi=mid;
   }
   return (lo+hi)/2;
 }
 const X=v=>282+16*v,Y=n=>398-22*n;
 const grid=[p('M282 74 L282 398 L944 398',I),t(323,45,'pH',B,25),t(788,446,'NaOH added (mL)',I,20),
 [0,7,14].map(n=>[t(238,Y(n)-12,String(n),M),stroke(278,Y(n),935,Y(n),M,1)]),
 [0,12.5,25,37.5].map(v=>[stroke(X(v),398,X(v),405),t(X(v),409,''+v,M,18)])];
 const volumes=[...seq(250,i=>i/10),...seq(161,i=>24.92+i/1000),...seq(150,i=>25.1+i/10)];
 const curve=p(volumes.map((v,i)=>(i?'L':'M')+X(v)+' '+Y(ph(v))).join(' '),B,null,4);
 const point=(v,c)=>[stroke(X(v),397,X(v),Y(ph(v)),c,1.5),o(X(v),Y(ph(v)),6,6,c,c)];
 return scene(weak?'Halfway to equivalence, pH is close to pKa':'Equal moles of strong acid and base at 25 mL',
 grid,[curve,point(12.5,Ycolor),t(467,weak?257:303,'pH '+ph(12.5).toFixed(2),Ycolor,21)],
 [t(824,weak?216:265,'pH '+ph(25).toFixed(2),G,22),point(25,G),t(449,115,weak?'acetic acid':'HCl',B,25)]);
}
const Ycolor='amber';
function cells(melt){
 const vessel=(a,b)=>[p('M'+a+' 189 L'+a+' 376 Q'+a+' 390 '+(a+14)+' 390 L'+(b-14)+' 390 Q'+b+' 390 '+b+' 376 L'+b+' 189',I),
 p('M'+(a+5)+' 244 Q'+((a+b)/2)+' 224 '+(b-5)+' 244 L'+(b-5)+' 383 L'+(a+5)+' 383 Z',I,'pool',1.6)];
 const plate=(x,c)=>p('M'+(x-17)+' 151 L'+(x+17)+' 151 L'+(x+17)+' 343 L'+(x-17)+' 343 Z',I,paint[c],3);
 return scene(melt?'The power supply drives an uphill change':'Electrons travel through the wire from zinc to copper',
 [melt?vessel(267,933):[vessel(232,515),vessel(685,968)],plate(335,melt?M:Y),plate(865,melt?M:R),
 t(335,411,melt?'anode  +':'Zn anode  −',P,23),t(865,411,melt?'cathode  −':'Cu cathode  +',G,23)],
 [melt?[p('M335 151 L335 89 L576 89 M624 89 L865 89 L865 151 M576 56 L576 122 M624 70 L624 108',I),t(535,47,'+',P,26),t(668,47,'−',G,26),t(600,147,'DC supply',I)]:
 [p('M335 151 L335 93 L864 93 L864 151 M564 80 L588 93 L564 106',I),t(596,48,'electrons',I),
 p('M446 289 L446 193 Q446 174 465 174 L735 174 Q754 174 754 193 L754 289 L726 289 L726 202 L474 202 L474 289 Z',I,'fern'),t(600,130,'salt bridge',G)]],
 melt?[t(600,302,'molten NaCl',I,24),t(420,323,'Cl−',P,25),t(785,323,'Na+',G,25),seq(3,j=>[o(386+j*18,238-24*j,9,9,G,G),o(401+j*18,230-24*j,9,9,G,G)]),seq(4,j=>o(838,260+j*23,9,9,Y,Y))]:
 [t(418,319,'Zn²⁺',P,25),t(782,319,'Cu²⁺',B,25),seq(4,j=>o(841,257+j*22,8,8,R,R)),dots([[287,287],[387,276],[300,345],[282,321]],6,Y,Y)] );
}
module.exports={
 '2.7':shapes,'3.8':()=>[hydration(false),hydration(true)],
 '5.10':()=>[[20,85,40,60,10],[20,45,10,70,30]].map(profile),
 '6.2':()=>[[50,90,20],[20,100,65]].map(profile),
 '8.5':()=>[titration(false),titration(true)],'9.8':()=>[cells(false),cells(true)]
};

Object.assign(module.exports,require('../chemistry/atomic.cjs'));
const lab=require('../chemistry/lab.cjs'); Object.assign(module.exports,{'1.1':()=>[false,true].map(lab.balance),'1.4':()=>[false,true].map(lab.composition)});
Object.assign(module.exports,require('../chemistry/atlas.cjs').art);
Object.assign(module.exports,require('../chemistry/reactions.cjs'));
Object.assign(module.exports,require('../chemistry/kinetics.cjs'));
Object.assign(module.exports,require('../chemistry/heat.cjs'));
Object.assign(module.exports,require('../chemistry/equilibrium.cjs'));
Object.assign(module.exports,require('../chemistry/closeups.cjs'));
Object.assign(module.exports,require('../chemistry/acids.cjs'));
Object.assign(module.exports,require('../chemistry/energy.cjs'));
