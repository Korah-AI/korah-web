// Generates reusable stroke paths and standalone specimen sheets.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../..'),dir=path.join(root,'ap-media/biology-preview/Handwriting');
fs.mkdirSync(dir,{recursive:true});
const original = {
 a:'M6 5C1 1 -1 12 3 10Q5 9 6 4L6 10',
 b:'M1 0L1 10M1 8C4 0 10 6 4 10Q2 11 1 9',
 c:'M6 5C2 1 -2 13 6 9',
 d:'M6 5C1 1 -1 12 3 10Q5 9 6 5L7 0L6 10',
 e:'M1 7C9 7 6 2 3 4C0 6 0 12 6 9',
 f:'M5 1Q2 -2 2 5L1 12M0 5L5 4',
 g:'M6 5C2 1 -1 11 3 9Q5 8 6 4C6 10 6 15 1 12',
 h:'M1 0L1 10Q3 3 5 4Q7 4 6 10',
 i:'M2 4L1.5 10M2 1l.1 .2',
 j:'M3 4Q4 15 0 12M3 1l.1 .2',
 k:'M1 0L1 10M6 4L1 7L6 10',
 l:'M2 0Q1 8 1.5 10',
 m:'M1 4L1 10Q3 0 5 5L5 10Q7 1 9 5L9 10',
 n:'M1 4L1 10Q3 3 5 4Q7 4 6 10',
 o:'M4 4C0 3 0 11 4 10C7 10 8 4 4 4',
 p:'M1 4L1 13M1 6C5 0 10 8 2 9',
 q:'M6 5C2 1 -1 11 3 10Q5 9 6 4L6 13',
 r:'M1 4L1 10Q2 4 5 4',
 s:'M6 4C1 3 0 6 4 7S6 11 1 10',
 t:'M3 1Q1 12 5 9M0 5L5 4',
 u:'M1 4Q0 11 3 10Q5 9 6 4L6 10',
 v:'M1 4L3 10Q5 7 6 4',
 w:'M1 4L2 10L5 5L7 10L10 4',
 x:'M1 4L6 10M6 4L1 10',
 y:'M1 4Q1 14 6 4Q5 14 1 13',
 z:'M1 4H6L1 10L6 10',
 A:'M0 10L4 0L8 10M2 6H6', B:'M1 10L1 0C8 -1 9 4 1 5C10 4 9 11 1 10',
 C:'M8 1C0 -4 -3 14 8 9', D:'M1 10L1 0C10 0 10 10 1 10',
 E:'M7 0H1V10H7M1 5H6', F:'M1 10V0H7M1 5H6',
 G:'M8 1C0 -4 -3 14 8 9V5H5',H:'M1 0L1 10M8 0V10M1 5L8 5',
 I:'M1 0H5M3 0V10M1 10H5',J:'M2 0H7M6 0Q7 14 0 9',
 K:'M1 0V10M8 0L1 5L8 10',L:'M1 0V10H7',M:'M1 10V0L5 7L10 0V10',
 N:'M1 10V0L8 10V0',O:'M5 0C-1 -1 -1 11 5 10C10 10 11 0 5 0',
 P:'M1 10V0C10 -1 9 6 1 6',Q:'M5 0C-1 -1 -1 11 5 10C10 10 11 0 5 0M6 7L10 11',
 R:'M1 10V0C10 -1 9 6 1 5L8 10',S:'M7 1C2 -2 -2 3 4 5S8 12 1 9',
 T:'M0 0H8M4 0L4 10',U:'M1 0C0 14 9 14 8 0',V:'M0 0L4 10L8 0',
 W:'M0 0L2 10L6 3L9 10L12 0',X:'M1 0L8 10M8 0L1 10',Y:'M0 0L4 5L8 0M4 5V10',Z:'M1 0H8L1 10H8'
};
const round={
 a:'M6 4Q3 2 1 5C-1 11 6 12 6 6L6 3Q6 11 7 10',
 b:'M1 0Q.5 6 1 10M1 7C2 1 8 2 7 7C7 10 2 12 1 8',
 c:'M6.5 4Q5 2 2 4C-1 7 1 13 6.5 9',
 d:'M6 5C1 -1 -2 11 4 10Q7 10 7 4L7 0L7 10',
 e:'M1 6.5Q7 7 7 6C7 2 1 2 1 6.5Q1 12 7 9',
 g:'M6 5C2 0 -2 9 3 10Q6 10 6 5L6 3L6 10Q6 15 1 12',
 h:'M1 0L1 10L1 7C1 2 7 2 7 6L7 10',
 l:'M1 0L1 8Q1 10 3 10',
 m:'M1 3V10M1 6C1 2 5.5 2 5.5 6V10M5.5 6C6 2 10 2 10 6V10',
 n:'M1 3V10M1 6C2 2 7 2 7 6V10',
 o:'M4 3C-.5 3 -.5 10 4 10C8.5 10 8.5 3 4 3',
 p:'M1 3V13M1 6C2 1 8 3 7 7Q6 12 1 9',
 r:'M1 3V10M1 7Q2 3 5 3',
 s:'M6 4C2 2 -1 5 3 6Q8 7 6 9Q4 11 1 9',
 t:'M2 1V8Q2 11 5 9M0 4H5',
 u:'M1 3V7Q1 12 6 9L7 7V3L7 10',
 y:'M1 3Q0 12 6 9L7 3L7 10Q6 14 2 13',
 A:'M0 10Q3 -1 4 .5Q5 -1 8 10M1.5 6H6.5',
 M:'M1 10L1 1Q1 -1 2 1L5 7L9 1Q10 -1 10 2L10 10',
 W:'M0 0Q2 14 4 9L6 3L8 9Q10 13 12 0'
};
const script={
 a:'M6 5C4 1 0 6 1 9Q2 12 6 4Q5 12 8 9',
 b:'M1 9C1 -3 6 -2 4 2L1 7C9 -1 8 11 2 10L1 8',
 c:'M5 6C7 0 0 5 1 9Q2 12 7 8',
 d:'M6 5C4 1 -1 9 2 10Q5 10 7 0Q5 12 8 9',
 e:'M0 8Q7 6 5 4C4 2 0 6 1 9Q2 12 7 8',
 f:'M0 7C6 1 5 -2 3 1Q1 5 2 13C5 13 3 8 1 7L6 6',
 g:'M6 5C2 1 -1 10 2 10Q4 10 6 4C6 16 0 15 2 12L8 8',
 h:'M0 8C6 0 4 -2 2 1L1 10Q7 -1 6 8Q5 11 8 9',
 i:'M1 5Q0 12 4 9M2 2L2 2.3',
 j:'M3 5C3 16 -2 14 0 12L5 8M3 2L3 2.2',
 k:'M1 0L1 10M1 8C7 0 8 6 2 7Q5 11 7 9',
 l:'M0 8C7 -2 2 -2 1 3Q0 12 4 9',
 m:'M1 4L1 10Q5 0 5 6L5 10Q10 0 9 7Q8 11 11 9',
 n:'M1 4L1 10Q6 0 6 6Q5 12 8 9',
 o:'M5 4C0 3 -1 12 4 10C7 9 6 3 4 4Q4 7 7 6',
 p:'M0 7L2 4L1 13M2 7C9 -2 7 12 2 9L7 10',
 q:'M6 5C0 1 -1 16 6 5L6 13L8 11',
 r:'M0 8Q4 3 2 4Q1 5 5 5Q3 11 6 9',
 s:'M0 8L4 4C3 6 8 10 2 10L1 9',
 t:'M3 1Q0 14 6 8M0 5L6 4',
 u:'M1 4Q0 15 6 4Q5 12 8 9',
 v:'M1 4Q1 11 3 10Q6 8 6 4Q6 7 8 6',
 w:'M1 4Q1 15 5 5Q6 16 10 4Q10 7 12 6',
 x:'M0 5Q3 3 4 8Q5 11 7 9M6 4L1 10',
 y:'M1 4Q0 14 6 4C6 15 0 15 2 12L8 8',
 z:'M1 5Q9 2 4 7C10 8 3 16 2 13L8 9',
 A:'M0 10Q7 -3 7 1Q6 11 9 9M1 7L8 6',
 I:'M0 2Q7 -2 6 1L3 1Q4 12 0 10Q0 9 6 10',
 L:'M0 8C8 0 4 -2 2 1L1 9Q0 10 2 9Q5 11 8 9',
 T:'M0 2Q0 0 4 1L9 0M5 1Q3 11 5 10',
 H:'M0 2Q4 -2 2 4L1 10M9 0Q6 12 10 9M0 6L9 5'
};
const print={
 a:'M1 5C2 2 6 3 6 6V10M6 6C-1 5 0 13 6 9',
 l:'M1 0L1 10L3 10',t:'M2 1L2 10M0 4H5',
 g:'M6 5Q2 2 1 6Q0 12 6 8L6 4L6 12L2 13',
 r:'M1 4V10M1 7L3 4H5',m:'M1 4V10M1 6L4 4L5 5V10M5 6L8 4L9 5V10',
 n:'M1 4V10M1 6Q6 1 6 5L6 10',
 A:'M0 10L4 0L8 10M1 7L7 6',G:'M8 1Q1 -3 1 5Q1 12 8 9V6H5'
};
const styles=[
 {name:'Round marker',set:round,width:1.03,tilt:.025,weight:1.09,space:1.9},
 {name:'Quick script',set:script,width:.98,tilt:.23,weight:.81,space:.86},
 {name:'Field notes',set:print,width:.84,tilt:.075,weight:.9,space:2.15}
];
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const fmt=v=>+v.toFixed(2);
function make(style,s,c,k){
 let seed=(c.charCodeAt()*8137+s*7531+k*47827)>>>0;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5)*2;
 const src=style.set[c]||original[c];
 const width=style.width*(1+rand()*.06), tilt=style.tilt+rand()*.084, height=1+rand()*.048;
 const bow=rand()*.49, bend=rand()*.39, rise=rand()*.37, angle=rand()*.058;
 let x=0,y=0,d='';
 function point(u,v,extra=0){

   const t=Math.sin(v*.314);
   return [fmt(u*width+(10-v)*tilt+bow*t+rand()*(.115+extra)),fmt((v-10)*height+10+rise+angle*(u-3)+bend*Math.sin(u*.56)+rand()*(.13+extra))].join(' ');
 }
 for(const [,op,arg] of src.matchAll(/([a-z])([^a-z]*)/gi)){
   let a=arg.trim().split(/\s+/).map(Number),cmd=op;
   if(op==='H'){a.push(y);cmd='L'}
   if(op==='V'){a.unshift(x);cmd='L'}
   if(op==='l'){a=[x+a[0],y+a[1]];cmd='L'}
   if(op==='L'||cmd==='L'){
     if(Math.hypot(a[0]-x,a[1]-y)>3){
       const t=.5+rand()*.18;
       d+='Q'+point(x*(1-t)+a[0]*t,y*(1-t)+a[1]*t,.27)+' ';
       cmd='';
     }
   }
   d+=cmd;
   for(let i=0;i<a.length;i+=2){
     x=a[i];y=a[i+1];
     const end=i===a.length-2;
     const pt=point(x,y,end?0:.28);
     d+=pt+' ';
   }
 }
 const nominal=({a:7,b:7,c:6.5,d:7,e:7,f:5,g:7,h:7,i:3,j:4,k:6.5,l:3,m:10,n:7,o:7,p:7,q:7,r:5,s:6,t:5,u:7,v:6,w:10,x:6,y:6,z:6,
 A:8,B:8,C:8,D:8,E:7,F:7,G:8,H:8,I:5,J:7,K:8,L:7,M:10,N:8,O:9,P:8,Q:10,R:8,S:7,T:8,U:8,V:8,W:12,X:8,Y:8,Z:8})[c];
 return {d:d.trim(),advance:fmt((nominal+style.space+(s===1&&c===c.toUpperCase()?1:0)+rand()*.27)*width),weight:fmt(style.weight*(1+rand()*.078))};
}
const faces=styles.map((style,s)=>({name:style.name,glyphs:Object.fromEntries([...alphabet+alphabet.toLowerCase()].map(c=>[c,Array.from({length:5},(_,k)=>make(style,s,c,k))]))}));
for(const f of faces)for(const g of Object.values(f.glyphs))if(new Set(g.map(t=>t.d)).size!==5)throw Error('duplicate');
fs.writeFileSync(dir+'/strokes.json',JSON.stringify(faces));

function ink(f,str,x,y,size,start=0,col='#6834bc',limit=1100){
 let n=0,seen={},body='';
 for(const c of str){
   if(c===' '){n+=4.8;continue}
   if(!f.glyphs[c])continue;
   const k=seen[c]??((c.charCodeAt(0)*3+start)%5);
   seen[c]=(k+1)%5;
   const g=f.glyphs[c][k];
   body+='<path transform="translate('+fmt(n)+' 0)" stroke-width="'+g.weight+'" d="'+g.d+'"/>';
   n+=g.advance;
 }
 return '<g transform="translate('+x+' '+y+') scale('+Math.min(size/10,limit/n)+')" fill="none" stroke="'+col+'" stroke-linecap="round" stroke-linejoin="round">'+body+'</g>';
}
function label(t,x,y,size=18,color='#392451',weight=600){
 return '<text x="'+x+'" y="'+y+'" font-family="Segoe UI, Arial" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'">'+t+'</text>'
}
function page(h,body){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="'+h+'" viewBox="0 0 1320 '+h+'"><defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="#e6dece"/></pattern></defs><rect width="100%" height="100%" fill="#fffcf5"/><rect width="100%" height="100%" fill="url(#dots)"/>'+body+'</svg>';
}
function badge(x,y){
 return '<rect x="'+x+'" y="'+y+'" width="32" height="32" rx="8" fill="#7638d8"/>'+label('2',x+10,y+23,20,'white');
}
let compare=label('KORAH    /    AP BIOLOGY                                        SECTION HEADINGS',48,47,17,'#725d84')+label('Handwriting studies',46,105,46);
faces.forEach((f,s)=>{
 const num='0'+(s+1),y=146+s*218;
 compare+='<path d="M48 '+y+'H1272" stroke="#d5cbdc"/>'+label(num,48,y+52,21,'#7436cb')+label(f.name,94,y+52,24);
 compare+=badge(50,y+102)+ink(f,'A polar molecule',96,y+102,28,s)+ink(f,'A polar molecule',510,y+37,48,s,'#6934b9',730)+ink(f,'Hydrogen bonds hold water together',510,y+127,26,3,'#36234f',755);
 let b=label('KORAH     /     HANDWRITING     +     '+num,50,46,16,'#785d93')+label(f.name,48,103,45)+badge(52,149)+ink(f,'A polar molecule',100,149,28,s)+ink(f,'Water sticks together',590,115,39,3,'#6636b7',655);
 for(let block=0;block<2;block++){
   const base=237+block*415;
   b+=label(block?'LOWERCASE':'UPPERCASE',50,base,16,'#725d84')+label('FIVE VARIATIONS',1113,base,15,'#725d84');
   for(let k=0;k<5;k++){
     const yy=base+35+69*k;
     b+='<path d="M86 '+(yy+31)+'H1270" stroke="#e2dbeb"/>'+label('0'+(k+1),48,yy+23,15,'#947fa7');
     [...(block?alphabet.toLowerCase():alphabet)].forEach((c,j)=>{
       const g=f.glyphs[c][k],scale=3.2;
       b+='<path transform="translate('+fmt(109+45.5*j-g.advance*scale/2)+' '+yy+') scale('+scale+')" d="'+g.d+'" stroke="'+(block?'#6934bc':'#352050')+'" stroke-width="'+g.weight+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
     })
   }
 }
 b+=label('REPEATED LETTERS',50,1071,16,'#725d84')+ink(f,'cellulose   membrane   little   oxygen   molecules',48,1102,31,4,'#6636b7',1210);
 fs.writeFileSync(dir+'/'+num+'.svg',page(1180,b));
});
fs.writeFileSync(dir+'/Compare.svg',page(805,compare));
fs.writeFileSync(dir+'/index.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Korah handwriting studies</title>
<style>body{max-width:1320px;margin:auto;background:#efeaf5;color:#33234f;font:600 16px system-ui}img{display:block;width:100%;margin:18px 0;border-radius:12px}header{padding:20px;background:white;border-radius:12px}input,button{font:inherit;padding:12px;color:inherit;border:1px solid #cfc0ed;border-radius:8px}input{width:64%}button{background:#6d32bd;color:white;cursor:pointer}svg{width:100%}a{color:inherit}</style>
<img src="Compare.svg" alt="Comparison of three handwritten lesson titles">
<header><input aria-label="Try a heading" value="A polar molecule" maxlength="48" spellcheck="false"> <button>Rewrite</button><div></div>Use A–Z and spaces. Select a plate below to zoom in.</header>
`+faces.map((f,i)=>'<a href="0'+(i+1)+'.svg"><img src="0'+(i+1)+'.svg" alt="'+f.name+'"></a>').join('')+
'<script>const fmt=v=>+v.toFixed(2);const faces='+JSON.stringify(faces)+';'+ink.toString()+`
let k=0;const input=document.querySelector("input");function render(){
document.querySelector("div").innerHTML='<svg viewBox="0 0 1200 225">'+faces.map((f,i)=>'<text x="0" y="'+(50+72*i)+'" fill="#32234d">'+f.name+'</text>'+ink(f,input.value,180,15+72*i,33,k,"#6936bc",990)).join("")+'</svg>'}
input.oninput=render;document.querySelector("button").onclick=()=>{k=(k+1)%5;render()};render()</script>`);
