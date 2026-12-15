import { buildWing } from './studio-wing.js';

export function connectStudio(h, canvas, journey, restore, selectSample, suspendFilm) {
  const origin = canvas.parentNode;
  const marker = document.createComment('house canvas');
  origin.insertBefore(marker, canvas);
  const shell = document.createElement('div');
  shell.className = 'studio-world';
  shell.hidden = true;
  const arrival=new Image();
  arrival.alt='';
  arrival.className='studio-arrival';
  shell.append(arrival);
  document.body.prepend(shell);
  const grid = document.querySelector('#featured-grid');
  const home = document.querySelector('#home-view');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lost = false;
  let wing, active = false, last = -1, width, height, stops;
  document.body.classList.add('has-studio-world');
  const sampleBar=document.createElement('div');
  sampleBar.className='world-samples';
  for(const [key,label] of [['timber','Timber'],['stone','Stone'],['sofa','Upholstery']]){
    const button=document.createElement('button');
    button.type='button';button.className='btn-outline';button.dataset.sample=key;button.textContent=label;
    button.onclick=()=>{button.textContent=label+' · '+selectSample(key);};
    sampleBar.append(button);
  }
  document.querySelector('#services .section-head').after(sampleBar);
  function hit(event){
    if(!active || event.target.closest('a,button,input,select,textarea,form,nav'))return;
    h.pointer.set(2*event.clientX/innerWidth-1,1-2*event.clientY/innerHeight);
    h.ray.setFromCamera(h.pointer,h.camera);
    return h.ray.intersectObjects([...wing.exhibits,...wing.samples],false)[0]?.object;
  }
  function pick(event){
    const object=hit(event);
    if(object?.userData.slug){
      document.querySelector('#featured-grid a[href="#/project/'+object.userData.slug+'"]')?.click();
    } else if(object)sampleBar.querySelector('[data-sample="'+object.name+'"]')?.click();
  }
  let highlighted;
  function highlight(object){
    if(highlighted===object)return;
    if(highlighted)highlighted.material=highlighted.userData.original;
    highlighted=object;
    if(object){
      object.userData.original=object.material;
      object.userData.highlight ||= object.material.clone();
      object.userData.highlight.copy(object.material);
      object.userData.highlight.color.offsetHSL(0,0,.15);
      if(object.userData.highlight.emissive)object.userData.highlight.emissive.setHex(0x403325);
      else object.userData.highlight.color.setHex(0xffe2a6);
      object.material=object.userData.highlight;
    }
    h.wingDirty=true;
    document.body.classList.toggle('over-exhibit',!!object);
  }
  document.addEventListener('pointermove',event=>{
    if(active && event.pointerType==='mouse')highlight(hit(event));
  },{passive:true});
  document.addEventListener('focusin',event=>{
    if(!active)return;
    const key=event.target.dataset.sample;
    const slug=event.target.closest('#featured-grid a')?.hash.split('/').pop();
    highlight(wing.samples.find(item=>item.name===key)||wing.exhibits.find(item=>item.userData.slug===slug));
  });
  document.addEventListener('click',pick);
  function measure() {
    const top = el => el.getBoundingClientRect().top + scrollY;
    const stage = grid.firstElementChild;
    if (!stage || !home.getClientRects().length) return;
    const base = top(grid) - (parseFloat(getComputedStyle(stage).top) || 0);
    const travel = grid.offsetHeight - stage.offsetHeight;
    stops = [top(journey)+journey.offsetHeight-innerHeight, ...[0,1,2,3].map(i=>base+travel*(i+.68)/4),
      ...['services','studio','contact'].map(id=>top(document.getElementById(id)))];
    last = -1;
  }
  const observer = new ResizeObserver(measure);
  [journey,grid,home].forEach(el=>observer.observe(el));
  window.addEventListener('resize',measure);
  window.ScrollTrigger?.addEventListener('refresh',measure);
  function update() {
    if (document.hidden || !stops) return;
    const enabled = studioEntry.resolve().view === "house" && home.getClientRects().length && !lost && !reduced.matches && scrollY > stops[0];
    if (Boolean(enabled) !== active) {
      active = Boolean(enabled);
      document.body.classList.toggle('in-wing',active);
      shell.hidden = !active;
      if (active) {
        const profile=innerWidth<innerHeight?'tall':'wide';
        arrival.src='./assets/matched/orbit-'+profile+'-24.webp';
        suspendFilm();
        wing ||= buildWing(h);
        wing.root.visible = true;
        shell.append(canvas);
        h.frame(1);
        wing.enter();
        last = -1;
      } else {
        highlight(undefined);
        marker.after(canvas);
        wing.reset();
        wing.root.visible = false;
        h.setSize(origin.clientWidth || innerWidth,origin.clientHeight || innerHeight);
        restore();
      }
    }
    if (!active) return;
    if (width !== innerWidth || height !== innerHeight || last === -1) {
      width=innerWidth; height=innerHeight; h.setSize(width,height);
    }
    let i=1;
    while(i<stops.length-1 && scrollY>stops[i]) i++;
    const fraction=Math.max(0,Math.min(1,(scrollY-stops[i-1])/Math.max(1,stops[i]-stops[i-1])));
    const p=i===1?3*fraction:i+1+fraction;
    if(p===last && !h.wingDirty) return;
    const opening=Math.min(1,p/.56);
    arrival.style.opacity=String(1-opening*opening*(3-2*opening));
    arrival.hidden=opening>=1;
    if (h.softwareRenderer) {
      const movingDpr = Math.min(.55, 480 / width);
      if (h.renderer.getPixelRatio() !== movingDpr) h.renderer.setPixelRatio(movingDpr);

    }
    wing.sample(p);
    last=p; h.wingDirty=false;
    shell.dataset.pose=p.toFixed(4);
    shell.dataset.triangles=h.renderer.info.render.triangles;
    shell.dataset.calls=h.renderer.info.render.calls;
    shell.dataset.textures=h.renderer.info.memory.textures;
  }
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault(); lost=true;});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;last=-1;});
  const initialWorld=history.state?.studioWorld;
  let remembered;
  window.addEventListener('scrollend',()=>{
    if(active)history.replaceState({...history.state,studioWorld:{p:last,hash:location.hash}},'');
    else if(history.state?.studioWorld)history.replaceState({...history.state,studioWorld:null},'');
  });
  window.addEventListener('pagehide',()=>{
    if(active) history.replaceState({...history.state,studioWorld:{p:last,hash:location.hash}},'');
  });
  function restorePose(p){
    const i=p<=3?1:Math.min(stops.length-1,Math.ceil(p)-1);
    const t=i===1?p/3:p-i-1;
    window.scrollTo({top:stops[i-1]+(stops[i]-stops[i-1])*t,behavior:'instant'});
  }
  window.addEventListener('orientationchange',()=>{if(active)remembered=last;});
  window.addEventListener('resize',()=>{
    if(remembered!=null){measure();restorePose(remembered);remembered=null;}
  });
  window.addEventListener('load',()=>{
    const saved=initialWorld;
    if(saved?.hash===location.hash && performance.getEntriesByType('navigation')[0]?.type==='reload'){
      requestAnimationFrame(()=>{measure();if(stops)restorePose(saved.p);});
    }
  });
  window.gsap.ticker.add(update);
  measure();
  return ()=>active;
}
