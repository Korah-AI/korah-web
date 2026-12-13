// Match the web voice to the selected calculus recording. Work on PCM only.
// Unsupported WAV encodings pass through without being reinterpreted.
export function matchKorah(wav, maxBytes=2700000) {
  if (wav.length < 24044 || wav.toString('ascii',12,16)!=='fmt ' ||
      wav.readUInt16LE(20)!==1 || wav.readUInt16LE(22)!==1 ||
      wav.readUInt32LE(24)!==24000 || wav.readUInt16LE(34)!==16 ||
      wav.toString('ascii',36,40)!=='data') return wav;
  // Gemini can append non-audio RIFF chunks after the declared PCM data.
  const bytes=wav.readUInt32LE(40);
  if (bytes<24000 || bytes%2 || bytes>wav.length-44) return wav;
  const x = new Float32Array(bytes/2);
  for (let i=0;i<x.length;i++) x[i]=wav.readInt16LE(44+2*i)/32768;

  // Estimate the center of voiced frames, skipping quiet and unvoiced sounds.
  // A small rate correction avoids a phase vocoder's metallic consonants.
  const pitches=[];
  for(let i=0;i+1200<=x.length;i+=2400) {
    let power=0;
    for(let j=0;j<1200;j+=3) power+=x[i+j]**2;
    if(power<0.5) continue;
    let best=power*.4, lag=0;
    for(let k=100;k<320;k+=2) {
      let r=0;
      for(let j=k;j<1200;j+=3) r+=x[i+j]*x[i+j-k];
      if(r>best) { best=r; lag=k; }
    }
    if(lag) pitches.push(24000/lag);
  }
  pitches.sort((a,b)=>a-b);
  const median=pitches.length>=6?pitches[Math.floor(pitches.length/2)]:102;
  const rate=Math.min(1,Math.max(.965,102/median));

  // Gentle broad EQ. Keep the consonants clear and leave quiet inhalations intact.
  function bell(hz,q,db) {
    const w=2*Math.PI*hz/24000, alpha=Math.sin(w)/(2*q), gain=10**(db/40);
    const norm=1+alpha/gain, b0=(1+alpha*gain)/norm, b1=-2*Math.cos(w)/norm;
    const b2=(1-alpha*gain)/norm, a2=(1-alpha/gain)/norm;
    let s1=0,s2=0;
    for(let i=0;i<x.length;i++){
      const y=b0*x[i]+s1;
      s1=b1*(x[i]-y)+s2;
      s2=b2*x[i]-a2*y;
      x[i]=y;
    }
  }
  bell(135,.8,2.4);
  bell(850,.8,-1.1);
  bell(6800,.75,1.25);

  // Extend only existing phrase breaks, never cut or replace a breath.
  const gaps=new Map();
  let quiet=0, last=0;
  for(let i=0;i+240<=x.length;i+=240){
    let power=0;
    for(let j=i;j<i+240;j++) power+=x[j]**2;
    if(power<.004) { quiet+=240; continue; }
    if(quiet>=3120 && quiet<12000 && i-quiet-last>30000) {
      let at=i-quiet+240;
      for(let j=at+1;j<i-240;j++) if(Math.abs(x[j])<Math.abs(x[at])) at=j;
      if(Math.abs(x[at])<.0005) gaps.set(Math.round(at/rate),Math.max(0,Math.min(4800,Math.round(12000-quiet/rate))));
      last=i;
    }
    quiet=0;
  }
  const length=Math.floor((x.length-1)/rate);
  const out=new Float32Array(length+[...gaps.values()].reduce((a,b)=>a+b,0));
  if(out.length*2+44>maxBytes) return wav;
  let pos=0, peak=0, sum=0, count=0;
  for(let i=0;i<length;i++){
    pos+=gaps.get(i)||0;
    const at=i*rate, j=Math.floor(at), t=at-j;
    const a=x[j-1]??x[j], b=x[j], c=x[j+1], d=x[j+2]??c;
    out[pos++]=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  }
  for(let i=0;i+1200<=out.length;i+=1200){
    let power=0;
    for(let j=i;j<i+1200;j++) power+=out[j]**2;
    if(power>1200*.018**2){sum+=power;count+=1200;}
  }
  if(!count) return wav;
  for(const sample of out) peak=Math.max(peak,Math.abs(sample));
  const gain=Math.min(1.25,.101/Math.sqrt(sum/count),.93/peak);
  const result=Buffer.alloc(44+out.length*2);
  wav.copy(result,0,0,44);
  result.writeUInt32LE(result.length-8,4);
  result.writeUInt32LE(result.length-44,40);
  for(let i=0;i<out.length;i++) result.writeInt16LE(Math.round(out[i]*gain*32768),44+i*2);
  return result;
}
