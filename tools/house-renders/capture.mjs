import fs from 'node:fs';
fs.mkdirSync('.cache/matched',{recursive:true});
fs.mkdirSync('dist/assets/matched',{recursive:true});
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const page=await b.newPage();await page.goto(new URL('assets/credits.html',process.env.SITE_URL || 'http://localhost:8001/').href);
await page.evaluate(async()=>{const {House}=await import('/reveal/architecture.js');window.h=new House(document.createElement('canvas'),{theme:'paper',draftingEdges:true});h.softwareRenderer=false;});
for(const [id,p] of await page.evaluate(async()=> (await import('/js/landing-travel.js')).stops.map(({id,pose})=>[id,pose]))){
const data=await page.evaluate(({id,p})=>{const geo={},materials={},objects=[],lights=[],textures={},profiles={};
for(const [profile,w,hgt] of [['wide',1280,480],['tall',672,704]]){
h.setSize(w,hgt);h.renderer.setPixelRatio(1);h.frame(p);
profiles[profile]={camera:h.camera.matrixWorld.toArray(),fov:h.camera.fov,snap:h.renderer.domElement.toDataURL('image/webp').split(',')[1]};}
h.scene.traverseVisible(o=>{
if(o.isPointLight)lights.push([o.matrixWorld.elements.slice(12,15),o.color.toArray(),o.intensity]);
if(!o.isMesh)return;const g=o.geometry,m=Array.isArray(o.material)?o.material[0]:o.material;
if(!m.visible||m.opacity<.035)return;
geo[g.uuid]??={uv:g.attributes.uv?Array.from(g.attributes.uv.array):null,v:Array.from(g.attributes.position.array),i:g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i)};
if(m.map?.image?.toDataURL)textures[m.map.uuid]??=m.map.image.toDataURL('image/png').split(',')[1];
materials[m.uuid]??={texture:m.map?.uuid,repeat:m.map?.repeat.toArray(),color:m.color?.toArray()||[.5,.5,.5],opacity:m.opacity,metal:m.metalness||0,rough:m.roughness??.6,em:m.emissive?.toArray(),power:m.emissiveIntensity||0};
if(o.isInstancedMesh){
 for(let i=0;i<o.count;i++){const local=o.matrix.clone();o.getMatrixAt(i,local);objects.push([g.uuid,m.uuid,o.matrixWorld.clone().multiply(local).toArray()]);}
}else objects.push([g.uuid,m.uuid,o.matrixWorld.toArray()]);});
return {textures,objects,geo,materials,lights,profiles};},{id,p});
for(const [key,bytes] of Object.entries(data.textures))fs.writeFileSync('.cache/matched/'+key+'.png',Buffer.from(bytes,'base64'));delete data.textures;
for(const [profile,info] of Object.entries(data.profiles)){fs.writeFileSync('dist/assets/matched/'+id+'-'+profile+'-before.webp',Buffer.from(info.snap,'base64'));delete info.snap;}
fs.writeFileSync('.cache/matched/'+id+'.json',JSON.stringify(data));console.log(id,data.objects.length);
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
