import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const failures=[];
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
mkdirSync('.cache/gallery',{recursive:true});
try{
for(const [width,height] of [[1440,900],[390,844],[768,1024]]){
const p=await b.newPage({viewport:{width,height}});
p.on('pageerror',e=>failures.push(e.message));
await p.goto(process.env.SITE_URL);
await p.waitForSelector('#house-stage[data-gallery]',{timeout:12000});
const shot=async n=>p.screenshot({path:'.cache/gallery/'+width+'-'+n+'.jpg',quality:82});
await shot('empty');
await p.waitForFunction(()=>+document.querySelector('#house-stage').dataset.seconds>1.55);
await shot('assembly');
await p.waitForFunction(()=>+document.querySelector('#house-stage').dataset.seconds>3.2);
await shot('built');
await p.waitForFunction(()=>+document.querySelector("#house-stage").dataset.seconds>=4.5);
await shot('sign');
for(const value of [.21,.32,.45,.58,.65,.82,.93,.98,1.01,.45]){
await p.evaluate(v=>scrollTo({top:document.querySelector('#house-journey').offsetTop+v*6*innerHeight,behavior:'instant'}),value);
await p.waitForFunction(v=>{
  const s=document.querySelector('#house-stage');
  return v>1 ? !s.hasAttribute('data-gallery') && +s.dataset.progress>=.36 : Math.abs(Number(s.dataset.gallery)-v)<.004;
},value,{timeout:6500});
await shot(value);
}
await p.locator('#gallery-skip').click({timeout:3000});
await p.waitForSelector('#drawing-title');
await p.locator('#replay').click();
await p.waitForSelector('.exhibiting.ready',{timeout:5000});
console.log('PASS',width);
await p.close();
}
const quiet=await b.newPage({reducedMotion:'reduce'});
await quiet.goto(process.env.SITE_URL);
assert.equal(await quiet.locator('#drawing-title').isVisible(),true);
const fallback=await b.newPage();
await fallback.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null});
await fallback.goto(process.env.SITE_URL);
await fallback.waitForSelector('#drawing-title',{timeout:6000});
assert.deepEqual(failures,[]);
console.log('PASS reduced motion, WebGL failure and no page errors');
}finally{await b.close()}
