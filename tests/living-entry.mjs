import assert from 'node:assert/strict';
import {renameSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const dir=process.env.USERPROFILE+'/Downloads/Aplus-full-room';
try{for(const [name,width,height] of [['desktop',1024,768],['portrait',390,844]]){
 const ctx=await b.newContext({viewport:{width,height},hasTouch:name==='portrait',recordVideo:{dir,size:{width,height}}}),p=await ctx.newPage();
 await p.goto('http://127.0.0.1:8001/#/house/living');
 await p.waitForSelector('#house-stage[data-room="living"]');
 await p.evaluate(async()=>{
 const {scrollAtCamera}=await import('/js/landing-travel.js');
 const j=document.querySelector('#house-journey'),s=document.querySelector('#house-stage');
 const position=v=>scrollTo({top:j.offsetTop+scrollAtCamera(v)*(j.offsetHeight-s.offsetHeight),behavior:'instant'});
 async function travel(a,b,ms){let t0;await new Promise(done=>{function f(t){t0??=t;const x=Math.min(1,(t-t0)/ms);position(a+(b-a)*x);if(x<1)requestAnimationFrame(f);else done();}requestAnimationFrame(f)});}
 await travel(.41,.512,3000);await travel(.512,.512,900);await travel(.512,.534,1500);await travel(.534,.512,1500);await travel(.512,.41,2200);
 });
 if(name==='portrait'){
 await p.locator('#menu-toggle').click();await p.keyboard.press('Shift+Tab');
 assert.ok(await p.locator('#mobile-drawer a').last().evaluate(el=>document.activeElement===el));
 await p.keyboard.press('Escape');assert.ok(await p.locator('#menu-toggle').evaluate(el=>document.activeElement===el));
 }
 const v=p.video();await ctx.close();renameSync(await v.path(),dir+'/'+name+'-living-reversal.webm');
}}finally{await b.close()}
