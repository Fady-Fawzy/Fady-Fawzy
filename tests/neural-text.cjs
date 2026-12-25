const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(require.resolve('playwright',{paths:[process.env.PLAYWRIGHT_MODULES||'C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules',process.cwd()]}));
const url=(process.env.PORTFOLIO_URL||'http://127.0.0.1:5505').replace(/\/$/,'')+'/';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  fs.mkdirSync('.qa/neural-text',{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await context.route('**/*',r=>/firebase.*compat|firestore.googleapis|formspree|script.google/.test(r.request().url())?r.abort():r.continue());
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.locator('#neuralWorld[data-renderer="webgl"]').waitFor({timeout:30000});
  await page.locator('#enterNetwork').click();
  await page.waitForFunction(()=>Number(document.getElementById('neuralWorld').dataset.frames)>=40);
  const title=page.locator('.neural-station-label:visible strong').first();
  assert.ok(await title.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=14,'Floating station titles must be readable at 14px or larger');
  assert.ok(await page.locator('.neural-station-label:visible').count()>=3,'Several nearby stations remain discoverable');
  async function audit(){
   const data=await page.locator('.neural-station-label:visible').evaluateAll(nodes=>{
    const rects=nodes.map(n=>n.getBoundingClientRect());
    return {overflow:rects.some(r=>r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight),collisions:rects.flatMap((a,i)=>rects.slice(i+1).filter(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)).length,
     labels:nodes.map(n=>({name:n.getAttribute('aria-label'),text:n.querySelector('strong').textContent,height:n.offsetHeight,font:parseFloat(getComputedStyle(n.querySelector('strong')).fontSize),minHeight:parseFloat(getComputedStyle(n).minHeight)}))};
   });
   assert.equal(data.overflow,false);assert.equal(data.collisions,0);
   for(const label of data.labels){assert.ok(label.name?.includes(label.text),'Accessible name retains the full station title');assert.ok(label.font>=14);assert.ok(label.minHeight>=44);}
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await audit();
  await page.screenshot({path:'.qa/neural-text/desktop-world.png'});
  const node=page.locator('.neural-station-label:visible').first(), id=await node.getAttribute('data-station');
  await node.focus();await page.keyboard.press('Enter');await page.locator('#neuralInspector').waitFor();
  assert.equal(await page.locator(`.neural-station-label[data-station="${id}"]`).getAttribute('aria-pressed'),'true');
  assert.ok(await page.locator('#neuralInspector p').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=11);
  await page.screenshot({path:'.qa/neural-text/desktop-detail.png'});
  await page.keyboard.press('Escape');
  for(const width of [1024,768,430,390,360]){
   await page.setViewportSize({width,height:844});await page.waitForTimeout(250);await audit();
   if(width===390)await page.screenshot({path:'.qa/neural-text/mobile-world.png'});
  }
  await page.getByRole('button',{name:'Open station directory',exact:true}).click();
  await page.locator('#neuralDirectory [data-station="project-churn"]').click();
  assert.ok(await page.locator('#neuralInspector .neural-inspector-scroll > p:not(.neural-detail-meta)').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=13);
  await page.getByRole('button',{name:'04 Serve',exact:true}).click();
  assert.match(await page.locator('.neural-stage-detail').innerText(),/FastAPI/);
  await page.screenshot({path:'.qa/neural-text/mobile-detail.png'});
  assert.deepEqual(errors,[]);
  console.log('PASS readable projected text, complete accessible names, keyboard activation, pressed state, non-overlapping labels at six widths and existing pipeline details');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
