import {living} from './living.js?v=evening-1';
import { orchestration, scoreAt } from './score.js?v=evening-1';
import { readFinishes, saveFinishes } from './finishes.js';
import { connectStudio } from './connect-studio.js';
import { cameraAtScroll, scrollAtCamera } from './landing-travel.js';
import { stops, travelLength } from './landing-travel.js';
import { createFinishReveal } from './finish-reveal.js';

import { createFloatingMark } from './floating-mark.js';
import { rooms, finishedPose } from './rooms.js?v=evening-1';

import { openingPose } from './opening-pose.js';
import { createGallery } from './gallery.js?v=pigment-5';
import { House } from '../reveal/architecture.js?v=pigment-5';

const CHAPTERS = [
  {
    min: 0.0,
    at: 0.03,
    part: 'existing',
    fig: 'House study     /     01',
    title: 'The plan',
    copy: 'Five rooms wrap around a central passage.',
    cta: ['Raise the frame', 0.14],
    callouts: [
      { id: 'roof', label: '01 · Overhang Canopy', ox: -10, oy: -8 },
      { id: 'court', label: '02 · Reflecting Court', ox: -8, oy: 10 },
    ],
  },
  {
    min: 0.1,
    at: 0.16,
    part: 'plan',
    fig: 'House study     /     02',
    title: 'The frame',
    copy: 'A steel frame keeps the span between living and dining open.',
    cta: ['Reveal the openings', 0.27],
    callouts: [
      { id: 'grid', label: '03 · Steel Column Grid', ox: -14, oy: -7 },
      { id: 'roof', label: '04 · Lifted Roof Plane', ox: 10, oy: -6 },
    ],
  },
  {
    min: 0.22,
    at: 0.34,
    part: 'openings',
    fig: 'House study     /     03',
    title: 'The threshold',
    copy: 'A timber door pivots between two walls of glass.',
    cta: ['Enter the living room', 0.5125],
    callouts: [
      { id: 'pivot', label: '05 · Timber Pivot Door', ox: 12, oy: -8 },
      { id: 'glazing', label: '06 · Perimeter Glazing', ox: -14, oy: -6 },
    ],
  },
  {
    min: rooms[0].start,
    at: rooms[0].arrival,
    part: 'room',
    fig: 'FIG. 04 / ROOM VOLUMES — LIVING',
    title: 'Room to slow down.',
    copy: 'Low upholstery and wide oak planks soften the glazed edge. Use the room tabs to step across connected interior volumes.',
    roomIndex: 0,
    callouts: [
      { id: 'sofa', label: '07 · Low Modular Seating', ox: -12, oy: -10 },
      { id: 'stone', label: '08 · Honed Stone Table', ox: 12, oy: 8 },
    ],
  },
  {
    min: rooms[1].start,
    at: rooms[1].arrival,
    part: 'room',
    fig: 'FIG. 04 / ROOM VOLUMES — KITCHEN',
    title: 'Stone at the centre.',
    copy: 'A veined waterfall marble island aligns with walnut wall joinery to keep preparation and circulation legible in one frame.',
    roomIndex: 1,
    callouts: [{ id: 'island', label: '09 · Waterfall Island', ox: 12, oy: -8 }],
  },
  {
    min: rooms[2].start,
    at: rooms[2].arrival,
    part: 'room',
    fig: 'FIG. 04 / ROOM VOLUMES — DINING',
    title: 'A place to gather.',
    copy: 'An elongated oak table sits directly between the kitchen and garden glazing beneath a linear brass pendant.',
    roomIndex: 2,
    callouts: [{ id: 'dining', label: '10 · Oak Dining Table', ox: -14, oy: 8 }],
  },
  {
    min: rooms[3].start,
    at: rooms[3].arrival,
    part: 'room',
    fig: 'FIG. 04 / ROOM VOLUMES — SUITE',
    title: 'A quieter private rhythm.',
    copy: 'Vertical walnut ribbing, layered natural linen, and soft bedside lamps separate the sleeping suite from social spaces.',
    roomIndex: 3,
    callouts: [{ id: 'suite', label: '11 · Ribbed Walnut Headboard', ox: -14, oy: -9 }],
  },
  {
    min: rooms[4].start,
    at: rooms[4].arrival,
    part: 'room',
    fig: 'FIG. 04 / ROOM VOLUMES — BATH',
    title: 'A wash of warmth.',
    copy: 'Marble flooring, a sculpted freestanding tub, and indirect mirror lighting turn an everyday utility room into a calm pause.',
    roomIndex: 4,
    callouts: [{ id: 'bath', label: '12 · Sculpted Tub', ox: -13, oy: -9 }],
  },
  {
    min: 0.78,
    at: 0.825,
    part: 'material',
    fig: 'House study     /     05',
    title: 'Material studies',
    copy: 'Choose a finish to see it in the room.',
    callouts: [
      { id: 'sofa', label: 'Sofa Upholstery', ox: -10, oy: -10 },
      { id: 'stone', label: 'Stone Tabletop', ox: 11, oy: 8 },
    ],
  },
  {
    min: 0.862,
    at: 0.885,
    part: 'lighting',
    fig: 'House study     /     06',
    title: 'After daylight',
    copy: 'Warm pools of light trace a path from the court to the table.',
    cta: ['Compare three schemes', 0.935],
    callouts: [{ id: 'pendant', label: '13 · Linear Brass Pendant', ox: 11, oy: -8 }],
  },
  {
    min: 0.92,
    at: 0.955,
    part: 'project',
    fig: 'House study     /     07',
    title: 'The residence',
    copy: 'A low roof shelters the glazed rooms and the court.',
    cta: ['Selected work', 'after-3d'],
    callouts: [],
  },
];

const MATERIAL_OPTIONS = {
  sofa: {
    desc: 'Low modular sofa weave. Compare oat linen, olive weave, and warm cognac in live daylight.',
    variants: [
      ['linen', 'Oat linen', '#ccbb9c'],
      ['olive', 'Olive weave', '#6f8b58'],
      ['cognac', 'Cognac', '#b4693c'],
    ],
  },
  stone: {
    desc: 'Honed stone coffee table. Compare pale ivory marble, verde stone, and deep noir basalt.',
    variants: [
      ['ivory', 'Ivory marble', '#d0c8b1'],
      ['green', 'Verde stone', '#617b6d'],
      ['noir', 'Noir basalt', '#4c4743'],
    ],
  },
  timber: {
    desc: 'Architectural joinery & credenza tone. Switch between smoked walnut, warm oak, and deep espresso.',
    variants: [
      ['walnut', 'Smoked walnut', '#6c472e'],
      ['oak', 'Warm oak', '#b88958'],
      ['smoked', 'Dark ash', '#4b3e33'],
    ],
  },
};

const EXHIBITIONS = [
  {
    name: 'Sandstone Court',
    note: 'Pale oat linen paired with ivory marble and smoked walnut joinery. Concept study only.',
    sofa: 'linen',
    stone: 'ivory',
    timber: 'walnut',
  },
  {
    name: 'Olive Pavilion',
    note: 'Muted olive upholstery with verde stone and warm oak joinery. Concept study only.',
    sofa: 'olive',
    stone: 'green',
    timber: 'oak',
  },
  {
    name: 'Night Garden',
    note: 'Warm cognac accents anchored by noir basalt and dark ash millwork. Concept study only.',
    sofa: 'cognac',
    stone: 'noir',
    timber: 'smoked',
  },
];

export function initHouseStory() {
  const journey = document.getElementById('house-journey');
  const stage = document.getElementById('house-stage');
  const canvas = document.getElementById('house-canvas');
  if (!journey || !stage || !canvas) return null;

  const fallback = document.getElementById('house-fallback');
  const figEl = document.getElementById('house-fig');
  const titleEl = document.getElementById('house-title');
  const copyEl = document.getElementById('house-copy');
  const ctaBtn = document.getElementById('house-cta');
  const roomNav = document.getElementById('house-room-nav');
  const matPanel = document.getElementById('house-materials');
  const projPanel = document.getElementById('house-projects');
  const pinsWrap = document.getElementById('house-pins');
  const calloutSvg = document.getElementById('house-callouts-svg');
  const calloutLabels = document.getElementById('house-callouts-labels');
  const progressBar = document.getElementById('house-progress-bar');
  const percentEl = document.getElementById('house-percent');
  const galleryNext = document.getElementById('gallery-next');
  const phaseLabel = document.getElementById('house-phase-label');
  const swatchesEl = document.getElementById('house-swatches');
  const matNote = document.getElementById('house-mat-note');
  const finishName = document.getElementById('house-finish-name');
  const projectNote = document.getElementById('house-project-note');

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let inStudio = () => false;
  let house = null;
  try {
    house = new House(canvas, { theme: 'paper', draftingEdges: true, matchFinishFraming: true });
  } catch (err) {
    console.warn('WebGL 3D house unavailable, activating architectural SVG fallback:', err);
    if (fallback) fallback.hidden = false;
    canvas.hidden = true;
  }

  journey.style.height='calc('+travelLength*100+'svh + 100dvh)';
  const finished=createFinishReveal(canvas,()=>tick(true));

  const logo=createFloatingMark(canvas.parentElement,reducedMotion);
  const compare=document.createElement('button');
  compare.type='button';compare.className='living-compare btn-outline'; compare.hidden=true;
  let before=false, comparisonId;
  function compareState(stop,staticMode){
    compare.hidden=!stop || !staticMode;
    if(comparisonId!==stop?.id){before=false;comparisonId=stop?.id;}
    compare.textContent=before?'Show finished view':'Show model view';
    if(house)fallback.hidden=true;
  }
  compare.onclick=()=>{before=!before;tick(true);};
  stage.append(compare);
  let activeChapter = -1;
  let selectedObj = 'sofa';
  let activeProject = 0;
  let choice = readFinishes();
  let target = 0;
  let current = 0;
  let lastRendered = -1, lastStory = -1;
  let raf = 0;

  let forceDraw = false;
  const choices = document.getElementById('house-room-choices');
  const toggle = document.getElementById('house-room-toggle');
  const overview = { id: 'overview', label: 'Overview', arrival: .03 };
  const marker=document.createElement('span'); marker.className='room-pointer';marker.hidden=true;canvas.parentElement.append(marker);
  for (const room of [overview, ...rooms]) {
    const link = document.createElement('a');
    link.href = '#/house/' + room.id;
    link.textContent = room.label;
    link.onclick = event => {
      event.preventDefault();
      choices.classList.remove('expanded');
      toggle.setAttribute('aria-expanded','false');
      if (location.hash !== link.hash) {
        history.replaceState({...history.state,houseProgress:current}, '');
        history.pushState({houseProgress:finishedPose(room)}, '', link.hash);
        window.dispatchEvent(new Event('house-room-change'));
      }
      goTo(finishedPose(room), event.detail === 0);
    };
    const highlight=()=>{
      if (!house || !room.anchor) return;
      const point=house.pin(room.anchor);
      if(point.z>=1 || point.x<0 || point.x>100 || point.y<0 || point.y>100)return;
      marker.textContent=room.label;marker.hidden=false;
      marker.style.left=point.x+'%';marker.style.top=point.y+'%';
    };
    link.addEventListener('mouseenter',highlight);
    link.addEventListener('focus',highlight);
    for(const event of ['mouseleave','blur','click']) link.addEventListener(event,()=>{marker.hidden=true;});
    choices.append(link);
  }
  toggle.onclick = () => toggle.setAttribute('aria-expanded', String(choices.classList.toggle('expanded')));
  function closeIndex() {
    choices.classList.remove('expanded');
    toggle.setAttribute('aria-expanded','false');
  }
  document.addEventListener('pointerdown',event=>{ if(!roomNav.contains(event.target))closeIndex(); });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && choices.classList.contains('expanded')) {
      closeIndex();
      toggle.focus();
    }
  });
  roomNav.addEventListener('focusout',event=>{ if(!roomNav.contains(event.relatedTarget))closeIndex(); });
  let jumpTarget = null;

  const clamp = (n) => Math.min(1, Math.max(0, n));
  const scrollRange = () => Math.max(1, journey.offsetHeight - stage.offsetHeight);

  function goTo(val, instant = false) {
    if (val === 'after-3d') {
      const work = document.getElementById('featured-projects');
      if (!work) return;
      work.scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'});
      return;
    }
    const value = Number(val);
    const position = touring && value < .36 ? galleryLength*value/.36 :
      travelLength*scrollAtCamera(value) + (touring ? galleryLength-join : 0);
    const y = journey.offsetTop + scrollRange() * position / (touring ? total : travelLength);
    if (instant || reducedMotion.matches) displayed = position;
    jumpTarget = instant || reducedMotion.matches ? null : y;
    window.scrollTo({ top: y, behavior: instant || reducedMotion.matches ? 'instant' : 'smooth' });
    tick(true);
  }

  function renderSwatches() {
    const spec = MATERIAL_OPTIONS[selectedObj];
    if (!spec || !swatchesEl) return;
    if (matNote) matNote.textContent = spec.desc;
    swatchesEl.replaceChildren(
      ...spec.variants.map(([id, label, color]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn';
        b.dataset.finish = id;
        b.setAttribute('aria-pressed', String(choice[selectedObj] === id));
        const dot = document.createElement('span');
        dot.className = 'swatch-chip';
        dot.style.background = color;
        dot.setAttribute('aria-hidden', 'true');
        b.append(dot, label);
        b.onclick = () => {
          choice[selectedObj] = id;
          saveFinishes(choice);
          house?.setFinish(selectedObj, id);
          renderSwatches();
          tick(true);
        };
        return b;
      })
    );
    const activeLabel = spec.variants.find((v) => v[0] === choice[selectedObj])?.[1] || '';
    if (finishName) finishName.textContent = `Active finish: ${activeLabel}`;
    stage.querySelectorAll('[data-mat-obj]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.matObj === selectedObj));
    });
  }

  function setMaterialObject(obj) {
    if (!MATERIAL_OPTIONS[obj]) return;
    selectedObj = obj;
    renderSwatches();
  }

  function updateCallouts(chapter) {
    if (!house || !calloutSvg || !calloutLabels) return;
    if(chapter.roomIndex!=null){
      const room=rooms[chapter.roomIndex];
      const point=house.pin(room.id==='dining'?'pendant':room.anchor);
      const viewport=canvas.parentElement.getBoundingClientRect();
      const caption=copyEl.getBoundingClientRect();
      const x=point.x*viewport.width/100,y=point.y*viewport.height/100;
      const endX=Math.min(viewport.width-12,Math.max(12,caption.left-viewport.left+caption.width*.5));
      const endY=Math.min(viewport.height-4,Math.max(4,caption.bottom-viewport.top));
      const line=document.createElementNS('http://www.w3.org/2000/svg','line');
      for(const [attr,val] of Object.entries({x1:x,y1:y,x2:endX,y2:endY,pathLength:1}))line.setAttribute(attr,val);
      calloutSvg.replaceChildren(...(point.z<1?[line]:[]));calloutLabels.replaceChildren();return;
    }
    const hideOnMobile = window.innerWidth < 760 || chapter.part === 'material' || chapter.part === 'project';
    if (hideOnMobile || !chapter.callouts?.length) {
      calloutSvg.replaceChildren();
      calloutLabels.replaceChildren();
      return;
    }

    const lines = [];
    const pills = [];
    for (const item of chapter.callouts) {
      const pt = house.pin(item.id);
      if (pt.z >= 1 || pt.x < 8 || pt.x > 92 || pt.y < 12 || pt.y > 84) continue;
      const lx = Math.min(86, Math.max(14, pt.x + item.ox));
      const ly = Math.min(82, Math.max(14, pt.y + item.oy));

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', `${pt.x.toFixed(2)}%`);
      line.setAttribute('y1', `${pt.y.toFixed(2)}%`);
      line.setAttribute('x2', `${lx.toFixed(2)}%`);
      line.setAttribute('y2', `${ly.toFixed(2)}%`);
      line.setAttribute('pathLength','1');
      lines.push(line);

      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', `${pt.x.toFixed(2)}%`);
      dot.setAttribute('cy', `${pt.y.toFixed(2)}%`);
      dot.setAttribute('r', '3.5');
      lines.push(dot);

      const tag = document.createElement('span');
      tag.className = 'callout-tag';
      tag.style.left = `${lx.toFixed(2)}%`;
      tag.style.top = `${ly.toFixed(2)}%`;
      tag.textContent = item.label;
      pills.push(tag);
    }
    calloutSvg.replaceChildren(...lines);
    calloutLabels.replaceChildren(...pills);
  }

  function updatePins() {
    if (!house || !pinsWrap) return;
    const chapter = CHAPTERS[activeChapter];
    const show = chapter?.part === 'material';
    pinsWrap.hidden = !show;
    if (!show) return;
    for (const id of ['sofa', 'stone']) {
      const btn = document.getElementById(`pin-${id}`);
      if (!btn) continue;
      const pt = house.pin(id);
      btn.hidden = pt.z >= 1 || pt.x < 8 || pt.x > 92 || pt.y < 14 || pt.y > 80;
      if (!btn.hidden) {
        btn.style.left = `${pt.x.toFixed(2)}%`;
        btn.style.top = `${pt.y.toFixed(2)}%`;
      }
    }
  }

  function paintChapter(i) {
    if (i === activeChapter) return;
    activeChapter = i;
    const ch = CHAPTERS[i];
    stage.dataset.part = ch.part;
    stage.dataset.chapter = String(i + 1);
    if (figEl) figEl.textContent = ch.roomIndex==null ? ch.fig : 'Interior     /     0'+(ch.roomIndex+1)+' of 05';
    if(!reducedMotion.matches)stage.querySelector('.story-body').animate([
      {transform:'translateY(12px)',opacity:0},{transform:'translateY(0)',opacity:1}
    ], {duration:520,easing:'cubic-bezier(.22,.61,.36,1)'});
    const room=rooms[ch.roomIndex];
    stage.dataset.room=room?.id || '';
    if (titleEl) titleEl.textContent = room?.label || ch.title;
    if (copyEl) copyEl.textContent = (['Low seating keeps the garden visible across the room.','The worktop leaves a clear aisle beside the walnut joinery.','The brass pendant marks the centre of the table.','The bedside lamp draws warm light across the window.','The mirror brings light back across the vanity.'][ch.roomIndex] || ch.copy);

    if (ctaBtn) {
      ctaBtn.hidden = !ch.cta;
      if (ch.cta) {
        ctaBtn.textContent = ch.cta[0];
        ctaBtn.onclick = () => goTo(ch.cta[1]);
      }
    }

    roomNav.hidden = false;
    const selectedRoom = rooms[ch.roomIndex] || overview;
    if (fallback) {
      fallback.dataset.room = selectedRoom.id;
      if (ch.roomIndex != null) fallback.style.backgroundImage = 'url(./assets/matched/' + selectedRoom.id + (canvas.parentElement.clientWidth<canvas.parentElement.clientHeight?'-tall':'-wide') + '-before.webp)';
      else fallback.style.removeProperty('background-image');
    }
    toggle.textContent = 'Rooms';
    for (const link of choices.children) link.setAttribute('aria-current', link.textContent === selectedRoom.label ? 'step' : 'false');
    if (matPanel) matPanel.hidden = ch.part !== 'material';
    if (projPanel) projPanel.hidden = ch.part !== 'project';

    const railMap = { existing: 0, plan: 1, openings: 2, room: 3, material: 4, lighting: 5, project: 6 };
    const railIdx = railMap[ch.part] ?? 0;
    stage.querySelectorAll('.story-rail button').forEach((btn, idx) => {
      if (idx === railIdx) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });

    if (ch.part === 'material') renderSwatches();

    if (house) {
      if (ch.part === 'project') {
        const ex = EXHIBITIONS[activeProject];
        house.setFinish('sofa', ex.sofa);
        house.setFinish('stone', ex.stone);
        house.setFinish('timber', ex.timber);
      } else {
        house.setFinish('sofa', choice.sofa);
        house.setFinish('stone', choice.stone);
        house.setFinish('timber', choice.timber);
      }
    }
  }

  const activity=living(stage,()=>goTo(finishedPose(rooms[0]),true));
  activity(false);
  let gallery, touring=false, distance=0, displayed=0;
  let lastFrame=0;
  // A single reversible scroll path. The opening is a construction track,
  // followed by a separate stretch of travel through the aperture.
  const assemblyLength=2.5, crossingLength=6;
  const galleryLength=assemblyLength+crossingLength;
  const join = scrollAtCamera(.36)*travelLength;
  const total = travelLength + galleryLength - join;
  const atDistance = d => touring && d < galleryLength ? .36*d/galleryLength :
      cameraAtScroll((d + (touring ? join-galleryLength : 0))/travelLength);
  function setGallery(enabled) {
    if(enabled && (!house || reducedMotion.matches || navigator.connection?.saveData))return false;
    if(!enabled && !touring)return true;
    touring=enabled;
    lastFrame=distance=displayed=0;
    if(enabled) {
      gallery ||= createGallery(house);
      document.documentElement.classList.add('exhibiting');
    } else {
      gallery?.leave();
      delete stage.dataset.gallery;
      delete stage.dataset.assembly;
    }
    journey.style.height='calc('+(enabled ? total : travelLength)*100+'svh + 100dvh)';
    window.ScrollTrigger?.refresh();
    forceDraw=true;
    return true;
  }

  // Keep native wheel, touch and keyboard travel. Ease in distance units, never
  // in pose numbers (several metres of travel can be a .001 finish hold).
  function step(now) {
    raf = 0;
    if (inStudio() || studioEntry.resolve().view !== 'house') return;
    const dt = lastFrame ? Math.min(.36, Math.max(0,(now-lastFrame)/1000)) : 0;
    lastFrame=now;
    const delta = distance-displayed;
    const damping = touring && displayed<galleryLength ? 10 : 20;
    if (reducedMotion.matches || Math.abs(delta)<.001 || Math.abs(delta)>galleryLength || !house) displayed=distance;
    else displayed+=delta*(1-Math.exp(-damping*(dt || 1/60)));
    if (displayed!==distance) raf=requestAnimationFrame(step);
    else lastFrame=0;
    current=atDistance(displayed);
    if(touring && displayed<galleryLength){
      const assembly=clamp(displayed/assemblyLength);
      const u=clamp((displayed-assemblyLength)/crossingLength);
      // The first block begins at .48 on the authored animation track.
      const t=.48+4.02*assembly;
      orchestration('entrance');scoreAt(t+u*crossingLength);
      finished.hide();
      logo.update(0);
      canvas.style.filter='';
      stage.dataset.gallery=String(u);
      stage.dataset.assembly=String(assembly);
      stage.dataset.progress=current.toFixed(3);
      stage.removeAttribute('data-finish');
      galleryNext.hidden=u>.95;
      const prompt = assembly<.92 ? 'Scroll to build' : u<.4 ? 'Scroll to enter' : u<.55 ? 'Read the plan' : u<.81 ? 'Build the house' : 'Step inside';
      if (galleryNext.firstElementChild.textContent!==prompt) galleryNext.firstElementChild.textContent=prompt;
      activity(false);gallery.draw(t,u);
      forceDraw=true;
      return;
    }
    delete stage.dataset.gallery;
    delete stage.dataset.assembly;
    gallery?.leave();
    let idx = CHAPTERS.length - 1;
    while (idx > 0 && current < CHAPTERS[idx].min) idx--;
    paintChapter(idx);
    orchestration(rooms[CHAPTERS[idx].roomIndex]?.id || (current>.78?'exterior':'entrance'));

    const intro = current < .085;
    stage.toggleAttribute('data-intro',intro);
    titleTimeline?.progress(reducedMotion.matches ? 0 : clamp((current-.026)/.059));
    const ch = CHAPTERS[idx];
    const staticMode=reducedMotion.matches || !house;
    const roomStop=staticMode && rooms[ch.roomIndex];
    const stop=roomStop ? stops.find(s=>s.id===roomStop.id) : stops.find(s=>current>=s.pose && (s.id==='exterior' || current<s.pose+.001));
    compareState(stop,staticMode);
    activity((stop?.id==='living'||Math.abs(current-.512)<.008) && (compare.hidden || !before));
    const amount=stop?clamp((current-stop.pose)/.001):0;
    if(!house && stop){
      const box=canvas.parentElement;
      const profile=box.clientWidth<box.clientHeight?'tall':'wide';
      fallback.style.backgroundImage='url(./assets/matched/'+stop.id+'-'+profile+'-before.webp)';
      fallback.dataset.matched=stop.id;
    }else if(fallback.dataset.matched){
      delete fallback.dataset.matched;
      fallback.style.removeProperty('background-image');
      if(ch.roomIndex!=null){
        const profile=canvas.parentElement.clientWidth<canvas.parentElement.clientHeight?'tall':'wide';
        fallback.style.backgroundImage='url(./assets/matched/'+rooms[ch.roomIndex].id+'-'+profile+'-before.webp)';
      }
    }
    finished.warm(current);
    if(stop?.id==='exterior')logo.warm();
    stage.toggleAttribute('data-finish',Boolean(stop));
    stage.toggleAttribute('data-court',current>=.953);
    let renderScalar = reducedMotion.matches
      ? ch.at
      : current < .36 ? Math.max(.045, openingPose(current / .36)) : current;

    const room = rooms[ch.roomIndex];
    if (room && Math.abs(renderScalar-room.arrival)<=.008) renderScalar=room.arrival;
    if(stop)renderScalar=stop.pose;
    if(room){
      const beat=clamp((current-room.arrival+.008)/.008);
      stage.style.setProperty('--leader',String(reducedMotion.matches?1:clamp(beat*2)));
      stage.style.setProperty('--observation',String(reducedMotion.matches?1:clamp(beat*2-1)));
    }
    if(forceDraw || renderScalar!==lastRendered || (!stop && current!==lastStory)){
      const ink = reducedMotion.matches ? 0 : clamp((current - .908) / .012) * (1 - clamp((current - .921) / .028));
      canvas.style.filter = ink > 0 ? `saturate(${1 - ink * .88}) contrast(${1 - ink * .12})` : '';
      house?.frame(renderScalar, ch.part === 'project' ? activeProject : -1, stop || reducedMotion.matches ? renderScalar : current);
      lastStory=current;
      lastRendered = renderScalar;
      updatePins();
      updateCallouts(ch);
      forceDraw = false;
    }

    if(stop && !(compare.hidden===false && before)){
      finished.draw(stop,amount,staticMode);
    }
    else finished.hide();
    const canShowSign=stop?.id==='exterior' && (reducedMotion.matches || finished.orbitComplete());
    logo.update(canShowSign?clamp((amount*3.25-2.75)/.50):0);
    const pct = Math.round(current * 100);
    if (percentEl) percentEl.textContent = `${String(pct).padStart(2, '0')}%`;
    if (progressBar) progressBar.style.setProperty('--p', `${(current * 100).toFixed(1)}%`);
    if (phaseLabel) phaseLabel.textContent = ch.fig;
    stage.dataset.progress = current.toFixed(3);
    if (room && jumpTarget === null && location.hash.startsWith('#/house/') && location.hash !== '#/house/'+room.id) {
      history.replaceState({houseProgress:current}, '', '#/house/'+room.id);
      window.dispatchEvent(new Event('house-room-change'));
    }


  }

  function tick(force = false) {
    if (studioEntry.resolve().view !== "house") {
      document.body.classList.remove("in-wing","sign-docked");
      return;
    }
    const y = document.scrollingElement?.scrollTop || window.scrollY || 0;
    if (jumpTarget !== null && Math.abs(y - jumpTarget) < 2) jumpTarget = null;
    const fraction=clamp((y-journey.offsetTop)/scrollRange());
    distance=fraction*(touring ? total : travelLength);
    target=atDistance(distance);
    stage.style.setProperty('--travel',String(fraction));
    forceDraw = forceDraw || force;
    if (!raf) {

      raf = requestAnimationFrame(step);
    }
  }

  const motion = window.gsap;
  let titleTimeline;
  if (motion && window.ScrollTrigger) {
    motion.registerPlugin(window.ScrollTrigger);
    titleTimeline = motion.timeline({paused:true})
      .to('#opening-title span:first-child',{xPercent:-18,scaleX:1.12,ease:'power2.inOut'},0)
      .to('#opening-title span:last-child',{xPercent:24,ease:'power2.inOut'},0)
      .to('.landing-copy',{opacity:0},.15);
    window.ScrollTrigger.create({trigger:journey,start:()=>journey.offsetTop,end:()=>journey.offsetTop+scrollRange(),onUpdate:()=>tick(),invalidateOnRefresh:true});
  }
  let previousHeight = innerHeight, previousWidth = innerWidth;
  function resize() {
    if (studioEntry.resolve().view !== "house") return;
    if ((previousHeight !== innerHeight || previousWidth !== innerWidth) && current > 0 && current < 1 && jumpTarget === null) goTo(current,true);
    previousHeight = innerHeight; previousWidth = innerWidth;
    const box = canvas.parentElement;
    if (house && box) house.setSize(box.clientWidth, box.clientHeight);
    tick(true);
  }

  stage.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => goTo(btn.dataset.go));
  });

  stage.querySelectorAll('[data-mat-obj]').forEach((btn) => {
    btn.addEventListener('click', () => setMaterialObject(btn.dataset.matObj));
  });

  stage.querySelectorAll('[data-exhibit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeProject = Number(btn.dataset.exhibit);
      const ex = EXHIBITIONS[activeProject];
      if (projectNote) projectNote.textContent = ex.note;
      stage.querySelectorAll('[data-exhibit]').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
      house?.setFinish('sofa', ex.sofa);
      house?.setFinish('stone', ex.stone);
      house?.setFinish('timber', ex.timber);
      tick(true);
    });
  });

  galleryNext.onclick=()=>{
    const u=(displayed-assemblyLength)/crossingLength;
    const to=displayed<assemblyLength*.92?0:u<.54?.55:u<.66?.68:u<.81?.825:1;
    goTo(to===1?.3905:.36*(assemblyLength+crossingLength*to)/galleryLength);
  };
  document.getElementById('house-prev-station')?.addEventListener('click', () => {
    const prevIdx = Math.max(0, activeChapter - 1);
    goTo(CHAPTERS[prevIdx].at);
  });
  document.getElementById('house-next-station')?.addEventListener('click', () => {
    const stop=stops.find(s=>s.pose>current+.00036);
    const next=CHAPTERS[activeChapter+1];
    if(stop && stop.pose<=(next?.min??1))goTo(stop.pose+.0005);
    else if(next)goTo(next.at+(next.part==='room' ? .0005 : 0));
    else goTo('after-3d');
  });

  canvas.addEventListener('click', (e) => {
    if (!house || CHAPTERS[activeChapter]?.part !== 'material') return;
    const rect = canvas.getBoundingClientRect();
    const hitObj = house.hit((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
    if (hitObj) setMaterialObject(hitObj);
  });

  if (!titleTimeline) window.addEventListener('scroll', () => tick(), { passive: true });
  for (const event of ['wheel', 'touchstart', 'keydown']) {
    window.addEventListener(event, (input) => {
      if (jumpTarget !== null && (event !== 'keydown' || ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(input.key))) {
        jumpTarget = null;
        window.scrollTo({ top: window.scrollY, behavior: 'instant' });
      }
    }, { passive: true });
  }
  window.addEventListener('resize', resize, { passive: true });
  reducedMotion.addEventListener('change', () => {
    if(touring && reducedMotion.matches && distance<galleryLength) location.replace('#/');
    else tick(true);
  });

  new ResizeObserver(()=>{const box=canvas.parentElement; if(box.clientWidth && box.clientHeight){house?.setSize(box.clientWidth,box.clientHeight);tick(true);}}).observe(canvas.parentElement);
  paintChapter(0);
  renderSwatches();
  resize();

  function selectSample(key) {
    const variants = MATERIAL_OPTIONS[key].variants;
    const next = (variants.findIndex(([id]) => id === choice[key]) + 1) % variants.length;
    choice[key] = variants[next][0];
    saveFinishes(choice);
    house.setFinish(key, choice[key]);
    house.wingDirty = true;
    renderSwatches();
    return variants[next][1];
  }
  if (house && window.gsap) inStudio = connectStudio(house, canvas, journey, () => tick(true), selectSample, () => {finished.hide();logo.update(1);});
  return { goTo, tick, setGallery, get progress() { return target; } };
}
