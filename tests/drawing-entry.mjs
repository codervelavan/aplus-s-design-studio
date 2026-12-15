import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {plates} from '../dist/js/drawing-plates.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.SITE_URL || 'http://127.0.0.1:8139/';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_BIN});
const failures = [];
const trackErrors = page => page.on('pageerror', error => failures.push(error.message));
try {
  for (const [profile, plate] of Object.entries(plates)) {
    const asset = file => readFile(new URL('../dist/assets/' + file, import.meta.url));
    assert.equal(createHash('sha256').update(await asset('matched/'+plate.source)).digest('hex'),plate.sha256);
    for (const [ext,kib] of [['avif',120],['webp',160]]) {
      assert.ok((await asset('drawing/'+profile+'.'+ext)).length <= kib*1024);
    }
  }
  for (const [width,height] of [[390,844],[768,1024],[1024,768],[1440,900],[1920,1080],[1440,700],[844,390]]) {
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:width===390?3:2});
    trackErrors(page);
    const images=[];
    page.on('request',r=>{if(r.url().includes('/assets/drawing/')) images.push(r.url());});
    await page.addInitScript(()=>location.protocol.startsWith("http") && sessionStorage.setItem('as-visited','1'));
    await page.goto(url);
    await page.locator('.drawing-motion svg').waitFor();
    const frame=page.locator('.drawing-frame');
    const box=await frame.boundingBox();
    assert.ok(box.y>=0 && box.y+box.height<=height+1,JSON.stringify(box));
    assert.equal(await frame.getAttribute('data-profile'),width/height<=1.4?'tall':'wide');
    assert.equal(images.length,1);
    const state=()=>page.evaluate(()=>({alpha:Number(getComputedStyle(document.querySelector('picture')).opacity),
      offset:parseFloat(getComputedStyle(document.querySelector('.drawing-frame path')).strokeDashoffset)}));
    const drift = await frame.evaluate(el => {
      const rect = el.querySelector('img').getBoundingClientRect();
      const svg = el.querySelector('svg');
      const {width,height} = svg.viewBox.baseVal;
      const scale = Math.max(rect.width/width,rect.height/height);
      const points = el.dataset.profile === 'wide'
        ? [[680,30],[479,371],[1018,375],[569,527],[838,529]]
        : [[411,170],[81,742],[982,745],[225,998],[682,998]];
      return Math.max(...points.map(([x,y]) => {
        const drawn = new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
        const expectedX = rect.left + rect.width/2 + (x-width/2)*scale;
        const expectedY = rect.top + rect.height/2 + (y-height/2)*scale;
        return Math.hypot(drawn.x-expectedX,drawn.y-expectedY);
      }));
    });
    assert.ok(drift < 2, 'Image and drawing registration error: ' + drift);
    const first=await state();
    await page.evaluate(()=>scrollTo(0,innerHeight*.52));
    await page.waitForTimeout(100);
    const middle=await state();
    assert.ok(middle.offset<first.offset);
    await page.evaluate(()=>scrollTo(0,0));
    await page.waitForTimeout(100);
    assert.deepEqual(await state(),first);
    if(process.env.DRAWING_SHOTS) await page.screenshot({path:process.env.DRAWING_SHOTS+'/'+width+'-'+height+'.jpg',quality:75});
    if(width===1024) {
      await page.setViewportSize({width:1024,height:650});
      await page.waitForTimeout(200);
      assert.equal(await frame.getAttribute('data-profile'),'tall');
      assert.equal(images.length,1);
      await page.setViewportSize({width:1200,height:700});
      await page.waitForFunction(()=>document.querySelector('.drawing-frame').dataset.profile==='wide');
      assert.equal(images.length,2);
    }
    await page.close();
  }
  const page=await browser.newPage();
  trackErrors(page);
  let requests=[];
  page.on('request',r=>requests.push(r.url()));
  await page.route('**/js/app.js',r=>r.abort());
  await page.addInitScript(()=>location.protocol.startsWith("http") && sessionStorage.setItem('as-visited','1'));
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelector('.drawing-frame img')?.naturalWidth>0);
  assert.ok(await page.locator('#drawing-title').isVisible());
  await page.unroute('**/js/app.js');
  for(const [hash,view] of [['','home'],['#/','home'],['#/about','home'],['#/contact','home'],['#featured-projects','home'],['#studio','home'],['#services','home'],['#contact','home'],['#cinema','home'],['#main-content','home'],['#/library','library'],['#/project/sandstone-court','project'],['#/house','house'],['#/house/living','house']]){
    await page.goto('about:blank');
    requests=[];
    await page.goto(url+hash);
    assert.equal(await page.locator('html').getAttribute('data-view'),view);
    assert.equal(requests.some(s=>s.includes('/assets/drawing/')),view==='home');
    assert.equal(requests.some(s=>s.includes('house-controller.js')),view==='house');
    if(view==='house') await page.waitForSelector('#house-stage[data-progress]');
  }
  await page.goto(url);
  await page.locator('.cinema-skip').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'featured-title');
  assert.equal(new URL(page.url()).hash,'');
  const chapter=page.locator('.project-walk-guide button').nth(1);
  await chapter.evaluate(e=>e.click());
  const link=page.locator('#featured-grid article').nth(1).locator('.card-actions a');
  await link.focus();await page.keyboard.press('Enter');
  await page.locator('#project-view').waitFor();
  await page.setViewportSize({width:780,height:900});
  await page.goBack();
  await page.waitForFunction(()=>document.activeElement?.closest('#featured-grid') && document.activeElement.hash==='#/project/olive-pavilion');
  await page.goForward();await page.locator('#project-view').waitFor();
  await page.goBack();await page.waitForFunction(()=>document.activeElement?.closest('#featured-grid'));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('.drawing-motion').waitFor({state:'detached'});
  assert.deepEqual(failures,[]);
  console.log('PASS image budgets, master hashes, seven layouts, parser-first image, route isolation, scrub reversal, profile latch, tour entries, keyboard and resized Back/Forward.');
} finally {await browser.close();}
