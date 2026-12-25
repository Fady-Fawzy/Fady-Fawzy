const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(require.resolve('playwright',{paths:[process.env.PLAYWRIGHT_MODULES||'C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules',process.cwd()]}));
const url=(process.env.PORTFOLIO_URL||'http://127.0.0.1:5505').replace(/\/$/,'')+'/';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
  fs.mkdirSync('.qa/evidence-paths',{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await context.route('**/*',r=>/firebase.*compat|firestore.googleapis|formspree|script.google/.test(r.request().url())?r.abort():r.continue());
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&/shader|hydration|React error/i.test(m.text()))errors.push(m.text());});
  await page.goto(url);await page.locator('#neuralWorld[data-renderer="webgl"]').waitFor({timeout:30000});
  await page.locator('#enterNetwork').click();
  const controls=page.getByRole('group',{name:'Trace a tool in the network',exact:true});
  await controls.waitFor({timeout:2500});
  await page.waitForFunction(()=>Number(document.getElementById('neuralWorld').dataset.frames)>12);
  const previewId=await page.evaluate(()=>{const el=[...document.querySelectorAll(".neural-station-label")].find(el=>getComputedStyle(el).display!=="none"&&getComputedStyle(el).visibility==="visible");el.focus();return el.dataset.station;});
  const label=page.locator('.neural-station-label[data-station="'+previewId+'"]');
  await label.locator(".neural-label-summary").waitFor({state:"visible",timeout:2500});
  const previewBox=await label.boundingBox();
  await label.locator(".neural-label-summary").waitFor({state:"visible",timeout:2500});
  await page.mouse.move(previewBox.x+previewBox.width/2,previewBox.y+previewBox.height/2);
  await page.mouse.move(0,0);
  await label.locator(".neural-label-summary").waitFor({state:"visible",timeout:2500});
  assert.equal(await label.getAttribute('aria-describedby'),await label.locator('.neural-label-summary').getAttribute('id'));
  await page.screenshot({path:'.qa/evidence-paths/desktop-preview.png'});
  await controls.getByRole('button',{name:'Python',exact:true}).click();
  assert.equal(await controls.getByRole('button',{name:'Python',exact:true}).getAttribute('aria-pressed'),'true');
  const story=page.locator('#neuralPathStory');await story.waitFor();
  assert.deepEqual(await story.locator('[data-path-station]').evaluateAll(nodes=>nodes.map(n=>n.dataset.pathStation)),['credential-python','credential-fcc','ml-internship','project-churn']);
  assert.equal(await page.locator('.neural-station-label.is-on-path').count(),4);
  await page.waitForTimeout(1400);
  await page.screenshot({path:'.qa/evidence-paths/desktop-python.png'});
  for(const [width,height] of [[1440,1000],[1024,844],[768,844],[430,844],[390,844],[360,844],[844,390],[667,375]]) {
   await page.setViewportSize({width,height});
   for(const tool of ['Python','STM32','C++','Power BI','Verilog']) {
    await controls.getByRole('button',{name:tool,exact:true}).click();
    await page.waitForTimeout(220);
    const audit=await page.evaluate(()=>{
     const labels=[...document.querySelectorAll('.neural-station-label')].filter(n=>getComputedStyle(n).display!=='none'&&getComputedStyle(n).visibility!=='hidden').map(n=>n.getBoundingClientRect());
     const blocks=[...document.querySelectorAll('.neural-path-explorer,.neural-path-story')].filter(n=>!n.hidden).map(n=>n.getBoundingClientRect());
     const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
     return {overflow:document.documentElement.scrollWidth>innerWidth,collisions:labels.some((a,i)=>labels.slice(i+1).some(b=>overlap(a,b))),covered:labels.some(a=>blocks.some(b=>overlap(a,b))),panelsOverlap:blocks.some((a,i)=>blocks.slice(i+1).some(b=>overlap(a,b))),panelsOffscreen:blocks.some(r=>r.top<0||r.bottom>innerHeight)};
    });
    assert.deepEqual(audit,{overflow:false,collisions:false,covered:false,panelsOverlap:false,panelsOffscreen:false},tool+' at '+width+'x'+height);
   }
  }
  await page.setViewportSize({width:390,height:844});
  await controls.getByRole('button',{name:'Python',exact:true}).click();
  await page.waitForFunction(()=>[...document.querySelectorAll('.neural-station-label.is-on-path')].some(el=>getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility==='visible'),{},{timeout:8000});
  await page.waitForTimeout(1200);
  await page.screenshot({path:'.qa/evidence-paths/mobile-python.png'});
  const step=story.locator('[data-path-station="project-churn"]');await step.click();
  await page.locator('#neuralInspector').waitFor();
  assert.equal(await controls.isVisible(),false,'Covered path tools must leave the tab order while details are open');
  assert.match(await page.locator('#neuralDetailTitle').innerText(),/Churn/);
  await page.keyboard.press('Escape');await story.waitFor();
  await page.waitForFunction(()=>document.activeElement?.dataset.pathStation==='project-churn',{},{timeout:2500});
  assert.equal(await step.evaluate(el=>el===document.activeElement),true,'Path step regains keyboard focus');
  await controls.getByRole('button',{name:'Free explore',exact:true}).click();
  assert.equal(await story.count(),0);
  assert.equal(await page.locator('.neural-station-label.is-on-path').count(),0);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.activeElement?.id==='enterNetwork',{},{timeout:2500});
  assert.equal(await page.locator('#enterNetwork').evaluate(el=>el===document.activeElement),true);
  assert.deepEqual(errors,[]);
  await context.close();
  const fallback=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await fallback.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...rest){return /^webgl/.test(type)?null:original.call(this,type,...rest);};});
  await fallback.route('**/*',r=>/firebase.*compat|firestore.googleapis|formspree|script.google/.test(r.request().url())?r.abort():r.continue());
  const offline=await fallback.newPage();await offline.goto(url);
  await offline.locator('#neuralWorld[data-renderer="fallback"]').waitFor();await offline.locator('#enterNetwork').click();
  await offline.getByRole('group',{name:'Trace a tool in the network',exact:true}).getByRole('button',{name:'Python',exact:true}).click();
  await offline.locator('#neuralPathStory [data-path-station="credential-python"]').click();
  assert.match(await offline.locator('#neuralDetailTitle').innerText(),/Python/);
  console.log('PASS explicit evidence paths, progressive keyboard text, eight viewports x five tools including landscape, focus return, free exploration and WebGL fallback');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
