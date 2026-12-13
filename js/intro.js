const config = { travel: 600, assembly: [.04,.28], title: [.30,.38], approach: [.38,.52], letters: [.52,.62], wash: [.62,.78], release: [.78,1], loadSecond: .15, secondReady: false };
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
  let trigger, lastSeek, failedSeeks = 0;
  // These block glyphs share a five-by-seven grid, in source-video coordinates.
  const glyphs = {
    A:'M0 7V2L2 0H3L5 2V7H4V4H1V7ZM1 3H4L2.5 1Z',
    '+':'M2 1H3V3H5V4H3V6H2V4H0V3H2Z',
    S:'M5 0V1H1V3H5V7H0V6H4V4H0V0Z',
    D:'M0 0H3L5 2V5L3 7H0ZM1 1V6H3L4 5V2L3 1Z',
    E:'M0 0H5V1H1V3H4V4H1V6H5V7H0Z',
    I:'M1 0H4V1H3V6H4V7H1V6H2V1H1Z',
    G:'M5 0V1H1V6H4V4H3V3H5V7H0V0Z',
    N:'M0 7V0H1L4 5V0H5V7H4L1 2V7Z',
    T:'M0 0H5V1H3V7H2V1H0Z',
    U:'M0 0H1V6H4V0H5V7H0Z',
    O:'M0 0H5V7H0ZM1 1V6H4V1Z'
  };
  const wall = document.createElement('div');
  wall.className='cinema-wall';
  const letters=[...'A+S DESIGN STUDIO'];
  wall.innerHTML='<svg aria-hidden="true" viewBox="0 0 102 9"><defs><filter id="amber-halo" x="-25%" y="-80%" width="150%" height="260%"><feGaussianBlur stdDeviation=".45"/></filter></defs><g id="wall-type">'+letters.map((letter,i)=>glyphs[letter]?'<g transform="translate('+6*i+' 1)"><path fill-rule="evenodd" d="'+glyphs[letter]+'"/></g>':'').join('')+'</g><use href="#wall-type" filter="url(#amber-halo)"/></svg>';
  const second=document.createElement('video');
  second.muted=true;second.playsInline=true;second.width=1280;second.height=720;
  second.setAttribute('aria-hidden','true');
  video.after(second,wall);
  function updateSecond(p){
    if(!config.secondReady || p<=config.loadSecond && !second.hasAttribute('src'))return;
    if(!second.hasAttribute('src'))second.src=base+'clip2-'+(innerWidth<768 || navigator.connection?.saveData?'mobile':'scrub')+'.mp4';
    if(second.readyState<2)return;
    const progress=range(p,[config.approach[0],config.wash[1]]);
    const time=progress*Math.max(0,second.duration-1/24);
    if(!second.seeking && Math.abs(second.currentTime-time)>.024)second.currentTime=time;
    second.style.opacity=range(p,config.approach);
    const scale=Math.max(root.clientWidth/second.videoWidth,second.clientHeight/second.videoHeight);
    wall.style.width=second.videoWidth*scale+'px';wall.style.height=second.videoHeight*scale+'px';
    wall.style.opacity=range(p,config.letters)*(1-range(p,config.wash));
    wall.querySelectorAll('path').forEach((path,i)=>{
      const reveal=clamp(range(p,config.letters)*2-i*.065);
      path.style.transform='translateY('+((1-reveal)**2*7)+'px)';
      path.style.clipPath='inset(0 0 '+((1-reveal)*100)+'% 0)';
    });
  }
  second.addEventListener('loadeddata',schedule);
  second.addEventListener('seeked',schedule);
  root.querySelector('.cinema-skip').addEventListener('click',event=>{
    event.preventDefault();
    const house=document.querySelector('#house-section');
    house.tabIndex=-1;
    house.scrollIntoView({behavior:'instant'});
    house.focus({preventScroll:true});
  });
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
      if(video.seekable.length && video.seekable.end(video.seekable.length-1)<time-.05){
        useFrames();
        return;
      }
      lastSeek=time;
      video.currentTime = time;
      timer = setTimeout(useFrames,900);
    }
  }
  video.addEventListener('seeked',()=>{
    if (lastSeek !== undefined && Math.abs(lastSeek-video.currentTime)>.12) failedSeeks++;
    else failedSeeks=0;
    if(failedSeeks>=2)useFrames();
    else seek();
  });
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
    updateSecond(p);
    if (!video.seeking) seek();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
  function sync() {
    const home = !location.hash || location.hash==='#/';
    // Keep home geometry for section anchors and history restoration.
    root.hidden = !home && !poster.hasAttribute('src');
    if(!home && !(poster.hasAttribute('src') && !/^#\/(library|project)/.test(location.hash))){active=false;clearTimeout(timer);header.classList.remove('over-cinema');return;}
    active=true;root.hidden=false;document.documentElement.classList.remove("canyon-entry");
    root.classList.toggle('static',reduced.matches);
    root.style.setProperty('--travel',config.travel+'svh');
    poster.fetchPriority='high';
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
