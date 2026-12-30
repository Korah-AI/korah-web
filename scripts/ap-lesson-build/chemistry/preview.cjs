process.chdir(require('path').join(__dirname,'../../..'));
const fs=require('fs'),ap='korah-bot/ap/',dir=ap+'data/ap-chemistry/lessons/';
const samples=require('../../../'+dir+'index.json').lessons.flatMap(l=>{
 const data=require('../../../'+dir+l.slug+'.json');
 return [{topic:l.topic,title:l.title,parts:[data.beats.find(b=>b.id==='model'),data.beats.find(b=>b.id==='first'),data.beats.find(b=>b.id==='compare'),data.beats.find(b=>b.id==='check-two').reveal]}];
});
if(samples.length!==91)throw Error(samples.length);
const fonts=fs.readFileSync(ap+'vendor/katex/katex.min.css','utf8').replace(/url\(fonts\/([^)]+)\)/g,(_,f)=>'url(data:font/woff2;base64,'+fs.readFileSync(ap+'vendor/katex/fonts/'+f).toString('base64')+')');
const css=fonts+fs.readFileSync(ap+'css/lessons.css','utf8').replace('../sketch/round-marker.woff2','data:font/woff2;base64,'+fs.readFileSync(ap+'sketch/round-marker.woff2').toString('base64'));
const js=require('../../../node_modules/bio-art/node_modules/esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
import {createBoard,prepareBoard} from './korah-bot/ap/js/lesson-board.js';
(async()=>{
const $=id=>document.getElementById(id),root=$('root'),pick=$('pick'),mode=$('mode');
await prepareBoard(root,{course:'ap-chemistry'});
const board=createBoard(root); await document.fonts.ready;
let h,scene,frame,ms=0,playing=false;
samples.forEach(l=>pick.add(new Option(l.topic+'   '+l.title)));
function halt(){cancelAnimationFrame(frame);playing=false;$('play').textContent='Draw'}
function seek(time){
 ms=time;h.update(ms,scene.audio.wordStartsMs,scene.audio.durationMs);
 $('slider').value=ms;
 const i=scene.audio.wordStartsMs.findLastIndex(s=>s<=ms);
 const list=scene.say.split(' ');
 $('words').replaceChildren(...list.map((w,k)=>{const el=document.createElement('span');el.textContent=w+' ';if(i===k&&playing)el.className='current';return el}));
}
function show(){
 halt();h?.reset();root.querySelectorAll('svg.lb-section').forEach(n=>n.remove());
 scene=samples[pick.selectedIndex].parts[mode.selectedIndex];
 h=board.addPart(board.newSection(),scene.draw,scene.cues);
 $('slider').max=scene.audio.durationMs;seek(scene.audio.durationMs);h.finish();
}
pick.onchange=mode.onchange=show;
$('prev').onclick=()=>{pick.selectedIndex=(pick.selectedIndex+samples.length-1)%samples.length;show()};
$('next').onclick=()=>{pick.selectedIndex=(pick.selectedIndex+1)%samples.length;show()};
$('slider').oninput=()=>{halt();h.reset();seek(+$('slider').value)};
$('play').onclick=()=>{
 if(playing)return halt();
 if(ms>=scene.audio.durationMs){h.reset();ms=0}
 const start=performance.now()-ms;
 playing=true;$('play').textContent='Pause';
 function tick(now){seek(Math.min(scene.audio.durationMs,now-start));if(ms<scene.audio.durationMs)frame=requestAnimationFrame(tick);else halt()}
 frame=requestAnimationFrame(tick);
};
show();
})();`},bundle:true,format:'iife',write:false,minify:true}).outputFiles[0].text;
fs.mkdirSync('ap-media/chemistry-preview',{recursive:true});
fs.writeFileSync('ap-media/chemistry-preview/Chemistry.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Korah • Chemistry sketchbook</title><style>${css}
body{background:#f1eef8;color:#32204f;font:17px/1.5 system-ui;margin:3vw auto;width:94%;max-width:1180px}header,footer{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:18px 0}strong{margin-right:auto}button,select{padding:10px 16px;background:white;border:1px solid #ddd2ee;border-radius:12px;color:#482773;font:600 15px system-ui;cursor:pointer;max-width:100%}#play{background:#6332b0;color:white;min-width:95px}#root{padding:24px 0;border-radius:20px;position:relative;display:flex;flex-direction:column;height:auto;min-height:0}#slider{flex:1;accent-color:#6332b0}#words{max-width:850px;margin:20px auto}.current{color:#6526c7;background:#e3d3fc}
</style><header><strong>KORAH &nbsp; / &nbsp; AP Chemistry</strong><select id="pick" aria-label="Topic"></select><select id="mode" aria-label="Scene"><option>Drawing 1</option><option>Worked example 1</option><option>Drawing 2</option><option>Worked example 2</option></select></header><div class="lp-board" id="root"></div><footer><button id="play">Draw</button><input type="range" id="slider" min="0" aria-label="Animation position"><button id="prev">Previous</button><button id="next">Next</button></footer><div id="words"></div><script>${fs.readFileSync(ap+'vendor/katex/katex.min.js','utf8')}</script><script>const samples=${JSON.stringify(samples)};${js}</script></html><!--${fs.readFileSync(ap+'vendor/katex/LICENSE','utf8')}-->`);

