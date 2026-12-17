import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const failures=[];
const b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
mkdirSync('.cache/gallery',{recursive:true});
try{
for(const [width,height] of [[1440,900],[390,844],[768,1024]]){
const p=await b.newPage({viewport:{width,height}});
p.on('pageerror',e=>failures.push(e.message));
await p.goto(process.env.SITE_URL);
await p.waitForSelector('#house-stage[data-gallery]',{timeout:25000});
const shot=async n=>p.screenshot({path:'.cache/gallery/'+width+'-'+n+'.jpg',quality:82});
const assemble=async progress=>{
 await p.evaluate(q=>scrollTo({top:document.querySelector('#house-journey').offsetTop+2.5*innerHeight*q,behavior:'instant'}),progress);
 await p.waitForFunction(q=>Math.abs(+document.querySelector('#house-stage').dataset.assembly-q)<.001,progress,{timeout:15000});
};
await p.waitForTimeout(900);
assert.equal(await p.locator('#house-stage').getAttribute('data-assembly'),'0');
await shot('empty');
for(const [phase,progress] of [['assembly',.36],['built',.666],['sign',1]]) {
  await assemble(progress);
  await shot(phase);
}
for(const value of [.21,.32,.45,.58,.65,.82,.93,.98,1.01,.45]){
await p.evaluate(v=>scrollTo({top:document.querySelector('#house-journey').offsetTop+(2.5+v*6)*innerHeight,behavior:'instant'}),value);
await p.waitForFunction(v=>{
  const s=document.querySelector('#house-stage');
  return v>1 ? !s.hasAttribute('data-gallery') && +s.dataset.progress>=.36 : Math.abs(Number(s.dataset.gallery)-v)<.004;
},value,{timeout:15000});
await shot(value);
}
await assemble(.4);
await assemble(0);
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
