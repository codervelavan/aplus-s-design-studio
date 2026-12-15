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
  for (const section of document.querySelectorAll('#featured-projects, #services')) {
    const rule = document.createElement('div');
    rule.className = 'drawing-rule';
    rule.setAttribute('aria-hidden','true');
    section.querySelector('.section-head').before(rule);
    gsap.from(rule, {scaleX:0, transformOrigin:'left', ease:'none',
      scrollTrigger:{trigger:section,start:'top 98%',end:'top 65%',scrub:true}});
  }
}
