import {mkdirSync,writeFileSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage();
await page.goto('http://127.0.0.1:8001/reveal/');
await page.evaluate(async()=>{
 const {House}=await import('/reveal/architecture.js');
 window.captureHouse=new House(document.createElement('canvas'),{theme:'paper',draftingEdges:true});
 const h=window.captureHouse;
 h.setSize(1116,420);h.renderer.setPixelRatio(1);
});
const out='dist/assets/room-travel';mkdirSync(out,{recursive:true});
for(let i=0;i<=Number(process.env.LAST_ROOM_FRAME ?? 216);i++){
 const data=await page.evaluate(i=>{
 const h=window.captureHouse;h.frame(.408+i/600);
 return h.renderer.domElement.toDataURL('image/webp',.78).split(',')[1];},i);
 writeFileSync(out+'/'+i+'.webp',Buffer.from(data,'base64'));
}
}finally{await browser.close();}
