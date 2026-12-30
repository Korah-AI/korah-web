const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root='http://127.0.0.1:8094';
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const phone of [false,true]){
 const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},reducedMotion:phone?'reduce':'no-preference'});
 page.setDefaultTimeout(6000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.stack));
 await page.addInitScript(dark=>localStorage.setItem('korah_theme',dark?'dark':'light'),phone);
 await page.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort());
 await page.route('**/api/ap/lesson',r=>r.fulfill({json:{criteria:[{criterion:'Explanation',met:true,evidence:'Test'}],feedback:'Test',outcome:'understood'}}));
 await page.goto(root+'/review');
 await page.waitForFunction(()=>document.querySelectorAll('.play').length===4);
 const links=await page.locator('.play').evaluateAll(els=>els.map(el=>el.href));
 for(const url of links){
 const p=new URL(url).searchParams;
 const lesson=require('../../korah-bot/ap/data/'+p.get('course')+'/lessons/'+p.get('lesson')+'.json');
 await page.goto(url);
 await page.waitForFunction(title=>document.querySelector('#lpTitle').textContent===title,lesson.title);
 const click=sel=>page.locator(sel).evaluate(el=>el.click());
 await click('#lpStartBtn');
 await click('#lpReplay');
 for(const [i,b] of lesson.beats.entries()){
 const box='.lb-answer[data-beat="'+i+'"] ';
 if(b.answer?.mode==='choice'){
 const sel=k=>box+'.lp-option[data-k="'+k+'"]';
 await click(sel((b.answer.answerIndex+1)%4));
 assert(await page.locator(box+'.is-wrong').count());
 await click(sel(b.answer.answerIndex));
 assert(await page.locator(box+'.is-right').count());
 }else if(b.answer?.mode==='open'){
 await page.locator(box+'textarea').fill('Checking a written response.');
 await click(box+'.lp-submit');
 await page.waitForSelector(box+'.is-met',{state:'attached'});
 }
 if(i<lesson.beats.length-1)await click('#lpNext');
 }
 assert.equal(await page.locator('.katex-error').count(),0);
 console.log(phone?'phone':'desktop',lesson.slug,'passed');
 }
 assert.deepEqual(errors,[]);
 await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

