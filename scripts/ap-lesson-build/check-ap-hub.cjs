// Exercise the regular AP hub and catalog locally without a Firebase account.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { COURSES } = require('../../korah-bot/ap/js/mcq-bank.js');
const base = 'http://127.0.0.1:' + (process.env.KORAH_PREVIEW_PORT || 8095);

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    await page.route('**/*', r => r.request().url().startsWith(base+'/') ? r.continue() : r.abort());
    let count = 0;
    for (const {slug} of COURSES) {
      await page.goto(base+'/ap/home.html#'+slug);
      const link = page.locator('#lessonsLink');
      await link.waitFor({state:'visible'});
      const url = await link.evaluate(a => a.href);
      assert.equal(url, base+'/ap/lessons.html?course='+slug);
      await page.goto(url);
      // Call the same catalog entry point as the sign-in callback.
      await page.evaluate(async () => (await import('./js/lesson-catalog.js')).renderCatalog({guest:true}));
      const cards = await page.locator('.lc-card').evaluateAll(nodes => nodes.map(a=>a.href));
      const dir = base+'/ap/data/'+slug+'/lessons/';
      const {lessons} = await (await page.request.get(dir+'index.json')).json();
      assert.ok(lessons.length);
      assert.deepEqual(cards, lessons.map(l=>base+'/ap/lesson.html?course='+slug+'&lesson='+l.slug));
      const first = await (await page.request.get(dir+lessons[0].slug+'.json')).json();
      assert.ok((await page.request.head(dir+first.beats[0].audio.url)).ok(),slug);
      count += cards.length;
    }
    console.log(COURSES.length,'AP hub links and audio samples checked,',count,'lesson links');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
