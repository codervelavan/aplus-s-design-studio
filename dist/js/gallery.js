import * as T from '../reveal/three.module.min.js';
import { parts, portal, modelCentre, signCentre } from './gallery-design.js';
import { galleryLight, volumeGeometry, backlight } from './gallery-light.js';

const {smoothstep: S, lerp: mix, clamp} = T.MathUtils;
const V=(...v)=>new T.Vector3(...v);
const cubic = q=>q*q*q*(10+q*(-15+6*q));

// Ease through intermediate positions without braking at every waypoint.
// The second space is expressed in gallery metres until the entire frame
// belongs to the 1:20 scale house camera.
function route(u,aspect,t){
  const portrait=1-S(aspect,.42,.98);
  const narrow=1-S(aspect,.9,1.48);
  const advance=S(t,0,4.5);
  const build=clamp((u-.45)/.37,0,1);
  const orbit=S(u,.34,.54);
  const radius=mix(2.22+narrow*.28+portrait*.24,1.51+narrow*.37+portrait*.29,S(u,.45,.87));
  const angle=mix(.65,.43,S(u,.51,.88))-.2*portrait;
  const origin=V(...modelCentre);
  origin.y=mix(.8797,modelCentre[1],S(build,.005,.21));
  const eye=V(-6.8+advance*.7,1.57,13.36+portrait*1.65-advance*.76);
  eye.x=mix(eye.x,portal,S(u,0,.19));
  eye.z=mix(eye.z,-4.93,S(u,0,.368));
  eye.x+=orbit*radius*Math.sin(angle);
  eye.z=mix(eye.z,-8+radius*Math.cos(angle),orbit);
  eye.y=mix(eye.y,mix(2.18+portrait*.28,1.59+portrait*.39,S(u,.47,.85)),S(u,.315,.467));
  const aim=V(-.12,4.36-advance*.21,.25);
  aim.lerp(V(signCentre[0]+.38,2.91,.52),S(u,0,.135));
  aim.lerp(V(portal,1.58,-3.63),S(u,.082,.211));
  aim.lerp(origin.clone().add(V(0,.1*build,0)),S(u,.202,.43));
  const fov=mix(48+portrait*11,41+narrow*12+portrait*13,S(u,.32,.49));
  return {eye,aim,fov,origin,build};
}

export function createGallery(h){
  const renderer=h.renderer, canvas=renderer.domElement, root=document.documentElement;
  const room=new T.Scene(), camera=new T.PerspectiveCamera(46,1,.025,65);
  room.background=new T.Color(0xece7dc);
  const receiver=new T.Mesh(new T.PlaneGeometry(29.92,29.92),new T.ShadowMaterial({opacity:.32}));
  receiver.rotation.x=-Math.PI/2;
  receiver.receiveShadow=true;
  receiver.visible=false;
  h.scene.add(receiver);

  let sign,active=false,last=[];
  const refresh=()=>{if(active)draw(...last);};
  const light=galleryLight(h,refresh);
  const solids={};
  for(const part of parts){
    const mesh=new T.Mesh(volumeGeometry(part),light.material(part));
    mesh.position.set(...part.centre);
    mesh.name=part.id;
    solids[part.id]=mesh;
    room.add(mesh);
  }
  const signMat=new T.MeshStandardMaterial({color:0x9f8258,metalness:.42,roughness:.36,emissive:0xffebc4});
  const key=new T.DirectionalLight(0xffefd6,2.24);
  key.position.set(-3,6,2);
  room.add(key,new T.HemisphereLight(0xfffbec,0x68635d,1.11));
  canvas.addEventListener('webglcontextlost',()=>{if(active)location.replace('#/');});
  fetch('./assets/gallery-sign.bin?v=caps-1').then(r=>{if(!r.ok)throw Error('Gallery lettering unavailable');return r.arrayBuffer();}).then(buf=>{
    const count=new DataView(buf).getUint32(0,true);
    const vertices=Float32Array.from(new Int16Array(buf,4,count*6),v=>v/3072);
    const g=new T.BufferGeometry(),data=new T.InterleavedBuffer(vertices,6);
    g.setIndex(new T.BufferAttribute(new Uint16Array(buf,4+count*12),1));
    g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));
    g.setAttribute('normal',new T.InterleavedBufferAttribute(data,3,3));
    g.center();g.computeBoundingBox();
    sign=new T.Mesh(g,signMat);
    sign.scale.setScalar(3.52/g.boundingBox.getSize(V()).x);
    sign.position.set(...signCentre);
    light.setSign(backlight(g,sign.scale.x));
    room.add(sign);
    refresh();
  }).catch(()=>{if(active)location.replace('#/');});

  function assemble(t) {
    for(const part of parts) {
      const mesh=solids[part.id], uniforms=mesh.material.uniforms;
      const {move,centre}=part;
      let settle=S(t,1.1,3.16);
      if(move) {
        const [x,y,z,start,end]=move, q=cubic(clamp((t-start)/(end-start),0,1));
        mesh.visible=q>0;
        mesh.position.set(...centre).addScaledVector(V(x,y,z),1-q);
        settle=S(q,.35,1);
        uniforms.moving.value=1-settle;
      }
      if(centre[2]<-3.9)settle=1;
      uniforms.settled.value=settle;
    }
    const {shutter,jamb,lining,soffit}=solids;
    shutter.material.uniforms.settled.value=0;
    shutter.visible=t<3.25;
    const open=S(t,2.27,3.25);
    shutter.position.set(portal+open*2.16,1.41,-2-.10*S(t,2.26,2.42));
    for(const mesh of [jamb,lining,soffit]){
      mesh.visible=open>0;
      mesh.position.z=mix(-3.81,-2.35,open);
      mesh.material.uniforms.settled.value=1;
    }
    if(sign) {
      const reveal=S(t,2.98,3.56);
      sign.visible=reveal>0;
      sign.position.z=signCentre[2]-.026+.069*reveal;
      signMat.emissiveIntensity=1.64*S(t,3.24,4.16);
    }
  }

  function leave(){
    if(!active)return;
    active=false;
    root.classList.remove('exhibiting','ready');
    h.lastShadow=-1;
  }

  function draw(t,u){
    active=true;last=[t,u];
    root.classList.add('exhibiting');
    root.classList.toggle('ready',t>.51);
    const w=canvas.parentElement.clientWidth, height=canvas.parentElement.clientHeight;
    if(!w || !height)return;
    if(h.camera.aspect!==w/height || renderer.getSize(new T.Vector2()).x!==w)h.setSize(w,height);
    camera.aspect=w/height;
    const {eye,aim,origin,fov,build}=route(u,camera.aspect,t);
    const join=S(u,.824,1);
    assemble(t);
    const galleryPass=()=>{
      camera.position.copy(eye);
      camera.lookAt(aim);
      camera.updateProjectionMatrix();
      light.render(room,camera,solids.floor,t,u);
    };
    camera.fov=fov;
    camera.zoom=1;
    if(u<.09) { galleryPass();return; }

    const p=.064+.296*build;
    h.frame(p,-1,p,()=>{
      const c=h.camera,scene=h.scene,bg=scene.background,fog=scene.fog;
      const near=c.near,far=c.far,zoom=c.zoom;
      eye.lerp(c.position.clone().multiplyScalar(.05).add(origin),join);
      aim.lerp(h.aim.clone().multiplyScalar(.05).add(origin),join);
      camera.zoom=mix(1,zoom,join);
      camera.fov=mix(fov,c.fov,join);
      // Identical projection and depth ranges let the physical portal and
      // plinth occlude the model properly, even during a reverse crossing.
      camera.near=mix(.025,near*.05,join);
      camera.far=mix(65,far*.05,join);
      const shadowUpdate=renderer.shadowMap.needsUpdate;
      galleryPass();
      c.position.copy(eye).sub(origin).multiplyScalar(20);
      c.lookAt(aim.clone().sub(origin).multiplyScalar(20));
      c.near=camera.near*20;c.far=camera.far*20;
      c.zoom=camera.zoom;c.fov=camera.fov;
      c.updateProjectionMatrix();
      scene.background=null;
      const density=fog.density;
      fog.density=density*S(join,.55,1);
      h.siteGround.visible=join>.97;
      receiver.visible=!h.siteGround.visible;
      receiver.position.y=(.8803-origin.y)*20;
      renderer.autoClear=false;
      renderer.shadowMap.needsUpdate=shadowUpdate;
      const roof=h.roof, walls=roof.parent, lift=roof.position.y;
      if(p<.22){
        roof.visible=p>.18;
        roof.scale.set(S(p,.18,.208),1/walls.scale.y,1);
        roof.position.y=(2.05-walls.position.y)/walls.scale.y;
      }
      renderer.render(scene,c);
      roof.position.y=lift;
      roof.scale.setScalar(1);
      roof.visible=true;
      renderer.autoClear=true;
      scene.background=bg;fog.density=density;h.siteGround.visible=true;receiver.visible=false;
      c.near=near;c.far=far;c.zoom=zoom;
    });
  }
  return {draw,leave};
}
