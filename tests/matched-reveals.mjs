import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url=process.env.SITE_URL || 'http://127.0.0.1:8001/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const errors=[];
  for(const size of [{width:1440,height:900},{width:375,height:812}]){
    const page=await browser.newPage({viewport:size});
    page.on('pageerror',e=>errors.push(e.stack));
    await page.goto(url+'#/house/living');
    await page.waitForFunction(()=>document.querySelector('#house-stage')?.dataset.room==='living');
    await page.waitForFunction(()=>Math.abs(Number(document.querySelector('#house-stage').dataset.progress)-.512)<.0006);
    await page.waitForTimeout(750);
    const stops=await page.evaluate(async()=> (await import('./js/landing-travel.js')).stops);
  async function go(p){
    await page.evaluate(async p=>{
      const {scrollAtCamera}=await import('./js/landing-travel.js');
      const j=document.querySelector('#house-journey'),s=document.querySelector('#house-stage');
      scrollTo({top:j.offsetTop+(j.offsetHeight-s.offsetHeight)*scrollAtCamera(p),behavior:'instant'});
    },p);
  }
    for(const {id,pose} of stops){
      for(const fraction of [.01,.5,.99,.5]){
        await go(pose+fraction*.001/(id==='exterior'?3.25:2.25));
        await page.waitForFunction(({id,fraction})=>{
          const layer=document.querySelector('.matched-finish');
          return !layer.hidden && layer.firstChild?.src.includes('/'+id+'-') &&
            Math.abs(parseFloat(layer.style.getPropertyValue('--edge'))-(fraction*104-2))<2;
        },{id,fraction},{timeout:6000}).catch(async e=>{throw Error(JSON.stringify({size,id,fraction,observed:await page.evaluate(()=>[location.hash,scrollY,document.querySelector('#house-stage').dataset.progress,document.querySelector('.matched-finish').outerHTML])}),{cause:e});});
        const alignment=await page.evaluate(()=>{
          const image=document.querySelector('.matched-finish img').getBoundingClientRect();
          const model=document.querySelector('#house-canvas').getBoundingClientRect();
          return Math.max(Math.abs(image.top-model.top),Math.abs(image.height-model.height),Math.abs(image.x+image.width/2-model.x-model.width/2));
        });
        assert.ok(alignment<=2,id+' layer registration: '+alignment);
      }
    }
    await go(.96599);
    await page.waitForSelector('.house-sign:not([hidden]) .with-mesh canvas');
    await page.waitForSelector('.matched-finish img[src*="-24.webp"]');
    await page.evaluate(()=>location.hash='#/library');
    await page.waitForSelector('#library-view:visible');
    assert.equal(await page.locator('.house-sign').isVisible(),false);
    await page.goBack();await page.waitForSelector('#home-view:visible');
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS seven forward/reverse registered reveals, 375px layout, orbit and route logo visibility');
}finally{await browser.close();}
