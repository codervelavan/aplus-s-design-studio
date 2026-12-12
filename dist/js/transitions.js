const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export function bindRouteWipe(swap, current) {
  const veil=document.createElement('div');
  veil.className='route-veil';
  veil.setAttribute('aria-hidden','true');
  veil.append(...Array.from({length:5},()=>document.createElement('i')));
  document.body.append(veil);
  let timeline;
  const primary = hash => /^#\/(?:$|library$|contact$|about$|project\/)/.test(hash || '#/');
  addEventListener('hashchange',()=>{
    timeline?.kill();
    if(!primary(location.hash) || !primary(current()) || reduced.matches || !window.gsap){
      veil.hidden=true; swap(); return;
    }
    veil.hidden=false;
    timeline=gsap.timeline({onComplete:()=>{veil.hidden=true;}});
    timeline.fromTo(veil.children,{scaleY:0,transformOrigin:'bottom'},{scaleY:1,duration:.25,stagger:.025,ease:'power3.out'})
      .call(()=>swap()).to(veil.children,{scaleY:0,transformOrigin:'top',duration:.25,stagger:.025,ease:'power3.in'});
  });
  veil.hidden=true;
}
export function revealSections(){
  if(reduced.matches || !window.gsap || !window.ScrollTrigger)return;
  for(const section of document.querySelectorAll('#featured-projects,#services,.plate-section,#studio,#contact')){
    const heading=section.querySelector('h2');
    const words=heading.textContent.trim().split(/\s+/);
    heading.replaceChildren();
    const rows=[];
    for(const word of words){
      const span=document.createElement('span');
      span.style.display='inline-block';span.textContent=word;
      heading.append(span,' ');
      if(rows.at(-1)?.top!==span.offsetTop)rows.push({top:span.offsetTop,words:[]});
      rows.at(-1).words.push(span);
    }
    const timeline=gsap.timeline({scrollTrigger:{trigger:section,start:'top 93%',once:true}});
    rows.forEach((row,i)=>timeline.from(row.words,{clipPath:'inset(100% 0 0)',y:16,duration:.9,ease:'power3.out'},i*.08));
    timeline.from(section.querySelectorAll('.section-note,.studio-lead,.process-row,.form-two,.discipline-list article,.contact-intro>p,.text-link'),{y:64,opacity:0,duration:.9,stagger:.065,ease:'power3.out',clearProps:'transform,opacity'},0);
  }
  for(const row of document.querySelectorAll('.process-row')){
    row.insertAdjacentHTML('beforeend','<svg viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true"><path d="M0 .5H100" pathLength="1"/></svg>');
    gsap.fromTo(row.querySelector('path'),{strokeDashoffset:1},{strokeDashoffset:0,duration:.9,scrollTrigger:{trigger:row,start:'top 95%',once:true}});
  }
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const label=document.createElement('span');label.className='view-cursor';label.textContent='View';label.hidden=true;label.setAttribute('aria-hidden','true');document.body.append(label);
  document.addEventListener('pointermove',e=>{
    label.hidden=!e.target.closest('.project-card,.library-lead-card');
    if(!label.hidden)label.style.transform='translate('+ (e.clientX+14)+'px,'+(e.clientY+14)+'px)';
  });
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)label.hidden=true;});
}
