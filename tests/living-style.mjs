import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
const page=await browser.newPage({viewport:{width:1440,height:900}});
await page.goto((process.env.SITE_URL || 'http://127.0.0.1:8001/')+'#/house/living');
await page.waitForSelector('#house-stage[data-room="living"]');
const result=await page.evaluate(async()=>{
 const {scrollAtCamera}=await import('/js/landing-travel.js');
 const j=document.querySelector('#house-journey'),s=document.querySelector('#house-stage');
 const go=x=>scrollTo({top:j.offsetTop+scrollAtCamera(x)*(j.offsetHeight-s.offsetHeight),behavior:'instant'});
 const next=()=>new Promise(requestAnimationFrame);
 const result={};
 for(const pass of ['cold','warm']){
  const samples=[];let last=await next();
  for(let i=0;i<=40;i++){go(.475+.029*i/40);const t=await next();samples.push(t-last);last=t;}
  result[pass]=samples.sort((a,b)=>a-b)[Math.floor(samples.length*.95)];
 }
 window.setStudyPose=go;return result;
});
const frame=async x=>{await page.evaluate(x=>window.setStudyPose(x),x);await page.waitForTimeout(600);return page.locator('#house-canvas').screenshot();};
const initial=await frame(.488);const final=await frame(.512);const reverse=await frame(.488);
assert.ok(!initial.equals(final));assert.ok(initial.equals(reverse));assert.ok(reverse.equals(await frame(.488)));
await page.emulateMedia({reducedMotion:'reduce'});const control=page.locator('.living-compare');await control.click();await page.getByRole('button',{name:'Show finished view',exact:true}).waitFor();
writeFileSync('scroll-craft-evidence/living-qa.json',JSON.stringify({p95:result,reverse:true,hold:true,reducedComparison:true},null,2));
} finally {await browser.close();}
