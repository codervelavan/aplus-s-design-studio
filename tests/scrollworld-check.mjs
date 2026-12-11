import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import fs from 'node:fs';
const out=process.env.WORLD_OUTPUT || 'scrollworld-evidence';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
for(const [label,width,height] of [['desktop',1440,900],['portrait',390,844],['tablet',768,1024],['landscape',844,390]]){
if(process.env.WORLD_DEVICE && process.env.WORLD_DEVICE!==label)continue;
const record=!process.env.WORLD_PROFILE && ['desktop','portrait'].includes(label),ctx=await browser.newContext({viewport:{width,height},hasTouch:label!=='desktop',...(record?{recordVideo:{dir:out,size:{width,height}}}:{})});
const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:8001/');await page.waitForSelector('.studio-world',{state:'attached',timeout:15000});
const result=await page.evaluate(async()=>{
 const j=document.querySelector('#house-journey'),grid=document.querySelector('#featured-grid'),w=document.querySelector('.studio-world');
 const top=e=>e.getBoundingClientRect().top+scrollY;
 const first=top(j)+j.offsetHeight-innerHeight;
 const next=()=>new Promise(requestAnimationFrame);
 const bytes=performance.getEntriesByType('resource').reduce((a,e)=>a+e.transferSize,0);
 const samples={};
 for(const pass of ['cold','warm']){
 const dt=[];let previous=await next();
 for(let i=0;i<=45;i++){
 const destination=top(grid)+(grid.offsetHeight-grid.firstElementChild.offsetHeight)*.17;
 scrollTo({top:first+2+(destination-first)*i/45,behavior:'instant'});
 const t=await next();dt.push(t-previous);previous=t;
 }
 samples[pass]=dt.sort((a,b)=>a-b)[Math.floor(dt.length*.95)];
 }
 return {bytes,samples,...w.dataset};
}); await page.screenshot({path:out+'/'+label+'-gallery.jpg',quality:78});
if(record){
 for(const index of [1,2,3]){
   await page.evaluate(async index=>{
     const grid=document.querySelector('#featured-grid'),stage=grid.firstElementChild;
     const y=scrollY;
     const to=y+grid.getBoundingClientRect().top-parseFloat(getComputedStyle(stage).top)+(grid.offsetHeight-stage.offsetHeight)*(index+.68)/4;
     for(let i=1;i<=24;i++){scrollTo({top:y+(to-y)*i/24,behavior:'instant'});await new Promise(requestAnimationFrame);}
   },index);
   await page.waitForTimeout(250);
 }
}
for(const id of ['services','studio','contact','featured-grid','house-journey']){
 await page.evaluate(id=>document.getElementById(id).scrollIntoView({behavior:'instant'}),id);await page.waitForTimeout(250);
 if(record && id==='contact')await page.screenshot({path:out+'/'+label+'-desk.jpg',quality:78});
}
result.errors=errors;result.restored=await page.locator('#house-stage canvas').count();fs.writeFileSync(out+'/'+label+'.json',JSON.stringify(result,null,2));console.log(label,result);
assert.equal(result.restored,1);assert.deepEqual(errors,[]);assert.ok(Number(result.calls)>0);
const video=page.video();await ctx.close();if(video)fs.renameSync(await video.path(),out+'/'+label+'.webm');
}
}finally{await browser.close()}
