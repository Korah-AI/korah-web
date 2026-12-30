const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../../../korah-bot');
const dir=path.join(root,'ap/data/ap-environmental-science/lessons');
const rows=require(path.join(dir,'index.json')).lessons;
const out=path.resolve(__dirname,'../../../.korah-voice/env-review');
const html='<!DOCTYPE html><html data-theme="light"><link href="/ap/css/ap.css" rel="stylesheet"><link href="/ap/css/lessons.css" rel="stylesheet"><style>body{width:1280px;height:auto!important;overflow:visible!important;margin:0;background:white}main{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:20px;}section{overflow:hidden;position:relative;background:#fffdf7;border:1px solid #efeaf5;border-radius:12px;}h3{font:600 19px Segoe UI;margin:10px 18px;color:#6530b7}.lp-board{width:1200px;min-height:0;border:0;padding:0!important;margin:0!important}.lb-section{width:100%}.lb-guide,.lb-pointer,.lb-cue{display:none!important}</style><main></main></html>';
fs.mkdirSync(out,{recursive:true});
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
const page=await browser.newPage({viewport:{width:1280,height:960}});
await page.route('**/*',r=>{
 const rel=new URL(r.request().url()).pathname;
 if(rel==='/')return r.fulfill({body:html,contentType:'text/html'});
 const file=path.resolve(root,'.'+rel);
 return file.startsWith(root+path.sep)&&fs.existsSync(file)?r.fulfill({path:file}):r.abort();
});
for(const n of process.argv.slice(2).map(Number)){
 await page.goto('http://env.test/');
 await page.evaluate(async lessons=>{
 const {prepareBoard,createBoard}=await import('/ap/js/lesson-board.js');
 for(const l of lessons) for(const id of ['trace','field']){
  const col=document.createElement('section'),wrap=document.createElement('div'),root=document.createElement('div');
  col.innerHTML='<h3>'+l.topic+' '+l.title+'</h3>';document.querySelector('main').append(col);
  col.append(wrap);wrap.append(root);root.className='lp-board';
  await prepareBoard(root,l);
  const board=createBoard(root),part=l.beats.find(b=>b.id===id);
  board.addPart(board.newSection(),part.draw,part.cues).finish();
  await document.fonts.ready;
  const scale=wrap.clientWidth/1200;
  wrap.style.height=Math.ceil(root.offsetHeight*scale)+'px';root.style.transformOrigin='0 0';root.style.transform='scale('+scale+')';
 }
 },rows.filter(r=>r.unit===n).map(r=>require(path.join(dir,r.slug+'.json'))));
 await page.locator('main').screenshot({path:path.join(out,'environment-'+n+'.png'),animations:'disabled'});
 console.log('captured',n);
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
