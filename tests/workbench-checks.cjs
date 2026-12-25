// Neural field replaces the previous two-dimensional opening sketch.
const assert = require('node:assert/strict');
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PLAYWRIGHT_MODULES || 'C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules', process.cwd()] }));
const fixture = require('./firebase-fixture.cjs');
const url = (process.env.PORTFOLIO_URL || 'http://127.0.0.1:5505').replace(/\/$/, '')+'/';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  const context=await browser.newContext({reducedMotion:'reduce',viewport:{width:1440,height:1000}});
  await context.route('**/*',r=>/firebase.*compat|firestore.googleapis|formspree|script.google/.test(r.request().url())?r.abort():r.continue());
  await context.addInitScript(fixture);
  // This suite tests content/keyboard/fallback integration; real rendering has its own suite.
  await context.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return /^webgl/.test(type)?null:original.call(this,type,...args);};});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelectorAll('[data-project]').length===8);
  await page.locator('#neuralWorld[data-renderer="fallback"]').waitFor();
  await page.locator('[data-filter="software"]').click();
  await page.locator('#enterNetwork').click();
  await page.getByRole('button',{name:'Show exploration controls',exact:true}).click();
  await page.getByRole('button',{name:'Got it',exact:false}).focus();
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Show exploration controls',{},{timeout:1500});
  await page.getByRole('button',{name:'Open station directory',exact:true}).click();
  assert.equal(await page.locator('#neuralDirectory button[data-station]').count(),23);
  await page.locator('#neuralDirectory button[data-station="project-churn"]').click();
  await page.getByRole('button',{name:'04 Serve',exact:true}).click();
  assert.match(await page.locator('#neuralInspector').innerText(),/FastAPI/);
  await page.getByRole('button',{name:'Continue in the portfolio',exact:false}).click();
  await page.locator('#project-churn').waitFor({state:'visible'});
  assert.equal(await page.locator('.pipeline-sheet').getAttribute('data-stage-index'),'3');
  await page.evaluate(async()=>{window.__cloud.projects.archivedChurn={schemaVersion:2,canonicalId:'churn',title:'Customer Churn Prediction System',archived:true};await window.PortfolioApp.refresh();});
  await page.waitForFunction(()=>!document.querySelector('[data-project="churn"]'));
  await page.locator('#enterNetwork').click();
  await page.getByRole('button',{name:'Open station directory',exact:true}).click();
  assert.equal(await page.locator('#neuralDirectory [data-station="project-churn"]').count(),0);
  assert.equal(await page.locator('#neuralDirectory [data-station="project-custom"]').count(),1);
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  assert.equal(await page.locator('.sketch-outputs a').first().getAttribute('href'),'#projects');
  assert.deepEqual(errors,[]);
  await context.close();
  if(process.env.CHECK_STATIC==='1') {
   const fallback=await browser.newPage({javaScriptEnabled:false});await fallback.goto(url);
   assert.equal(await fallback.locator('#enterNetwork').isVisible(),false);
   assert.equal(await fallback.locator('.neural-opening a[href="#projects"]').isVisible(),true);
   assert.equal(await fallback.locator('#credentialShelf img').count(),6);
  }
  console.log('PASS neural stations: current cloud records, keyboard selection, real pipeline handoff, filtered/archived fallback and no-WebGL content');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
