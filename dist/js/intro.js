const config = { travel: 600, assembly: [.04,.28], title: [.30,.38], approach: [.38,.52], letters: [.52,.62], wash: [.62,.78], release: [.78,1], loadSecond: .15 };
const clamp = n => Math.max(0, Math.min(1,n));
const range = (p,[a,b]) => clamp((p-a)/(b-a));
const base = './assets/intro/';

export function initIntro() {
  const root = document.querySelector('#cinema');
  const video = root.querySelector('video'), poster = root.querySelector('img');
  const canvas = root.querySelector('canvas'), loader = root.querySelector('.cinema-loader');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('#site-header');
  let active = false, frame = 0, target = 0, requested = 0, timer, fallback = false;
  let trigger;
  function paintFrame() {
    const index = 1 + Math.round(target * 95);
    if (index === requested) return;
    requested = index;
    const image = new Image();
    image.onload = () => {
      if (!active || requested !== index) return;
      canvas.getContext('2d').drawImage(image,0,0,640,360);
      canvas.hidden = false;
      loader.hidden = true;
    };
    image.src = base+'frames/'+String(index).padStart(3,'0')+'.webp';
  }
  function useFrames() {
    if (!active || reduced.matches) return;
    fallback = true;
    paintFrame();
  }
  function seek() {
    clearTimeout(timer);
    if (!active || reduced.matches) return;
    if (fallback) return paintFrame();
    if (!Number.isFinite(video.duration) || video.seeking) {
      timer = setTimeout(useFrames,900);
      return;
    }
    const time = target*(video.duration-1/24);
    if (Math.abs(video.currentTime-time) > .024) {
      video.currentTime = time;
      timer = setTimeout(useFrames,900);
    }
  }
  video.addEventListener('seeked',seek);
  video.addEventListener('loadeddata',()=>{video.classList.add('ready');loader.hidden=true;seek();});
  video.addEventListener('loadedmetadata',()=>{loader.textContent='50%';seek();});
  video.addEventListener('error',useFrames);
  function draw() {
    frame=0;
    if (!active) return;
    const rect=root.getBoundingClientRect();
    const p=clamp(-rect.top/Math.max(1,root.offsetHeight-root.firstElementChild.offsetHeight));
    header.classList.toggle('over-cinema',rect.bottom>header.offsetHeight && rect.top<=header.offsetHeight && p<.72);
    if(reduced.matches) {root.firstElementChild.style.clipPath='';return;}
    root.style.setProperty('--progress',p);
    root.style.setProperty('--title',range(p,config.title)*(1-range(p,config.wash)));
    root.style.setProperty('--wash',range(p,config.wash));
    // Open a rectangular aperture onto the actual house beneath the stage.
    const opening = range(p,config.release);
    const left = 50*(1-opening), right = 100-left;
    root.firstElementChild.style.clipPath = opening ? `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${left}% ${left}%,${left}% ${right}%,${right}% ${right}%,${right}% ${left}%,${left}% ${left}%)` : '';
    
    root.querySelector('b').textContent=Math.round(p*100)+'%';
    target=range(p,config.assembly);
    if (!video.seeking) seek();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
  function sync() {
    const home = !location.hash || location.hash==='#/';
    // Keep home geometry for section anchors and history restoration.
    root.hidden = !home && !poster.hasAttribute('src');
    if(!home){active=false;clearTimeout(timer);header.classList.remove('over-cinema');return;}
    active=true;root.hidden=false;
    root.classList.toggle('static',reduced.matches);
    root.style.setProperty('--travel',config.travel+'svh');
    poster.src=base+(reduced.matches?'clip1-last.jpg':'clip1-first.jpg');
    loader.hidden=reduced.matches || video.readyState>=2;
    if (!reduced.matches && !video.hasAttribute('src')) {
      video.src=base+'clip1-'+(innerWidth<768 || navigator.connection?.saveData?'mobile':'scrub')+'.mp4';
    }
    if(!trigger && window.ScrollTrigger) trigger=ScrollTrigger.create({trigger:root,start:'top top',end:'bottom top',onUpdate:schedule});
    draw();
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('hashchange',sync);
  reduced.addEventListener('change',sync);
  sync();
}
