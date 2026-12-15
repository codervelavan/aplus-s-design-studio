import * as T from '../reveal/three.module.min.js';
import { atlasWidth, atlasHeight, reflectance } from './gallery-design.js';

// Each surface retains its own light field in local coordinates as it moves.
// The small inset on the six outer edges produces a crisp mitred highlight.
export function volumeGeometry(part) {
  const {size,tiles} = part;
  const geo = new T.BoxGeometry(...size,3,3,3);
  const {position,normal,uv} = geo.attributes;
  const indices=[];
  const r = part.move ? .009 : 0;
  for(let f=0; f<6; f++) {
    const tile = tiles[f];
    if(!tile)continue;
    const {start,count} = geo.groups[f];
    indices.push(...geo.index.array.subarray(start,start+count));
    const a=f>>1, j=(a+1)%3, k=(a+2)%3;
    for(let n=f*16; n<(f+1)*16; n++){
      const p=new T.Vector3().fromBufferAttribute(position,n).toArray();
      if(r){
        const dir=[0,0,0];
        for(let ax=0;ax<3;ax++){
          const half=size[ax]*.5;
          if(Math.abs(p[ax])>half-.001)dir[ax]=Math.sign(p[ax]);
          p[ax]=Math.sign(p[ax])*(half-r);
        }
        const edge=new T.Vector3(...dir).normalize();
        normal.setXYZ(n,...edge.toArray());
        for(let ax=0;ax<3;ax++)p[ax]+=r*edge.getComponent(ax);
        position.setXYZ(n,...p);
      }
      const u=.5+p[j]/size[j], v=.5+p[k]/size[k];
      uv.setXY(n,(tile.x+.5+u*(tile.w-1))/atlasWidth,(tile.y+.5+v*(tile.h-1))/atlasHeight);
    }
  }
  geo.setIndex(indices);
  geo.clearGroups();
  return geo;
}

// Project the actual bevelled letters onto the wall. The broad and narrow
// penumbras share the same silhouette and perspective as the physical type.
export function backlight(geometry,scale) {
  const width=1536,height=412;
  const make=()=>Object.assign(document.createElement('canvas'),{width,height});
  const stencil=make(),ctx=stencil.getContext('2d');
  const positions=geometry.attributes.position, list=geometry.index.array;
  const u=i=>width*(.5+positions.getX(i)*scale/3.96);
  const v=i=>height*(.5-positions.getY(i)*scale/1.06);
  ctx.beginPath();
  for(let i=0;i<list.length;i+=3){
    const a=list[i],b=list[i+1],c=list[i+2];
    if(positions.getZ(a)<0 || positions.getZ(b)<0 || positions.getZ(c)<0)continue;
    ctx.moveTo(u(a),v(a));ctx.lineTo(u(b),v(b));ctx.lineTo(u(c),v(c));ctx.closePath();
  }
  ctx.fillStyle='#fff';ctx.fill();
  const result=make(),out=result.getContext('2d');
  out.fillStyle='#000';out.fillRect(0,0,width,height);
  for(const [blur,strength] of [[34,.88],[12,.82],[4,.54]]){
    out.filter='blur('+blur+'px)';
    out.globalAlpha=strength;
    out.drawImage(stencil,0,0);
  }
  return new T.CanvasTexture(result);
}

function grain() {
  const data=new Uint8Array(256*256);
  let random=9183;
  for(let i=0;i<data.length;i++){
    random=(Math.imul(1664525,random)+1013904223)>>>0;
    data[i]=random>>>24;
  }
  const tex=new T.DataTexture(data,256,256,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

const vertexShader = `
  varying vec3 world, local, n;
  varying vec2 chart;
  void main(){
    vec4 p = modelMatrix * vec4(position,1.);
    world = p.xyz; local = position;
    n = normal;
    chart = uv;
    gl_Position = projectionMatrix * viewMatrix * p;
  }`;

const fragmentShader = `
  varying vec3 world, local, n;
  varying vec2 chart;
  uniform sampler2D irradiance, noiseMap, letters, sheen;
  uniform float density, settled, lamps, moving, progress, lit, bounced, cove, wet;
  uniform vec2 screen;
  void main() {
    vec3 normal = normalize(n);
    vec3 light = pow(max(vec3(0.),texture2D(irradiance,chart).rgb),vec3(2.381))*5.263;
    float level = mix(light.r,light.g,settled);
    // Before the bounced light arrives, keep moving pieces legible against
    // the sky. The baked contact and corner darkening resolve at rest.
    float soft = .67+.39*dot(normal,vec3(-.88,.39,.23));
    level=mix(soft,level,bounced);
    level=mix(level,soft,moving);
    vec3 base = mix(vec3(.936,.958,.967),vec3(1.,.973,.862),smoothstep(.18,1.32,level));
    float power = lamps;
    if(world.z < -3.92)power=cove;
    vec3 illumination = level*base+vec3(1.00,.764,.473)*light.b*power*bounced;
    vec2 uv=world.xz+vec2(.55,1.17)*world.y;
    float mineral=texture2D(noiseMap,uv*.017).r-.5;
    float fleck=texture2D(noiseMap,uv*.72).r-.5;
    vec3 colour = density * illumination * (.998+.028*mineral+.062*fleck);
    #ifdef CROWN
      colour*=1.-.892*max(0.,n.z);
    #endif
    #ifdef SHELL
      float falloff = 1.-.32*smoothstep(-4.,6.,world.x);
      colour*=falloff*(1.-.23*lamps);
    #endif
    #ifdef LAMP_WELL
      colour+=vec3(1.,.86,.53)*lamps*(.19+.5*smoothstep(5.6,6.9,world.y));
    #endif
    // Grazing skylight along the small chamfers.
    colour += .055*abs(1.-max(max(abs(normal.x),abs(normal.y)),abs(normal.z)));
    #ifdef LETTER_WALL
      if(n.z>.8){
        vec2 spot=local.xy/vec2(3.96,1.06)+.5;
        float aura=texture2D(letters,spot).r;
        float trace=smoothstep(-.28,.06,lit*1.28-spot.x);
        colour += vec3(1.,.691,.39)*aura*trace*.43*lit;
      }
    #endif
    #ifdef STONE_FLOOR
      vec3 eye=normalize(cameraPosition-world);
      float fresnel=pow(1.-max(0.,eye.y),4.);
      vec2 reflection=gl_FragCoord.xy/screen;
      reflection.y=1.-reflection.y;
      vec2 jitter=(vec2(mineral,fleck)*.008);
      vec3 reflectionColour=texture2D(sheen,reflection+jitter,1.8).rgb;
      colour=mix(colour,reflectionColour,wet*(.063+.29*fresnel));
      // The foot is in contact with the slab from the instant it rises.
      vec2 contact=max(abs(world.xz-vec2(-1.1,1.2))-vec2(.665,.84),0.);
      colour*=1.-.54*progress*exp(-12.*length(contact));
    #endif
    gl_FragColor=vec4(colour,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    gl_FragColor.rgb+=(dither-.5)*.012;
  }`;

export function galleryLight(h,onLoad) {
  const {renderer}=h;
  const mirror = new T.PerspectiveCamera();
  const scale = new T.Matrix4().makeScale(1,-1,1);
  const reflection = new T.WebGLRenderTarget(384,240,{
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  });
  const common={
    irradiance:{value:null}, noiseMap:{value:grain()}, letters:{value:null},
    sheen:{value:reflection.texture}, screen:{value:new T.Vector2()},
    progress:{value:0},lamps:{value:0},lit:{value:0},bounced:{value:0},cove:{value:0},wet:{value:0}
  };
  let loaded=false;
  const texture = new T.TextureLoader().load('./assets/gallery-light.webp',()=>{
    loaded=true;onLoad();
  });
  texture.flipY=false;
  texture.generateMipmaps=false;
  texture.minFilter=T.LinearFilter;
  common.irradiance.value=texture;
  function material(part) {
    const flag={sign:'LETTER_WALL',floor:'STONE_FLOOR',pediment:'CROWN',screen:'LAMP_WELL'}[part.id];
    const uniforms={...common,density:{value:reflectance[part.finish]},settled:{value:0},moving:{value:0}};
    return new T.ShaderMaterial({
      vertexShader,fragmentShader,uniforms,
      defines:flag?{[flag]:1}:part.move?{}:{SHELL:1}
    });
  }
  function render(room,camera,floor,t,u) {
    const S=T.MathUtils.smoothstep;
    common.bounced.value=loaded?1:0;
    common.progress.value=S(t,.55,1.23);
    common.lit.value=S(t,3.05,4.06);
    common.lamps.value=S(t,2.9,4.38);
    common.cove.value=S(t,3.25,4.35)*(.64+.5*S(u,.15,.46));
    renderer.getDrawingBufferSize(common.screen.value);
    if(u<.68){
      // Mirror the real camera in the honed limestone floor. Only the
      // low-frequency reflection is needed, so render at a small fraction.
      const width=h.softwareRenderer?208:384, height=Math.round(width/camera.aspect);
      if(reflection.width!==width || reflection.height!==height)reflection.setSize(width,height);
      camera.updateMatrixWorld();
      mirror.copy(camera);
      mirror.matrixAutoUpdate=false;
      mirror.matrix.multiplyMatrices(scale,camera.matrixWorld).multiply(scale);
      mirror.matrixWorldNeedsUpdate=true;
      floor.visible=false;
      renderer.setRenderTarget(reflection);
      renderer.render(room,mirror);
      renderer.setRenderTarget(null);
      floor.visible=true;
    }
    common.wet.value=1-S(u,.47,.68);
    renderer.render(room,camera);
  }
  return {material,render,setSign(map){common.letters.value=map;}};
}
