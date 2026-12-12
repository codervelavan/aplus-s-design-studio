import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
const stage=page.locator('#house-stage');
const at=async id=>page.waitForFunction(id=>document.querySelector('#house-room-choices [aria-current="step"]')?.textContent.toLowerCase()===id,id);
await page.goto((process.env.SITE_URL || 'http://127.0.0.1:8001/')+'#/house/living');await at('living');
for(const id of ['kitchen','dining','bedroom','bath','living']){
 await page.locator('#house-room-toggle').tap();await page.locator('#house-room-choices a[href$="/'+id+'"]').tap();await at(id);
 await page.waitForFunction(v=>Math.abs(Number(document.querySelector('#house-stage').dataset.progress)-v)<.001,({living:.512,kitchen:.58,dining:.635,bedroom:.694,bath:.744})[id]);
 assert.equal(await stage.getAttribute('data-film'),null);
}
await page.locator('#house-room-toggle').tap();
await page.locator('#house-room-choices a[href$="/bath"]').tap();
await page.keyboard.press('ArrowDown');
await page.waitForTimeout(900);
assert.ok(Number(await stage.getAttribute('data-progress')) < .74,'navigation key interrupts room jump');
const scroll=val=>page.evaluate(async v=>{const j=document.querySelector('#house-journey'),s=document.querySelector('#house-stage');scrollTo({top:j.offsetTop+(await import('/js/landing-travel.js')).scrollAtCamera(v)*(j.offsetHeight-s.offsetHeight),behavior:'instant'});},val);
await scroll(.638);await at('dining');await page.reload();await at('dining');
assert.ok(Math.abs(Number(await stage.getAttribute('data-progress'))-.638)<.002);
await page.setViewportSize({width:844,height:390});await page.waitForTimeout(400);
assert.ok(Math.abs(Number(await stage.getAttribute('data-progress'))-.638)<.002);
await page.setViewportSize({width:1280,height:800});
await page.waitForTimeout(500);
await page.locator('#house-room-choices a[href$="/bedroom"]').focus();await page.keyboard.press('Enter');await at('bedroom').catch(async e=>{throw Error(JSON.stringify(await page.evaluate(()=>({hash:location.hash,focus:document.activeElement?.outerHTML,room:document.querySelector('#house-stage').dataset.room,progress:document.querySelector('#house-stage').dataset.progress,scroll:scrollY}))),{cause:e});});
await page.waitForTimeout(1000);
await scroll(.6945);
await page.locator('.matched-finish img[src*="bedroom"]').waitFor();
await page.locator('#house-room-nav a[href="#featured-projects"]').click();
await page.locator('.project-walk-guide button').nth(2).click();await page.waitForTimeout(500);
const y=await page.evaluate(()=>scrollY);
await page.locator('#featured-grid article').nth(2).locator('.study-detail').click();
await page.locator('#project-view').waitFor({state:'visible'});await page.goBack();await page.waitForTimeout(500);
assert.ok(Math.abs(await page.evaluate(()=>scrollY)-y)<4,'case Back restores project');
console.log('PASS touch room index, five model arrivals, keyboard link, mid-room reload, rotation, matched bedroom render and case Back.');
}finally{await browser.close();}

