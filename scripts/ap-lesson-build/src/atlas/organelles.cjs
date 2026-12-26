// One continuous inner membrane encloses the matrix. The folds remain
// connected to the intermembrane space. The chloroplast stacks are internal.
const {path,label}=require('../helpers.cjs');
const line=(d,color='ink',width=2.5,paint)=>path(d,{color,width,...(paint?{paint,fill:color}:{})});
const oval=(x,y,a,b=a)=>`M${x-a} ${y} C${x-a} ${y-b*1.33} ${x+a} ${y-b*1.33} ${x+a} ${y} C${x+a} ${y+b*1.33} ${x-a} ${y+b*1.33} ${x-a} ${y} Z`;
const spot=(x,y,r,c)=>line(oval(x,y,r),'ink',1.5,c);
const ring=(x,y)=>[line(oval(x,y,14,9),'pink',2),line(`M${x-11} ${y-5} `+'Q'+x+' '+(y+7)+' '+(x+10)+' '+(y-5),'pink',1.6)];
const outer=line('M12 116 C5 52 73 13 139 46 C181 68 204 36 251 68 C292 99 254 183 186 186 C146 189 137 172 96 184 C46 198 14 164 12 116 Z','ink',3,'honey');
const inner=line('M22 115 C18 74 46 53 69 50 C88 49 53 104 69 113 C86 124 85 48 107 49 C125 50 96 96 117 100 C135 106 124 49 146 62 C158 71 138 113 153 116 C169 118 160 69 181 68 C200 66 181 103 197 103 C212 103 201 66 224 69 C271 75 267 124 233 154 C215 170 229 119 212 117 C193 115 214 173 186 175 C159 177 190 129 172 128 C150 128 163 178 145 168 C128 158 150 123 130 120 C111 119 128 166 108 171 C87 180 113 133 94 130 C77 128 83 178 62 171 Q26 160 22 115Z','ink',2.6,'blush');
const matrix=[ring(45,128),...[[54,96],[83,148],[96,107],[119,111],[145,128],[184,119],[221,101],[241,109],[172,90]].map(([x,y])=>spot(x,y,2.6,'eye'))].flat();
const rotors=[74,93,110].map((y,i)=>line(`M${160-i*2} ${y} L${167-i*2} ${y} `+oval(170-i*2,y,2.7),'ink',1.7,'violet'));
const mito=[outer,inner,...matrix,...rotors];
const envelope=[line(oval(140,110,132,83),'ink',3,'fern'),line(oval(140,110,123,74),'green',2.4,'paper')];
const lamella=[line('M44 94 Q135 110 238 95 L238 101 Q140 119 44 100Z M47 128 Q151 114 233 131 L232 137 Q152 121 47 134Z','green',1.7,'fern')];
function stack(x,bottom,n,w){
 const disks=[];
 for(let i=0;i<n;i++){
  const y=bottom-i*11;
  disks.push(line(`M${x-w} ${y} C${x-w} ${y+9} ${x+w} ${y+9} ${x+w} ${y} L${x+w} ${y-6} L${x-w} ${y-6}Z`,'ink',1.7,'fern'),
  line(oval(x,y-6,w,5),'green',1.5,'pool'));
 }
 return disks;
}
const grana=[stack(63,129,4,23),stack(138,146,7,28),stack(212,132,5,23)].flat();
const stroma=[...ring(101,66),line(oval(178,155,15,8),'amber',1.8,'blush'),...[[82,81],[94,132],[108,145],[168,60],[183,83],[177,118],[242,114]].map(([x,y])=>spot(x,y,2.5,'eye'))];
const chloroplast=[...envelope,...lamella,...grana,...stroma];
module.exports={mito,chloroplast};

