const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(require.resolve('playwright',{paths:[process.env.PLAYWRIGHT_MODULES||'C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules',process.cwd()]}));
const url=(process.env.PORTFOLIO_URL||'http://127.0.0.1:5505').replace(/\/$/,'')+'/';
(async()=>{
  const THREE=await import('three');
  const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
    await context.route('**/*',r=>/firebase.*compat|firestore.googleapis|formspree|script.google/.test(r.request().url())?r.abort():r.continue());
    const page=await context.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|hydration|React error/i.test(m.text()))errors.push(m.text());});
    await page.goto(url);await page.locator('#neuralWorld[data-renderer="webgl"]').waitFor({timeout:30000});
    await page.locator('#enterNetwork').click();await page.getByRole('button',{name:'Show exploration controls',exact:true}).click();
    const select=page.getByLabel('Graphics quality',{exact:true});
    await select.focus();await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.querySelector('.neural-help'),{},{timeout:2500});
    await page.getByRole('button',{name:'Show exploration controls',exact:true}).click();
    await select.selectOption('cinematic');
    await page.locator('#neuralWorld[data-quality="cinematic"][data-bloom="true"][data-environment="studio"]').waitFor({timeout:30000});
    await page.getByRole('button',{name:'Got it',exact:false}).click();
    await page.waitForFunction(()=>Number(document.getElementById('neuralWorld').dataset.frames)>10);
    assert.deepEqual(errors,[], 'Shaders must compile before visual inspection');
    const collisions=await page.locator('.neural-station-label:visible').evaluateAll(nodes=>{
      const rects=nodes.filter(n=>getComputedStyle(n).visibility!=='hidden').map(n=>n.getBoundingClientRect());
      return rects.flatMap((a,i)=>rects.slice(i+1).filter(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));
    });
    assert.equal(collisions.length,0,'Projected station names must remain readable without overlapping');
    fs.mkdirSync('.qa/neural-studio',{recursive:true});
    await page.screenshot({path:'.qa/neural-studio/cinematic-world.png'});
    assert.ok(Number(await page.locator('#neuralWorld').getAttribute('data-draw-calls'))<85,'Instancing bounds real render calls including bloom');
    // Pick the actual instanced sculpture, rather than its HTML label/directory.
    await page.waitForFunction(()=>Number(document.getElementById('neuralWorld').dataset.frames)>=40);
    const telemetry=await page.locator('#neuralWorld').evaluate(el=>({...el.dataset}));
    const {buildNetwork}=await import('../src/neural/model.mjs');
    const C=require('../portfolio-content.js'), main=buildNetwork(C,C.projects).stations.find(n=>n.id==='project-churn');
    const camera=new THREE.PerspectiveCamera(46,1440/1000,.1,180);
    camera.position.set(...telemetry.camera.split(',').map(Number));camera.lookAt(new THREE.Vector3(...telemetry.position.split(',').map(Number)));camera.updateMatrixWorld();
    const screen=new THREE.Vector3(...main.position).project(camera);
    await page.mouse.click((screen.x*.5+.5)*1440,(-screen.y*.5+.5)*1000);
    await page.locator('#neuralInspector').waitFor();assert.match(await page.locator('#neuralInspector h2').innerText(),/Customer Churn/);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.screenshot({path:'.qa/neural-studio/cinematic-entry.png'});
    await page.reload();await page.locator('#neuralWorld[data-renderer="webgl"][data-quality="cinematic"]').waitFor({timeout:30000});
    await page.locator('#enterNetwork').click();await page.getByRole('button',{name:'Show exploration controls',exact:true}).click();
    assert.equal(await select.inputValue(),'cinematic','Explicit preference survives reload');
    await select.selectOption('balanced');await page.locator('#neuralWorld[data-quality="balanced"][data-bloom="false"]').waitFor({timeout:30000});
    await page.getByRole('button',{name:'Got it',exact:false}).click();
    await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Show exploration controls');
    assert.equal(await page.getByRole('button',{name:'Show exploration controls',exact:true}).evaluate(el=>el===document.activeElement),true);
    await page.getByRole('button',{name:'Open station directory',exact:true}).click();await page.locator('#neuralDirectory [data-station="project-churn"]').click();
    await page.getByRole('button',{name:'04 Serve',exact:true}).click();assert.match(await page.locator('.neural-stage-detail').innerText(),/FastAPI/);
    await page.screenshot({path:'.qa/neural-studio/selected-project.png'});
    assert.deepEqual(errors,[]);
    console.log('PASS real WebGL studio reflections, cinematic/balanced switching, persisted preference, bounded draw calls, non-overlapping labels, actual instanced-mesh picking, keyboard Escape/focus and existing ML content');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
