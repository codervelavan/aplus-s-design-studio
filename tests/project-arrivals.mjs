import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1024,height:768}});
await page.addInitScript(()=>sessionStorage.setItem('as-visited','1'));
  await page.goto(process.env.SITE_URL || 'http://127.0.0.1:8001/');
await page.waitForSelector('#drawing-title');
await page.evaluate(()=>document.fonts.ready);
const cards=page.locator('#featured-grid article');
const set=async v=>{await page.evaluate(v=>{const g=document.querySelector('#featured-grid'),s=g.firstElementChild;
scrollTo({top:scrollY+g.getBoundingClientRect().top-parseFloat(getComputedStyle(s).top)+(g.offsetHeight-s.offsetHeight)*v/4,behavior:'instant'});},v);await page.waitForFunction(v=>{const c=document.querySelectorAll('#featured-grid article')[Math.floor(v)];return !!c?.style.transform || (c?.style.getPropertyValue('--travel')!=='' && Math.abs(Number(c.style.getPropertyValue('--travel'))-(1-Math.min(1,(v%1)/.55)))<.005);},v,{timeout:10000}).catch(async error=>{
 const snapshot=await page.evaluate(()=>({hash:location.hash,scroll:scrollY,top:document.querySelector('#featured-grid').getBoundingClientRect().top,travel:[...document.querySelectorAll('#featured-grid article')].map(c=>c.style.getPropertyValue('--travel'))}));
 throw Error('Project position '+v+': '+JSON.stringify(snapshot),{cause:error});
});};
for(let i=0;i<4;i++){
 const c=cards.nth(i);
 const capture=async(label)=>{if(process.env.STUDY_SHOTS_DIR)await page.screenshot({path:process.env.STUDY_SHOTS_DIR+'/'+i+'-'+label+'.jpg',quality:78});};
 const pose=()=>c.locator('.study-relief img').evaluateAll(imgs=>imgs.map(img=>getComputedStyle(img).transform));
 await set(i+.24);await capture("approach");const before=await pose();assert.notEqual(before[0],before[2]);
 await set(i+.45);await capture("crossing");assert.notDeepEqual(await pose(),before);await set(i+.24);assert.deepEqual(await pose(),before);
 await set(i+.68);await capture("arrival");const hold=await pose();await set(i+.78);assert.deepEqual(await pose(),hold);
 assert.equal(await c.locator('.study-detail').evaluate(el=>getComputedStyle(el).opacity),'1');
 await set(i+.94);await capture('departure');await set(i+.68);
 await c.locator('.study-detail').click();await page.locator('#project-view').waitFor({state:'visible'});
 await page.goBack();await page.locator('#home-view').waitFor({state:'visible'});await page.waitForFunction(()=>!document.documentElement.dataset.routeTransition);
}
console.log('PASS four project depth layers, reversible approach, stationary holds and four detail links.');
}finally{await browser.close();}
