const { chromium } = require('playwright');
const fs=require('node:fs'),path=require('node:path');
const site=path.resolve(__dirname,'../../korah-bot');
const out=path.resolve(__dirname,'../../ap-media/illustrated-plates');
const html=`<!DOCTYPE html><html lang="en" data-theme="light">
<meta charset="utf-8">
<link rel="stylesheet" href="/ap/vendor/katex/katex.min.css">
<script src="/ap/vendor/katex/katex.min.js"></script>
<link rel="stylesheet" href="/ap/css/ap.css">
<link rel="stylesheet" href="/ap/css/lessons.css">
<style>
html,body{height:auto!important;overflow:visible!important;background:#f4f1fb;color:#2e224f;margin:0;font:16px "Segoe UI",sans-serif}
main{padding:32px 40px;width:1320px;box-sizing:border-box}
header{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #d9cfeb;padding-bottom:16px}
header svg{width:72px;height:72px}
h1{font-size:38px;letter-spacing:-1px;margin:3px 0;font-weight:700}
small{font-size:14px;font-weight:700;letter-spacing:2px;color:#7036c1}
h2{display:flex;align-items:center;gap:14px;font-size:26px;letter-spacing:-.4px;margin:26px 0 14px}
b{background:#7036c1;color:white;border-radius:10px;padding:6px 12px;font-size:20px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.frame{border-radius:16px;border:1px solid #d7cce8;overflow:hidden;background:#fffefa;position:relative}
.label{padding:12px 18px;font-weight:600;color:#675881;font-size:16px}
.label em{font-style:normal;color:#7036c1;padding-right:10px}
.frame.big{grid-column:1/-1}
.label{display:flex;align-items:baseline;gap:4px}
.label em{white-space:nowrap}
.frame .lp-board{border:0;border-radius:0;min-height:0;padding:0;width:1200px;margin:auto}
.frame .lb-section{width:100%;align-self:stretch}
.lb-guide,.lb-pointer,.lb-cue{display:none!important}
</style>
<main><header><div><small>KORAH &nbsp; / &nbsp; UNIT 1 &nbsp; / &nbsp; ILLUSTRATION REVIEW</small><h1></h1></div><div id="logo"></div></header></main>`;
const config={
 'ap-environmental-science':['AP Environmental Science'],
 'ap-physics-c-mechanics':['AP Physics C · Mechanics'],
 'ap-physics-2':['AP Physics 2'],
 'ap-psychology':['AP Psychology'],
 'ap-us-government':['AP U.S. Government and Politics'],
 'ap-us-history':['AP U.S. History'],
 'ap-biology': ['AP Biology',['hook','surface'],['hook','hook']],
 'ap-precalculus':['AP Precalculus',['model','transfer',.48,.76],['model','transfer',.32,.70]],
 'ap-physics-1':['AP Physics 1',['route','vectors',.48,.79],['clock','brake',.22,.58]],
};
async function render(browser,course,unit){
 const dir=path.join(site,'ap/data',course,'lessons'), idx=require(path.join(dir,'index.json'));
 const lessons=(unit?idx.lessons.filter(r=>r.unit+(course==='ap-physics-2'?8:0)===unit):idx.lessons.slice(0,2)).map(r=>require(path.join(dir,r.slug+'.json')));
 if(!lessons.length)throw Error('No lessons for unit '+unit);
 const page=await browser.newPage({viewport:{width:1320,height:1000},deviceScaleFactor:unit?1:1.5});
 await page.route('**/*', async route=>{
   const rel=new URL(route.request().url()).pathname;
   if(rel==='/')return route.fulfill({body:html,contentType:'text/html'});
   const file=path.resolve(site,'.'+rel);
   if(!file.startsWith(site+path.sep)||!fs.existsSync(file))return route.abort();
   return route.fulfill({path:file});
 });
 await page.goto('http://plate.test/');
 const info=await page.evaluate(async({lessons,settings,unit})=>{
  const {prepareBoard,createBoard}=await import('/ap/js/lesson-board.js');
  const {korahFrame}=await import('/ap/js/korah-motion.js');
  document.querySelector('#logo').innerHTML=korahFrame('happy',.3);
  document.querySelector('h1').textContent=settings[0];
  if(unit)document.querySelector('small').textContent='KORAH   /   '+(settings[0]==='AP U.S. History'?'PERIOD ':'UNIT ')+unit+'   /   ILLUSTRATION REVIEW';
  const add=(parent,tag,cls='',text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el};
  const info=[];
  for(const [i,l] of lessons.entries()){
    const art=l.beats.filter(b=>b.draw.filter(d=>['path','line','arrow','ellipse','dot','axes'].includes(d.el.type)).length>=3);
    const [id,transfer,start=.32,mid=.65]=unit?[art[0]?.id,art[1]?.id]:settings[i+1];
    const main=document.querySelector('main'),title=add(main,'h2');
    add(title,'b','',l.topic);title.append(l.title);
    const grid=add(main,'div','grid');
    for(const [j,f] of (unit?[1,1]:[start,mid,1,1]).entries()){
      if(unit){
        const col=document.createElement('div');
        col.className='frame';
        grid.append(col);
        const b=art[j];
        if(!b)throw Error(l.slug+' missing second illustrated scene');
        add(col,'div','label',b.title);
        const wrap=add(col,'div'), root=add(wrap,'div','lp-board');
        await prepareBoard(root,l);
        const board=createBoard(root);
        board.addPart(board.newSection(),b.draw,b.cues).finish();
        await document.fonts.ready;
        const scale=wrap.clientWidth/1200;
        wrap.style.height=Math.ceil(root.offsetHeight*scale)+'px';
        root.style.transformOrigin='0 0';root.style.transform='scale('+scale+')';
        continue;
      }
      const part=l.beats.find(b=>b.id===(j===3?transfer:id));
      if(!part)throw Error('Missing beat in '+l.slug);
      const card=add(grid,'section',j>=2?'frame big':'frame');
      const label=add(card,'div','label');
      add(label,'em','',['01   Opening','02   Development','03   Completed board','04   Second scene'][j]);label.append(part.title||'');
      const wrap=add(card,'div'), root=add(wrap,'div','lp-board');
      await prepareBoard(root,l);
      if(!root.classList.contains('lb-sketch'))throw Error('missing sketch');
      const board=createBoard(root),sec=board.newSection();
      const handle=board.addPart(sec,part.draw,part.cues);
      await document.fonts.ready;
      const {durationMs,wordStartsMs}=part.audio;
      handle.update(f*durationMs,wordStartsMs,durationMs);
      if(j>=2)handle.finish();
      const scale=Math.min(1,wrap.clientWidth/1200);
      wrap.style.height=Math.ceil(root.offsetHeight*scale)+'px';
      root.style.transformOrigin='0 0';root.style.transform='scale('+scale+')';
      if(j>=2)info.push([part.id,part.title,root.offsetHeight]);
    }
  }
  return info;
 },{lessons,settings:config[course],unit});
 console.log(course,info);
 await page.locator('main').screenshot({path:path.join(out,course+(unit?'-unit-'+unit:'-pilot')+'.png'),animations:'disabled',timeout:30000});
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const arg of process.argv.slice(2)){
  const [course,unit]=arg.split(':');
  await render(browser,course,Number(unit));
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});


