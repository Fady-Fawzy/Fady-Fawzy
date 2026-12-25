const assert = require('node:assert/strict');
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PLAYWRIGHT_MODULES || 'C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules', process.cwd()] }));
const url = process.env.PORTFOLIO_URL || 'http://127.0.0.1:5505';
(async () => {
 const browser = await chromium.launch({headless:true});
 try {
   const page = await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}), errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error'&&/hydration|hydrating|React error/i.test(m.text())) errors.push(m.text());});
   await page.route('**/*',r=>/firebase.*compat|firestore.googleapis|formspree|script.google/.test(r.request().url())?r.abort():r.continue());
   await page.goto(url.replace(/\/$/, '') + '/');
   assert.equal(await page.locator('#root[data-framework="react"]').count(),1,'React owns the public root');
   await page.locator('#root[data-ready="true"]').waitFor();
   assert.equal(await page.locator('script[src$="app.js"],script[src$="workbench.js"]').count(),0,'Legacy DOM renderer is not loaded');
   assert.equal(await page.locator('[data-project]').count(),7);
   assert.equal(await page.locator('[data-credential]').count(),6);
   await page.locator('[data-stage="3"]').click();
   assert.equal(await page.locator('.pipeline-sheet').getAttribute('data-stage-index'),'3');
   await page.locator('[data-filter="software"]').click();
   assert.equal(await page.locator('[data-project]:visible').count(),2);
   await page.locator('#evidenceControls [data-trail="python"]').click();
   await page.locator('#evidenceTrail a[href="#project-churn"]').click();
   assert.equal(await page.locator('#project-churn').isVisible(),true);
   for(const id of ['atr','ml','python','fcc','depi','depi-leader']) {
     await page.locator(`[data-credential="${id}"]`).click();
     await page.waitForFunction(()=>document.getElementById('certificateImage').naturalWidth>0);
     await page.keyboard.press('Escape');
   }
   const errorPage=await browser.newPage();
   await errorPage.route('**/*',route=>/firebase.*compat|firestore.googleapis|formspree|script.google|\/certificates\/atr\.webp$/.test(route.request().url())?route.abort():route.continue());
   await errorPage.goto(url.replace(/\/$/, '') + '/');
   await errorPage.locator('[data-credential="atr"]').click();
   await errorPage.locator('#credentialDialog').getByText('Preview couldn’t load. Open the original artwork below.').waitFor();
   assert.match(await errorPage.locator('#certificateOriginal').getAttribute('href'),/atr-original\.png$/);
   await errorPage.locator('#certificateNext').click();
   await errorPage.waitForFunction(()=>document.getElementById('certificateImage').naturalWidth>0);
   await errorPage.locator('.viewer-load-status').waitFor({state:'hidden'});
   await errorPage.close();
   for(const width of [1440,1280,1024,768,430,390,360]) {
     await page.setViewportSize({width,height:900});
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'No overflow '+width);
   }
   assert.deepEqual(errors,[]);
   console.log('PASS React ownership, hydration/runtime, filters/evidence, pipeline, six certificates/error recovery and seven viewport widths');
   if(process.env.CHECK_STATIC==='1') {
     const fallback=await browser.newPage({javaScriptEnabled:false}); await fallback.goto(url.replace(/\/$/, '') + '/');
     assert.match(await fallback.locator('#hero').innerText(),/Aspiring Machine Learning Engineer/);
     assert.equal(await fallback.locator('#credentialShelf img').count(),6);
     assert.equal(await fallback.locator('#projectList article').count(),7);
     assert.equal(await fallback.locator('#enterNetwork').isVisible(),false);
     assert.equal(await fallback.locator('.neural-opening a[href="#projects"]').isVisible(),true);
     const assetLinks=await fallback.locator('#credentialShelf a.certificate-trigger').evaluateAll(a=>a.map(n=>n.href));
     for(const href of assetLinks) assert.equal((await fallback.request.get(href)).status(),200);
     assert.equal((await fallback.request.get(url.replace(/\/$/,'')+'/portal_fady_9x2k.html')).status(),200);
     console.log('PASS built static HTML, six original downloads and admin entry under deployment base');
   }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
