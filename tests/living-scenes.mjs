import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
  executablePath:process.env.CHROMIUM_BIN,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=user-gesture-required']
});
const url = (process.env.SITE_URL || 'http://127.0.0.1:8000/') + '#/house/living';
const errors = [];
const observations = '.cache/living-scenes';
mkdirSync(observations,{recursive:true});

async function visit(width, height, options = {}) {
  const page = await browser.newPage({viewport:{width,height}, hasTouch:width<900,...options});
  page.setDefaultTimeout(15000);
  const files = [];
  page.on('pageerror',error => errors.push(error.message));
  page.on('request',request => {
    const path = new URL(request.url()).pathname;
    if (path.includes('/assets/living/') || path.endsWith('.mp3')) files.push(path.split('/').at(-1));
  });
  await page.goto(url);
  await page.locator('.life-open').waitFor();
  await page.locator('.matched-finish img[src*="living-"]').waitFor();
  assert.equal(await page.locator('.matched-finish').evaluate(el => parseFloat(el.style.getPropertyValue('--edge')) >= 100),true);
  await page.locator('.life-open').click();
  await page.locator('.life-point').first().waitFor();
  assert.deepEqual(files,[],'opening the activity menu transfers no films, posters or soundtrack');
  const boxes = await page.locator('.life-point').evaluateAll(elements => elements.map(node => {
    const {x,y,right,bottom,height} = node.getBoundingClientRect();
    return {x,y,right,bottom,height};
  }));
  assert.equal(boxes.length,3);
  for(const box of boxes){
    assert.ok(box.height >= 44 && box.x>=0 && box.y>=0 && box.right<=width && box.bottom<=height,JSON.stringify(box));
    for(const other of boxes){
      if(other === box) continue;
      assert.ok(other.right<=box.x || other.x>=box.right || other.bottom<=box.y || other.y>=box.bottom,'hotspots overlap');
    }
  }
  return {page, files, choose:id=>page.locator('[data-scene="'+id+'"]').click(), action:page.locator('.life-action')};
}
try {
  for(const [width,height] of [[1366,768],[390,844]]) {
    const {page, files, choose, action} = await visit(width,height);
    const profile = width>height?'wide':'tall';
    const video = page.locator('#life video');
    const waitForTime = time=>page.waitForFunction(t=>document.querySelector('#life video')?.currentTime>t,time);
    for(const id of ['reading','tea','playtime']) {
      const previous = files.length;
      await choose(id);
      await waitForTime(.45);
      const path = id+'-'+profile+'.mp4';
      assert.ok(files.slice(previous).includes(path));
      assert.ok(files.slice(previous).every(f=>f===path),'only the selected activity is fetched');
      assert.deepEqual(await video.evaluate(v=>[v.duration,v.muted,v.playsInline,v.videoWidth,v.videoHeight]),
        [8,true,true,...(profile==='wide'?[1600,600]:[1224,1284])]);
      if(id==='reading'){
        await action.click();
        await page.getByRole('button',{name:'Resume',exact:true}).waitFor();
        const paused = await video.evaluate(v=>v.currentTime);
        await page.waitForTimeout(450);
        assert.equal(await video.evaluate(v=>v.currentTime),paused);
        await action.click();
        await waitForTime(paused+.25);
      }
      await waitForTime(3.1);
      await page.screenshot({path:observations+'/'+profile+'-'+id+'-sun.jpg',quality:86});
      await page.getByRole('button',{name:'Replay',exact:true}).waitFor();
      assert.equal(await video.evaluate(v=>v.ended),true);
      await page.screenshot({path:observations+'/'+profile+'-'+id+'-night.jpg',quality:89});
      await action.click();
      await page.waitForFunction(()=>{const v=document.querySelector('#life video');return !v.paused && v.currentTime>0 && v.currentTime<3;});
      await page.locator('.life-back').click();
      assert.equal(await video.count(),0);
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.scene),id);
    }
    assert.ok(!files.some(f=>f.endsWith('.mp3')),'audio requires activation');
    await page.locator('#tour-sound').click();
    await page.waitForFunction(()=>document.querySelector('#tour-sound').getAttribute('aria-pressed')==='true');
    await choose('playtime');
    await waitForTime(1.65);
    assert.ok(files.includes('light-court.mp3'));
    await page.mouse.wheel(0,75);
    await page.locator('#life').waitFor({state:'hidden'});
    assert.equal(await video.count(),0);
    assert.equal(await page.locator('#tour-sound').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.story-column').evaluate(el=>el.inert),false);
    await page.locator('#tour-sound').click();
    await page.locator('.life-open').click();
    await choose('reading');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.locator('#life').waitFor({state:'hidden'});
    assert.equal(await page.locator('.life-open').evaluate(el=>document.activeElement===el),true);
    await page.close();
    console.log('PASS',profile,'3 complete day/night films, audio opt-in, pause, replay, focus, scroll and Escape');
  }
  {
    const {page,files,choose} = await visit(768,1024,{reducedMotion:'reduce'});
    await choose('tea');
    await page.locator('#life img').waitFor();
    await page.locator('#life img').evaluate(el=>el.decode());
    assert.deepEqual(files,['tea-tall.webp']);
    await page.getByRole('button',{name:'Play film',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#life video')?.currentTime>.2);
    await page.locator('.life-return').click();
    await page.locator('.living-compare').click();
    assert.equal(await page.locator('.life-open').isVisible(),false);
    await page.close();
    console.log('PASS still first, manual opt-in, return and comparison');
  }
  {
    const {page,choose,action} = await visit(844,390);
    await page.route('**/assets/living/tea-wide.mp4',route=>route.abort());
    await choose('tea');
    await page.getByRole('button',{name:'Retry',exact:true}).waitFor();
    await page.locator('#life img').evaluate(el=>el.decode());
    await page.unroute('**/assets/living/tea-wide.mp4');
    await action.click();
    await page.waitForFunction(()=>document.querySelector('#life video')?.currentTime>.2);
    await page.setViewportSize({width:390,height:844});
    await page.locator('#life video').waitFor({state:'detached'});
    await page.close();
    console.log('PASS failed load, retry and orientation change');
  }
  {
    const {page,choose} = await visit(320,568);
    await page.route('**/assets/living/reading-tall.mp4',async route=>{
      await new Promise(done=>setTimeout(done,1300));
      await route.abort().catch(()=>{});
    });
    await choose('reading');
    await page.locator('.life-back').click();
    await choose('playtime');
    await page.waitForFunction(()=>document.querySelector('#life video')?.currentTime>1.55);
    assert.ok((await page.locator('#life video').getAttribute('src')).includes('playtime-tall'));
    await page.evaluate(()=>location.hash='#/house/bath');
    await page.locator('#life video').waitFor({state:'detached'});
    assert.equal(await page.locator('#life img').count(),0);
    await page.close();
    console.log('PASS late network completion, rapid navigation and narrow phone');
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
