import {renameSync,mkdirSync,writeFileSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const out=process.env.WALK_OUTPUT || process.env.USERPROFILE+'/Downloads/Aplus-room-tour';
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
for(const [name,width,height] of [['desktop',1024,768],['portrait',390,844]]) {
 const viewport={width,height};
 const ctx=await browser.newContext({viewport,hasTouch:name==='portrait',recordVideo:{dir:out,size:viewport}});
 const page=await ctx.newPage();
 await page.goto('http://127.0.0.1:8001/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#house-stage[data-progress]');
 await page.screenshot({path:out+'/'+name+'-opening.png'});
 const report=await page.evaluate(async()=>{
   const j=document.querySelector('#house-journey'),s=document.querySelector('#house-stage');
   let samples=[];
   const times={};
   function measure(label){samples.sort((a,b)=>a-b);times[label]={frames:samples.length,medianMs:samples[Math.floor(samples.length*.5)],p95Ms:samples[Math.floor(samples.length*.95)]};samples=[];}
   async function walk(duration,scroll) {
    let first,prev;
    await new Promise(resolve=>{ function frame(t){first??=t;if(prev)samples.push(t-prev);prev=t;
     const p=Math.min(1,(t-first)/duration);scroll(p);if(p<1)requestAnimationFrame(frame);else resolve();}
     requestAnimationFrame(frame);});
   }
   const room=p=>window.scrollTo({top:j.offsetTop+(j.offsetHeight-s.offsetHeight)*p,behavior:'instant'});
   await walk(6500,t=>room(2/14*t));
   await walk(32000,t=>room((2+12*t)/14));
   await walk(24000,t=>room(1-12/14*t));
   measure('houseCrossings');
   const grid=document.querySelector('#featured-grid'),stage=grid.firstElementChild;
   await walk(14000,t=>window.scrollTo({top:window.scrollY+grid.getBoundingClientRect().top-parseFloat(getComputedStyle(stage).top)+(grid.offsetHeight-stage.offsetHeight)*t,behavior:'instant'}));
   await walk(14000,t=>window.scrollTo({top:window.scrollY+grid.getBoundingClientRect().top-parseFloat(getComputedStyle(stage).top)+(grid.offsetHeight-stage.offsetHeight)*(1-t),behavior:'instant'}));
   measure('photographicStudies');return times;
 });
 writeFileSync(out+'/'+name+'-timings.json',JSON.stringify(report));
 const video=page.video();await ctx.close();renameSync(await video.path(),out+'/'+name+'.webm');
}
} finally {await browser.close();}
