// Exercise the live local lesson library, including open-answer submission with a mock grader.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {LESSON_EXPANSION}=require('../../korah-bot/ap/js/lesson-format.js');
const fs=require('fs');
const base='http://127.0.0.1:8095';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:960},reducedMotion:mobile?'reduce':'no-preference'});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));
 p.setDefaultTimeout(10000);
 await p.addInitScript(dark=>localStorage.setItem('korah_theme',dark?'dark':'light'),mobile);
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 await p.route('**/api/ap/lesson',r=>r.fulfill({json:{criteria:[{criterion:'Practice',met:true,evidence:'Simulated'}],feedback:'Simulated grade',outcome:'understood'}}));
 const click=s=>p.locator(s).first().evaluate(e=>e.click());
 for(const c of process.argv.length>2?process.argv.slice(2):LESSON_EXPANSION){
 const dir='korah-bot/ap/data/'+c+'/lessons/';
 const rows=JSON.parse(fs.readFileSync(dir+'index.json')).lessons;
 await p.goto(base+'/?'+c);
 await p.waitForSelector('.play');
 assert.equal(await p.locator('.play').count(),rows.length);
 await click('.entry button');await p.waitForSelector('.sheet:nth-of-type(2) svg');
 await p.waitForFunction(()=>[...document.querySelectorAll('.sheet')].every(e=>e.offsetHeight>60));
 assert.equal(await p.locator('.katex-error').count(),0);
 if(!mobile)await p.screenshot({path:'.korah-voice/review-'+c+'.png'});
 await click('#close');await click('.entry button:last-child');await p.waitForSelector('#plate p');
 if(rows[0].voiced){
   await p.locator('#plate audio').first().evaluate(a=>{a.muted=true;return a.play()});
   await p.waitForFunction(()=>document.querySelector('#plate audio').currentTime>0);
 }
 await click('#close');
 await p.waitForFunction(()=>[...document.querySelectorAll('#plate audio')].every(a=>a.paused));
 const row=rows[mobile?rows.length-1:0],l=JSON.parse(fs.readFileSync(dir+row.slug+'.json'));
 await p.goto(base+'/ap/_lesson-test.html?course='+c+'&lesson='+l.slug);
 await p.waitForFunction(t=>document.querySelector('#lpTitle').textContent===t,l.title);
 await click('#lpStartBtn');await click('#lpReplay');
 for(const [i,b] of l.beats.entries()){
  const sel='.lb-answer[data-beat="'+i+'"] ';
  if(b.answer?.mode==='choice'){
    await click(sel+'.lp-option[data-k="'+((b.answer.answerIndex+1)%4)+'"]');
    assert.equal(await p.locator(sel+'.is-wrong').count(),1);
    await click(sel+'.lp-option[data-k="'+b.answer.answerIndex+'"]');
    assert.equal(await p.locator(sel+'.is-right').count(),1);
  }else if(b.answer?.mode==='open'){
    await p.locator(sel+'textarea').fill('Testing the interface');
    await click(sel+'.lp-submit');
    await p.waitForSelector(sel+'.is-met',{state:'attached'});
  }
  if(i<l.beats.length-1)await click('#lpNext');
 }
 assert.equal(await p.locator('.katex-error').count(),0);
 assert.deepEqual(errors,[]);
 console.log(mobile?'phone':'desktop',c,rows.length,l.topic,'OK');
 }
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
