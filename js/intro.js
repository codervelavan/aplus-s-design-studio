import { plates } from './drawing-plates.js';

const svgNS = 'http://www.w3.org/2000/svg';
const quiet = matchMedia('(prefers-reduced-motion: reduce)');

function overlay(profile) {
  const plate = plates[profile];
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + plate.width + ' ' + plate.height);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const d of plate.paths) {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('pathLength', '1');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(path);
  }
  return svg;
}

export function initIntro() {
  const root = document.querySelector('#cinema');
  const frame = root.querySelector('.drawing-frame');
  let timeline, revision = 0, width = innerWidth, active = false;

  function animate(progress = 0) {
    timeline?.scrollTrigger?.kill();
    timeline?.kill();
    const enabled = Boolean(!quiet.matches && !navigator.connection?.saveData && window.ScrollTrigger && window.gsap);
    root.classList.toggle('drawing-motion', enabled);
    frame.removeAttribute('style');
    const paths = frame.querySelectorAll('path');
    for (const path of paths) path.removeAttribute('style');
    if (!enabled) return;
    timeline = gsap.timeline({scrollTrigger: {
      trigger: root, start: 'top 65px', end: 'bottom bottom', scrub: true
    }});
    paths.forEach((path, i) => timeline.fromTo(path, {strokeDashoffset:1}, {strokeDashoffset:0, duration:.45, ease:'none'},i*.24));
    timeline.to(frame, {'--photo-opacity':0, duration:.55, ease:'none'},.45);
    timeline.progress(progress);
    timeline.scrollTrigger.refresh();
    timeline.scrollTrigger.update();
  }

  async function mount() {
    const id = ++revision;
    const profile = studioEntry.profile();
    const progress = timeline?.progress() || 0;
    if (!frame.querySelector('picture') || frame.dataset.profile !== profile) {
      const replacement = studioEntry.picture(profile);
      replacement.hidden = true;
      root.append(replacement);
      try { await replacement.querySelector('img').decode(); } catch { /* Keep the previous frame when available. */ }
      replacement.remove();
      replacement.hidden = false;
      if (id !== revision || !active) return;
      if (!replacement.querySelector('img').naturalWidth && frame.firstElementChild) return;
      frame.replaceChildren(replacement);
      frame.dataset.profile = profile;
    }
    if (!frame.querySelector('svg')) frame.append(overlay(profile));
    root.dataset.profile = profile;
    animate(progress);
  }

  function resize(event) {
    if (!active || (width === innerWidth && event.type === 'resize')) return;
    width = innerWidth;
    revision++;
    if (frame.dataset.profile !== studioEntry.profile()) mount();
    else timeline?.scrollTrigger?.refresh();
  }
  addEventListener('resize', resize);
  screen.orientation?.addEventListener('change',resize);
  quiet.addEventListener('change',()=>{if(active) animate();});
  return function show(home) {
    if (active === home) return;
    active = home;
    revision++;
    if (home) mount();
    else {
      timeline?.scrollTrigger?.kill();
      timeline?.kill();
      timeline = undefined;
    }
  };
}
