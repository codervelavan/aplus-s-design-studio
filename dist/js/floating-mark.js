import * as T from '../reveal/three.module.min.js';

async function loadSign(element){
  const response=await fetch('./assets/matched/studio-sign.bin');
  if(!response.ok)throw Error('Sign geometry unavailable');
  const buffer=await response.arrayBuffer();
  const count=new DataView(buffer).getUint32(0,true);
  const packed=new Int16Array(buffer,4,count*6);
  const attributes=Float32Array.from(packed,x=>x/4096);
  const geometry=new T.BufferGeometry();
  const data=new T.InterleavedBuffer(attributes,6);
  geometry.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));
  geometry.setAttribute('normal',new T.InterleavedBufferAttribute(data,3,3));
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(buffer,4+count*12),1));
  geometry.center();geometry.computeBoundingBox();
  const extent=geometry.boundingBox.getSize(new T.Vector3());
  const scene=new T.Scene();
  const sign=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x526047,metalness:.32,roughness:.42}));
  scene.add(sign,new T.HemisphereLight(0xfff3d9,0x746d5e,1.9));
  const key=new T.DirectionalLight(0xffead3,3.2);
  key.position.set(-3,5,7);scene.add(key);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setSize(420,Math.ceil(420*extent.y/extent.x),false);
  const camera=new T.OrthographicCamera(-extent.x*.51,extent.x*.51,extent.y*.55,-extent.y*.55,.01,20);
  camera.position.z=5;
  element.append(renderer.domElement);
  let previous=-1;
  function draw(t){
    if(previous===t)return;
    sign.rotation.y=-(1-t)*.8;sign.rotation.x=(1-t)*.16;
    renderer.render(scene,camera);previous=t;
  }
  renderer.domElement.addEventListener('webglcontextlost',()=>{renderer.domElement.hidden=true;element.classList.remove('with-mesh');});
  draw(0);element.classList.add('with-mesh');
  return draw;
}

export function createFloatingMark(view,reduced){
  const mark=document.createElement('div'),solid=document.createElement('div');
  mark.className='house-sign';solid.className='house-sign-solid';mark.append(solid);
  mark.hidden=true;mark.setAttribute('aria-hidden','true');document.body.append(mark);
  const source=document.querySelector('.brand-mark');
  const face=document.createElement('span');
  face.className='brand-mark house-sign-face front';face.innerHTML=source.innerHTML;solid.append(face);
  const anchors={};
  let last=0,loading,draw;
  function warm(){
    if(!loading && !reduced.matches)loading=loadSign(solid).then(render=>{draw=render;update();}).catch(()=>{});
    for(const profile of ['wide','tall']){
      if(anchors[profile])continue;
      anchors[profile]=[.5,.5];
      fetch('./assets/matched/logo-'+profile+'.json').then(r=>r.json()).then(point=>{anchors[profile]=point;update();}).catch(()=>{});
    }
  }
  function update(value=last){
    last=value;
    const home=!document.querySelector('#home-view').hidden && !/^#\/(?:library|project)/.test(location.hash);
    mark.hidden=!home || value<=0;
    if(mark.hidden){document.body.classList.remove('sign-docked');return;}
    warm();
    const rect=view.getBoundingClientRect(),profile=rect.width<rect.height?'tall':'wide';
    const t=reduced.matches?1:value*value*(3-2*value);
    const [u,v]=anchors[profile],ratio=profile==='wide'?1280/480:672/704;
    const height=Math.max(rect.height,rect.width/ratio);
    const x=rect.left+rect.width/2+(u-.5)*height*ratio, y=rect.top+rect.height/2+(v-.5)*height;
    // Dock over the original brand link, leaving its hit area and keyboard focus intact.
    const dest=source.getBoundingClientRect();
    mark.style.left=(x*(1-t)+(dest.left+dest.width/2)*t)+'px';
    mark.style.top=(y*(1-t)+(dest.top+dest.height/2)*t-Math.sin(Math.PI*t)*42)+'px';
    solid.style.transform='scale('+(.12+.88*t)+')';
    draw?.(t);
    mark.style.opacity=Math.min(1,value*6);
    document.body.classList.toggle('sign-docked',t>.98);
  }
  addEventListener('scroll',()=>update(),{passive:true});
  addEventListener('resize',()=>update());addEventListener('hashchange',()=>update());
  return {update,warm};
}
