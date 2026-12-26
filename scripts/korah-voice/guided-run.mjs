// Local only. Resume by rerunning this command. Create a STOP file to drain.
import fs from 'node:fs';
import {spawn,execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {once} from 'node:events';
process.chdir(fileURLToPath(new URL('../../',import.meta.url)));
const dir='.korah-voice/guided-soft/', lock=dir+'run.pid';
const path=j=>dir+j.id+'.wav';
const stopped=()=>fs.existsSync(dir+'STOP');
const log=(...args)=>console.log(new Date().toISOString(),...args);
fs.mkdirSync(dir,{recursive:true});
if(fs.existsSync(lock)){
  try{process.kill(Number(fs.readFileSync(lock)),0)}
  catch(e){if(e.code==='ESRCH') fs.unlinkSync(lock); else throw e}
}
fs.writeFileSync(lock,String(process.pid),{flag:'wx'});
process.on('exit',()=>fs.unlinkSync(lock));
const env={...process.env,PYTHONUTF8:'1',MP3_KBPS:'96'};
execFileSync(process.execPath,['scripts/ap-lesson-build/guided-queue.mjs'],{stdio:'inherit'});
const wave=process.env.KORAH_GUIDED_SCOPE==='wave-one';
const queueFile=dir+(wave?'wave-one.json':'queue.json');
const all=JSON.parse(fs.readFileSync(queueFile));
const pending=all.filter(j=>!fs.existsSync(path(j)));
let done=all.length-pending.length, last=-1, publishing, failures=0;
function status(state){
  fs.writeFileSync(dir+'status.tmp',JSON.stringify({state,done,total:all.length,remaining:all.length-done,failures,updated:new Date()},null,2));
  fs.renameSync(dir+'status.tmp',dir+'status.json');
}
async function publish(){
  const count=done;
  if(count===last||!count)return;
  const p=spawn(process.execPath,['scripts/ap-lesson-build/guided-publish.mjs'],{env,windowsHide:true,stdio:'inherit'});
  const [code]=await once(p,'exit');
  if(code===0) last=count;
  else log('Publisher failed',code);
}
status('starting');
if(pending.length&&!stopped()){
  const fd=fs.openSync(dir+'gpu.log','a');
  const gpu=spawn('.korah-voice/index25/.venv/Scripts/python.exe',['-u','scripts/korah-voice/guided_worker.py'],{env,windowsHide:true,stdio:['pipe','pipe',fd]});
  const lines=createInterface({input:gpu.stdout})[Symbol.asyncIterator]();
  async function receive(){
    for(;;){
      const {value,done}=await lines.next();
      if(done)throw Error('GPU worker exited. See gpu.log');
      if(value.startsWith('{'))return JSON.parse(value);
    }
  }
  try{
    if(!(await receive()).ready)throw Error('GPU startup failed');
    status('rendering');
    let consecutive=0;
    const seen=new Set(all.map(j=>j.id));
    for(const j of pending){
      if(stopped())break;
      let res;
      for(const seed of [undefined,107]){
        gpu.stdin.write(JSON.stringify({...j,output:path(j),seed})+'\n');
        res=await receive();
        if(res.id!==j.id)throw Error('Unexpected GPU response');
        if(res.ok)break;
        log('Rejected',j.id,res.error);
      }
      if(res.ok){done++;consecutive=0}
      else {failures++;consecutive++}
      log(done,all.length,j.course,j.slug,j.key,res.seconds??'failed');
      status('rendering');
      if(consecutive>=3)throw Error('Three consecutive failures');
      if(wave && j===pending.at(-1)){
        for(const next of JSON.parse(fs.readFileSync(queueFile))){
          if(seen.has(next.id))continue;
          seen.add(next.id);
          all.push(next);
          if(fs.existsSync(path(next)))done++;
          else pending.push(next);
        }
      }
      if(!publishing && (last<0 || done-last>=4 || pending.length<5))
        publishing=publish().finally(()=>{publishing=null});
    }
  }finally{gpu.stdin.end();await publishing}
}
await publish();
status(stopped()?'paused':done===all.length&&last===done?'complete':'needs review');
