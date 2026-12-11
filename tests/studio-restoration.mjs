import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1440,height:900}});
await page.goto('http://127.0.0.1:8001/');
await page.evaluate(()=>{const j=document.querySelector('#house-journey');scrollTo({top:j.offsetTop+j.offsetHeight-innerHeight+320,behavior:'instant'});});
const shell=page.locator('.studio-world');
await shell.waitFor();await page.waitForTimeout(350);
const initial=Number(await shell.getAttribute('data-pose'));
await page.reload();await shell.waitFor();await page.waitForTimeout(350);
const restored=Number(await shell.getAttribute('data-pose'));
assert.ok(Math.abs(restored-initial)<.015,initial+' vs '+restored);
const sample=page.locator('.world-samples [data-sample="timber"]');await sample.focus();await sample.press('Enter');
assert.ok(/oak/i.test(await sample.textContent()));
await page.goto('http://127.0.0.1:8001/reveal/');
assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('apluss.house.finishes')).timber),'oak');
console.log('PASS court reload and keyboard finish control across documents');
}finally{await browser.close();}
