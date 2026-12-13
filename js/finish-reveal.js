import { stops } from './landing-travel.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const base='./assets/matched/';
export function createFinishReveal(canvas, onDecoded){
  const view=canvas.parentElement;
  const layer=document.createElement('div');
  layer.className='matched-finish';layer.setAttribute('aria-hidden','true');
  canvas.after(layer);
  const cache=new Map();
  let requested='',shown='';
  function load(name){
    if(!cache.has(name)){
      const image=new Image();image.alt='';image.src=base+name+'.webp';
      cache.set(name,image.decode().then(()=>image,()=>null));
      if(cache.size>12)cache.delete(cache.keys().next().value);
    }
    return cache.get(name);
  }
  function hide(){requested=shown='';layer.hidden=true;}
  hide();
  function draw(stop,t,still=false,custom=null){
    const profile=view.clientWidth<view.clientHeight?'tall':'wide';
    const exterior=stop.id==='exterior';
    const distance=t*(exterior?3.25:2.25);
    const edge=still?1:clamp(exterior?distance:Math.min(distance,2.25-distance));
    const orbit=exterior && !still?Math.round(clamp((distance-1.25)/1.5)*24):0;
    const name=orbit?'orbit-'+profile+'-'+orbit:stop.id+'-'+profile;
    layer.style.setProperty('--edge',(edge*104-2)+'%');
    if(custom){
      requested=shown='custom';
      if(layer.firstChild!==custom)layer.replaceChildren(custom);
      layer.hidden=false;return;
    }
    if(name===requested)return;
    if(!orbit || !(shown==='exterior-'+profile || shown.startsWith('orbit-'+profile)))layer.hidden=true;
    requested=name;
    load(name).then(image=>{
      if(!image || requested!==name)return;
      layer.replaceChildren(image);layer.hidden=false;shown=name;
      if(orbit===24)onDecoded();
      if(exterior && orbit<24)load('orbit-'+profile+'-'+(orbit+1));
    });
  }
  function warm(p){
    const stop=stops.find(s=>s.pose>=p);
    if(stop && stop.pose-p<.03)load(stop.id+'-'+(view.clientWidth<view.clientHeight?'tall':'wide'));
  }
  return {draw,hide,warm,orbitComplete:()=>shown==='custom' || shown.endsWith('-24')};
}
