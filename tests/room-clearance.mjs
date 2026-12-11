import {mkdirSync,writeFileSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
const page=await browser.newPage({viewport:{width:1280,height:800}});
await page.goto('http://127.0.0.1:8001/#/house/overview');
await page.evaluate(async()=>{
 const {House}=await import('/reveal/architecture.js');
 const frame=House.prototype.frame;
 House.prototype.frame=function(...args){window.testHouse=this;return frame.apply(this,args);};
});
mkdirSync('dist/assets/room-views',{recursive:true});
for(const id of ['living','kitchen','dining','bedroom','bath']){
 await page.evaluate(id=>location.hash='#/house/'+id,id);
 await page.waitForFunction(id=>document.querySelector('#house-room-choices [aria-current="step"]')?.textContent.toLowerCase()===id,id);
 await page.locator('#house-canvas').screenshot({path:'dist/assets/room-views/'+id+'.jpg',type:'jpeg',quality:86});
}
const result=await page.evaluate(async()=>{
 const T=await import('/reveal/three.module.min.js'),h=window.testHouse;
 const movingDoor=[]; h.door.traverse(o=>{if(o.isMesh)movingDoor.push(o);});
 const solids=[];h.scene.updateMatrixWorld(true);
 for (const group of h.phases) group.traverse(o=>{if(movingDoor.includes(o) || !o.isMesh || !o.visible || o.material.opacity === 0)return;
 const g=o.geometry,ix=g.index,vertices=g.attributes.position;
 for(let instance=0;instance<(o.isInstancedMesh?o.count:1);instance++){
 const matrix=o.matrixWorld.clone();
 if(o.isInstancedMesh){const local=new T.Matrix4();o.getMatrixAt(instance,local);matrix.multiply(local);}
 for(let k=0;k<(ix?.count??vertices.count);k+=3){
 const points=[0,1,2].map(n=>new T.Vector3().fromBufferAttribute(vertices,ix?ix.getX(k+n):k+n).applyMatrix4(matrix));
 const bounds=new T.Box3().setFromPoints(points);
 if(bounds.max.y<1.45 || bounds.min.y>1.82 || bounds.max.x< -3 || bounds.min.x>4)continue;
 solids.push({bounds,triangle:new T.Triangle(...points)});
 }}});
 const collisions=[]; const render=h.renderer.render; h.renderer.render=()=>{};
 for(let i=0;i<=720;i++){const p=.408+i*.0005;h.frame(p);const near=new T.Box3().setFromPoints([h.camera.position,...[-1,1].flatMap(x=>[-1,1].map(y=>new T.Vector3(x,y,-1).unproject(h.camera)))]);
 h.door.updateWorldMatrix(true,true);
 const doorHit = movingDoor.some(o=>new T.Box3().setFromObject(o).intersectsBox(near) && (()=>{
 const g=o.geometry;for(let k=0;k<g.index.count;k+=3){const triangle=new T.Triangle(...[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(g.attributes.position,g.index.getX(k+j)).applyMatrix4(o.matrixWorld)));if(near.intersectsTriangle(triangle))return true;}return false;})());
 if(doorHit || solids.some(s=>near.intersectsBox(s.bounds)&&near.intersectsTriangle(s.triangle)))collisions.push(+p.toFixed(4));}
 h.renderer.render=render;return {samples:721,collisions};});
console.log(JSON.stringify(result));writeFileSync(process.env.USERPROFILE+'/Downloads/Aplus-room-tour/clearance.json',JSON.stringify(result));
if(result.collisions.length)throw Error('Camera intersects geometry');
}finally{await browser.close();}
