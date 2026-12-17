import * as T from '../reveal/three.module.min.js';

// One pigment study shared by both passage returns and the model backdrop.
function pigment(){
  const tile=document.createElement('canvas');
  tile.width=1536;tile.height=1024;
  const c=tile.getContext('2d');
  c.fillStyle='#e4d6be';c.fillRect(0,0,1536,1024);
  function arch(x,y,r,colour){
    c.fillStyle=colour;c.beginPath();c.moveTo(x-r,1024);
    c.arc(x,y,r,Math.PI,2*Math.PI);c.lineTo(x+r,1024);c.fill();
  }
  arch(202,590,365,'#caa887');
  arch(816,570,430,'#747953');
  arch(1248,745,245,'#444e40');
  c.fillStyle='#b5603e';c.beginPath();c.arc(1222,211,123,0,Math.PI*2);c.fill();
  for(let i=0;i<17;i++){
    c.strokeStyle=i%4?'#f6e5bc':'#c69150';c.lineWidth=i%4?4:7;
    c.beginPath();c.arc(367,711,170+i*19,Math.PI,2*Math.PI);
    c.lineTo(537+i*19,1024);c.stroke();
  }
  let seed=739;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // Broken, dry brush marks and fine mineral aggregate.
  for(let i=0;i<12500;i++){
    c.fillStyle=random()<.5?'#fff9df12':'#4426160e';
    c.fillRect(random()*1536,random()*1024,random()*3,random()*72);
  }
  const pixels=c.getImageData(0,0,1536,1024);
  for(let i=0;i<pixels.data.length;i+=4){
    const d=(random()-.5)*29;
    for(let j=0;j<3;j++)pixels.data[i+j]+=d;
  }
  c.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(tile);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function murals(scene){
  const map=pigment(),panels=[];
  function panel(x,y,z,w,h,rotation,start,end,flip){
    const amount={value:0};
    const mat=new T.MeshStandardMaterial({map,roughness:.98,transparent:true,depthWrite:false});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.coverage=amount;
      shader.fragmentShader='uniform float coverage;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float row=floor(vMapUv.y*340.);
        float bristle=fract(sin(row*13.73)*417.2);
        float edge=vMapUv.x+.065*sin(vMapUv.y*9.)+.048*bristle+.013*sin(row*.7);
        diffuseColor.a*=smoothstep(edge-.035,edge+.035,coverage*1.32-.15);
      `);
    };
    const geo=new T.PlaneGeometry(w,h);
    if(flip){
      const uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
    }
    const m=new T.Mesh(geo,mat);
    m.position.set(x,y,z);m.rotation.y=rotation;scene.add(m);
    panels.push({m,amount,start,end});
  }
  panel(.866,1.41,-2.35,3.08,2.78,Math.PI/2,.125,.325,false);
  panel(2.894,1.41,-2.35,3.08,2.78,-Math.PI/2,.155,.35,true);
  panel(.49,1.95,-11.341,5.22,3.88,0,.29,.54,false);
  return u=>{
    for(const {m,amount,start,end} of panels){
      amount.value=T.MathUtils.smoothstep(u,start,end);
      m.visible=u>start;
    }
  };
}
