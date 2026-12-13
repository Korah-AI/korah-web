// Generates reusable stroke paths and standalone specimen sheets.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../..'),dir=path.join(root,'biology-preview/Handwriting');
fs.mkdirSync(dir,{recursive:true});
const source=fs.readFileSync(path.join(root,'korah-bot/ap/js/sketch-pen.js'),'utf8');
const original=Object.fromEntries([...source.split('const ns')[0].matchAll(/([a-z]):'([^']+)'/gi)].map(m=>[m[1],m[2]]));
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
 const width=style.width*(1+rand()*.06), tilt=style.tilt+rand()*.067, height=1+rand()*.048;
 const bow=rand()*.38, bend=rand()*.31, rise=rand()*.37, angle=rand()*.058;
 let x=0,y=0,right=0,prev=null,d='';
 function point(u,v,extra=0){
   right=Math.max(right,u);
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
       const t=.5+rand()*.14;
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
 return {d:d.trim(),advance:fmt((nominal+style.space+(s===1&&c===c.toUpperCase()?1:0)+rand()*.27)*width),weight:fmt(style.weight*(1+rand()*.063))};
}
const faces=styles.map((style,s)=>({name:style.name,glyphs:Object.fromEntries([...alphabet+alphabet.toLowerCase()].map(c=>[c,Array.from({length:5},(_,k)=>make(style,s,c,k))]))}));
for(const f of faces)for(const g of Object.values(f.glyphs))if(new Set(g.map(t=>t.d)).size!==5)throw Error('duplicate');
fs.writeFileSync(dir+'/strokes.json',JSON.stringify(faces));

