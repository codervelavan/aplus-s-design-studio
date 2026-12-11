import * as T from '../reveal/three.module.min.js';
import {PROJECTS} from './data.js';

export function buildWing(h) {
  const root=new T.Group();root.name='Studio wing';h.scene.add(root);
  const unit=new T.BoxGeometry(1,1,1);
  function block(name,material,x,y,z,w,height,d){
    const mesh=new T.Mesh(unit,material);mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(w,height,d);
    mesh.receiveShadow=true;root.add(mesh);return mesh;
  }
  const lamp=new T.MeshBasicMaterial({color:0xffdfa5});
  block('Gallery slab',h.stone,-4,-.2,15,34,.4,7);
  block('Exhibition wall',h.plaster,-4,1.85,18.5,34,3.7,.25);
  block('Timber soffit',h.wood,-4,3.75,15,34,.22,7);
  const exhibits=[],loader=new T.TextureLoader();
  for(let i=0;i<8;i++){
    const x=12-i*4.45;
    block('Court colonnade',h.walnut,x,1.82,11.8,.17,3.64,.24);
    block('Rafter',h.walnut,x,3.49,15,.16,.25,7);
  }
  for(const [i,project] of PROJECTS.entries()){
    const x=10-i*5;
    block('Walnut frame',h.walnut,x,1.83,18.22,3.85,2.28,.22);
    const material=new T.MeshBasicMaterial({color:0xffffff});
    const mesh=new T.Mesh(new T.PlaneGeometry(3.65,2.06),material);
    mesh.rotation.y=Math.PI;mesh.position.set(x,1.83,18.095);mesh.userData.slug=project.slug;
    root.add(mesh);exhibits.push(mesh);
    block('Picture light',lamp,x,3.06,17.85,1.42,.045,.09);
    block('Gallery bench',h.wood,x-.85,.47,15.75,1.65,.14,.52);
    for(const dx of [-.6,.6])block('Bench foot',h.basalt,x-.85+dx,.22,15.75,.12,.44,.38);
  }
  function table(x,z){
    block('Desk top',h.wood,x,.92,z,3.2,.14,1.24);
    for(const dx of [-1.32,1.32])block('Desk support',h.walnut,x+dx,.44,z,.16,.88,1.08);
  }
  table(-11,16.6);table(-17,14);
  const samples=[h.timberJoinery,h.inspectStone,h.upholstery].map((mat,i)=>block(['timber','stone','sofa'][i],mat,-12+i*.78,1.04,16.6,.62,.09,.64));
  for(let n=0;n<16;n++)block('Studio folio',n%2?h.wood:h.basalt,-13+n*.13,1.45,18.02,.1,.72+(n%3)*.07,.45);
  block('Library ledge',h.walnut,-12,1.03,18,4,.13,.7);
  block('Desk lamp',lamp,-17.8,1.55,14,.46,.36,.46);
  const glow=new T.PointLight(0xffb469,12,7);glow.position.set(-17.8,1.45,14);root.add(glow);
  h.batch(root);
  // The distant residence needs its silhouette, grain and glazing at court scale.
  // Software WebGL can shade those surfaces per vertex during this passage.
  const distant=[];
  if(h.softwareRenderer){
    const palette=new Map();
    const leaf=new T.SphereGeometry(1,8,5);
    for(const phase of h.phases)phase.traverse(mesh=>{
      const original=mesh.material;
      if(!mesh.isMesh || !original?.isMeshStandardMaterial)return;
      if(!palette.has(original))palette.set(original,new T.MeshLambertMaterial({
        color:original.color,map:original.map,transparent:original.transparent,
        opacity:original.opacity,side:original.side,depthWrite:original.depthWrite
      }));
      distant.push({mesh,original,simple:palette.get(original),geometry:mesh.geometry,
        coarse:mesh.geometry.type==='SphereGeometry'?leaf:mesh.geometry});
    });
  }
  function detail(reduced){
    for(const item of distant){
      item.simple.color.copy(item.original.color);
      item.mesh.material=reduced?item.simple:item.original;
      item.mesh.geometry=reduced?item.coarse:item.geometry;
    }
  }
  const poses=[
    [[13.8,8.6,18.2],[0,1.3,.2]],[[11.9,4.7,10],[0,1.3,2]],[[11.4,1.7,10.3],[8,1.6,15]],
    ...PROJECTS.map((_,i)=>[[10-i*5+.4,1.64,13.1],[10-i*5,1.8,18.2]]),
    [[-10.4,1.64,13.9],[-11,1,16.6]],[[-13.2,1.65,14.3],[-12,1.6,18]],[[-18.8,1.7,16.8],[-15,1.1,11.8]]
  ];
  const day=new T.Color('#ECE7DC'), dusk=new T.Color('#a69a90');
  const sun=h.scene.children.find(o=>o.isDirectionalLight && o.castShadow);
  function sample(p){
    if(h.softwareRenderer){h.phases[5].visible=false;h.phases[6].visible=false;}
    const i=Math.min(poses.length-2,Math.max(0,Math.floor(p))),a=poses[i],b=poses[i+1];
    const t=T.MathUtils.smoothstep(p-i,i>=3?.09:0,i>=2?.91:1),e=T.MathUtils.smoothstep(p,1,9);
    for(const [j,frame] of exhibits.entries()){
      if(p>=j+.5 && !frame.userData.loaded){frame.userData.loaded=true;loader.load(PROJECTS[j].heroImage,tex=>{tex.colorSpace=T.SRGBColorSpace;frame.material.map=tex;frame.material.needsUpdate=true;h.wingDirty=true;});}
    }
    h.camera.position.set(...a[0]).lerp(h.camA.set(...b[0]),t);h.camera.lookAt(h.aim.set(...a[1]).lerp(h.local.set(...b[1]),t));
    h.camera.fov=T.MathUtils.lerp(42,h.camera.aspect<1?63:48,T.MathUtils.smoothstep(p,0,2));h.camera.updateProjectionMatrix();
    h.scene.background.copy(day).lerp(dusk,e);h.scene.fog.color.copy(h.scene.background);sun.intensity=2.1-e*1.15;
    h.renderer.render(h.scene,h.camera);
  }
  return {root,sample,samples,exhibits,enter(){detail(true);},reset(){detail(false);h.phases[5].visible=true;h.phases[6].visible=true;sun.intensity=2.1;h.scene.background.copy(day);h.scene.fog.color.copy(day);}};
}
