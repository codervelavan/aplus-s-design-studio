import { readFinishes, saveFinishes } from './finishes.js';
import { connectStudio } from './connect-studio.js';
import { cameraAtScroll, scrollAtCamera } from './landing-travel.js';
import { createRoomPreview } from './room-preview.js';
import { rooms } from './rooms.js';
import { createScrollFilm, filmMarkup } from './scroll-film.js';
import { openingPose } from './opening-pose.js';
import { House } from '../reveal/architecture.js';

const FILMS = [
  { from: .36, to: .42, path: 'flow/approach', frames: 84, caption: 'Threshold · AI-generated exterior concept' },
  { from: .523, to: .551, path: 'living', samples: 211, caption: 'Timber seating at the glazed edge · Mixkit stock reference' },
  { from: .59, to: .605, path: 'kitchen', samples: 230, caption: 'Light across the worktop · Mixkit stock reference' },
  { from: .705, to: .72, path: 'bedroom', samples: 245, caption: 'Warm bedside light and a blue window · Mixkit stock reference' },
  { from: .965, to: .982, path: 'flow/reveal', frames: 84, caption: 'Residence at dusk · AI-generated exterior concept' },
  { from: .982, to: 1.001, path: 'flow/orbit', samples: 143, caption: 'Residence from the court · AI-generated exterior concept' },
];

const reveals = [
  {id:'living', from:.523,to:.551, corners:[[-7.97,3.4,3.1],[-7.97,3.4,1.8],[-7.97,.35,1.8],[-7.97,.35,3.1]]},
  {id:'kitchen', from:.59,to:.605, corners:[[-7.1,1.07,-4.12],[-4.2,1.07,-4.12],[-4.2,1.07,-2.8],[-7.1,1.07,-2.8]]},
  {id:'dining', from:.646,to:.666, corners:[[-.9,2.65,-4.24],[1.1,2.65,-4.24],[1.1,2.36,-4.24],[-.9,2.36,-4.24]]},
  {id:'bedroom',from:.705,to:.72,corners:[[7.97,2.95,-2.1],[7.97,2.95,-4.4],[7.97,.55,-4.4],[7.97,.55,-2.1]]},
  {id:'bath',from:.755,to:.775,corners:[[6.1,2.35,4.85],[7.1,2.35,4.85],[7.1,1.2,4.85],[6.1,1.2,4.85]]},
];
const CHAPTERS = [
  {
    min: 0.0,
    at: 0.03,
    part: 'existing',
    fig: 'FIG. 01 / EXISTING SPACE',
    title: 'Read the plan.',
    copy: 'Follow the lines of a single-storey house from the entrance to the reflecting court.',
    cta: ['Begin the transformation', 0.14],
    callouts: [
      { id: 'roof', label: '01 · Overhang Canopy', ox: -10, oy: -8 },
      { id: 'court', label: '02 · Reflecting Court', ox: -8, oy: 10 },
    ],
  },
  {
    min: 0.1,
    at: 0.16,
    part: 'plan',
    fig: 'FIG. 02 / PLAN & STRUCTURE',
    title: 'Plan grid and structural frame.',
    copy: 'The roof lifts to expose the blueprint zoning, primary steel columns, and the clear span separating living, dining, and private wings.',
    cta: ['Reveal openings', 0.27],
    callouts: [
      { id: 'grid', label: '03 · Steel Column Grid', ox: -14, oy: -7 },
      { id: 'roof', label: '04 · Lifted Roof Plane', ox: 10, oy: -6 },
    ],
  },
  {
    min: 0.22,
    at: 0.34,
    part: 'openings',
    fig: 'FIG. 03 / OPENINGS & CIRCULATION',
    title: 'Glazing, threshold, and movement.',
    copy: 'Perimeter plaster walls and full-height glazing assemble around a tall timber pivot door that opens the entry sightline to the court.',
    cta: ['Explore room volumes', 0.48],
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
    fig: 'FIG. 05 / MATERIALS & FINISHES',
    title: 'Test finishes in real time.',
    copy: 'Tap the sofa, coffee table, or choose timber joinery below to compare how natural textures respond to daylight.',
    callouts: [
      { id: 'sofa', label: 'Sofa Upholstery', ox: -10, oy: -10 },
      { id: 'stone', label: 'Stone Tabletop', ox: 11, oy: 8 },
    ],
  },
  {
    min: 0.862,
    at: 0.885,
    part: 'lighting',
    fig: 'FIG. 06 / FURNITURE & LIGHTING',
    title: 'Fixtures and warm light pools.',
    copy: 'Compare the pools of light cast by the pendants, vanity lights and low court bollards before returning to the full residence.',
    cta: ['View finished residence', 0.955],
    callouts: [{ id: 'pendant', label: '13 · Linear Brass Pendant', ox: 11, oy: -8 }],
  },
  {
    min: 0.92,
    at: 0.955,
    part: 'project',
    fig: 'FIG. 07 / FINISHED RESIDENCE',
    title: 'Three ways to inhabit the model.',
    copy: 'Hold on the drawing as materials and light resolve. Compare three interior schemes before the camera moves out to the court.',
    cta: ['Explore selected work', 'after-3d'],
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
  const phaseLabel = document.getElementById('house-phase-label');
  const swatchesEl = document.getElementById('house-swatches');
  const matNote = document.getElementById('house-mat-note');
  const finishName = document.getElementById('house-finish-name');
  const projectNote = document.getElementById('house-project-note');

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let inStudio = () => false;
  let house = null;
  try {
    house = new House(canvas, { theme: 'paper', draftingEdges: true });
  } catch (err) {
    console.warn('WebGL 3D house unavailable, activating architectural SVG fallback:', err);
    if (fallback) fallback.hidden = false;
    canvas.hidden = true;
  }

  canvas.insertAdjacentHTML('afterend', filmMarkup());
  const filmFigure = canvas.nextElementSibling;
  const updateFilm = createScrollFilm(filmFigure, { still: !house });
  const plate=document.createElement('figure');
  plate.className='room-render'; plate.hidden=true;
  plate.innerHTML='<img alt=""><figcaption></figcaption>';
  canvas.parentElement.append(plate);
  const compare=document.createElement('button');
  compare.type='button';compare.className='living-compare btn-outline'; compare.hidden=true;
  let before=false;
  function compareState(){
    const enabled=(!house || reducedMotion.matches) && stage.dataset.room==='living';
    compare.hidden=!enabled;
    if(enabled){
      fallback.hidden=false;
      fallback.style.backgroundImage='url(./assets/room-travel/'+(before?40:62)+'.webp)';
      compare.textContent=before?'Show walnut and olive':'Show oak and linen';
    }else if(house)fallback.hidden=true;
  }
  compare.onclick=()=>{before=!before;compareState();};
  stage.append(compare);
  const preview = house?.softwareRenderer ? createRoomPreview(canvas) : null;
  let settledProgress = -1, settleTimer;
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
        history.pushState({houseProgress:room.arrival}, '', link.hash);
        window.dispatchEvent(new Event('house-room-change'));
      }
      goTo(room.arrival, event.detail === 0);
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
    const y = journey.offsetTop + scrollRange() * scrollAtCamera(Number(val));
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
    if (figEl) figEl.textContent = ch.fig;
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
      if (ch.roomIndex != null) fallback.style.backgroundImage = 'url(./assets/room-views/' + selectedRoom.id + '.jpg)';
      else fallback.style.removeProperty('background-image');
    }
    toggle.textContent = 'Rooms / ' + selectedRoom.label + (ch.roomIndex == null ? '' : ' / ' + (ch.roomIndex + 1) + '/5');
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

  function step(now) {
    raf = 0;
    if (inStudio()) return;
    current = target;

    let idx = CHAPTERS.length - 1;
    while (idx > 0 && current < CHAPTERS[idx].min) idx--;
    paintChapter(idx);
    compareState();

    const intro = current < .085;
    stage.toggleAttribute('data-intro',intro);
    titleTimeline?.progress(reducedMotion.matches ? 0 : clamp((current-.026)/.059));
    const ch = CHAPTERS[idx];
    const film = journey.getClientRects().length && FILMS.find(({ from, to }) => current >= from && current < to);
    const filmProgress = film ? clamp((current - film.from) / (Math.min(1, film.to) - film.from)) : 0;
    updateFilm(film || null, filmProgress);
    const exterior = film?.path === 'flow/reveal' || film?.path === 'flow/orbit';
    filmFigure.style.opacity = film && house && !reducedMotion.matches
      ? String(exterior ? (film.path === 'flow/orbit' ? 1 : clamp(filmProgress * 7)) : clamp(Math.min(filmProgress, 1 - filmProgress) * 18 + .42))
      : '1';
    if (film?.path === 'flow/approach' && house && !reducedMotion.matches) filmFigure.style.opacity = String(clamp((.402-current)/.012));
    const reveal = reveals.find(r=>current>=r.from && current<r.to);
    const renderedPlate = reveal && ['dining','bath'].includes(reveal.id);
    plate.hidden=!renderedPlate;
    if (renderedPlate && plate.dataset.room!==reveal.id) {
      plate.dataset.room=reveal.id;
      plate.firstElementChild.src='./assets/room-views/'+reveal.id+'.jpg';
      plate.lastElementChild.textContent=(reveal.id==='bath'?'Bath':'Dining')+' / A+S model study';
    }
    if (!reveal) filmFigure.style.clipPath='';
    stage.toggleAttribute('data-film', Boolean(film));
    let renderScalar = reducedMotion.matches
      ? ch.at
      : current < .36 ? Math.max(.045, openingPose(current / .36)) : current;

    const room = rooms[ch.roomIndex];
    if (room && Math.abs(renderScalar-room.arrival)<=.008) renderScalar=room.arrival;
    if(reveal) renderScalar=rooms.find(r=>r.id===reveal.id).arrival;
    if(room){
      const beat=clamp((current-room.arrival+.008)/.008);
      stage.style.setProperty('--leader',String(reducedMotion.matches?1:clamp(beat*2)));
      stage.style.setProperty('--observation',String(reducedMotion.matches?1:clamp(beat*2-1)));
    }
    const usePreview = preview && !reducedMotion.matches && current >= .408 && current <= .768
      && !Object.values(choice).some((finish,i) => finish !== ['linen','ivory','walnut'][i])
      && settledProgress !== current && renderScalar !== room?.arrival;
    if (usePreview) {
      preview.show(current);
      calloutSvg.replaceChildren();
      calloutLabels.replaceChildren();
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => { settledProgress=current; tick(true); }, 160);
      lastRendered=-1;
    } else if (forceDraw || (current !== lastStory && ch.part === "room") || Math.abs(renderScalar - lastRendered) > 0.00002) {
      clearTimeout(settleTimer);
      preview?.hide();
      const ink = reducedMotion.matches ? 0 : clamp((current - .908) / .012) * (1 - clamp((current - .921) / .028));
      canvas.style.filter = ink > 0 ? `saturate(${1 - ink * .88}) contrast(${1 - ink * .12})` : '';
      house?.frame(renderScalar, ch.part === 'project' ? activeProject : -1, reducedMotion.matches ? renderScalar : current);
      lastStory=current;
      lastRendered = renderScalar;
      updatePins();
      updateCallouts(ch);
      forceDraw = false;
    }

    if(reveal) {
      const t=(current-reveal.from)/(reveal.to-reveal.from);
      const k=reducedMotion.matches?1:clamp(Math.min(t,1-t)*5);
      const corners=house?.projectCorners(reveal.corners) || [[40,40],[60,40],[60,60],[40,60]];
      const full=[[0,0],[100,0],[100,100],[0,100]];
      const image=renderedPlate?plate:filmFigure;
      if (image.parentElement!==stage) stage.append(image);
      const area=stage.getBoundingClientRect(), view=canvas.parentElement.getBoundingClientRect();
      const mobile=innerWidth<=760;
      const destinationHeight=mobile?Math.min(area.height*.66,area.width*1.27):area.height;
      const left=(view.left-area.left)*(1-k), top=(view.top-area.top)*(1-k);
      const width=view.width+(area.width-view.width)*k;
      const height=view.height+(destinationHeight-view.height)*k;
      Object.assign(image.style,{position:'absolute',zIndex:'4',left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
      const development=Math.min(1,k*1.35);
      image.style.maskImage=development===1?'none':'linear-gradient(165deg,black '+(development*115-15)+'%,transparent '+(development*115+25)+'%)';
      image.style.clipPath='polygon('+corners.map(([x,y],i)=>
        (x+(full[i][0]-x)*k)+'% '+(y+(full[i][1]-y)*k)+'%').join(',')+')';
    }
    if (!reveal && filmFigure.parentElement===stage) {
      canvas.parentElement.append(filmFigure);
      filmFigure.removeAttribute('style');
    }
    const pct = Math.round(current * 100);
    if (percentEl) percentEl.textContent = `${String(pct).padStart(2, '0')}%`;
    if (progressBar) progressBar.style.setProperty('--p', `${(current * 100).toFixed(1)}%`);
    if (phaseLabel) phaseLabel.textContent = ch.fig;
    stage.dataset.progress = current.toFixed(3);
    if (room && jumpTarget === null && location.hash.startsWith('#/house/') && location.hash !== '#/house/'+room.id) {
      history.replaceState({houseProgress:current}, '', '#/house/'+room.id);
      window.dispatchEvent(new Event('house-room-change'));
    }

    if (current !== target) raf = requestAnimationFrame(step);
  }

  function tick(force = false) {
    const y = document.scrollingElement?.scrollTop || window.scrollY || 0;
    if (jumpTarget !== null && Math.abs(y - jumpTarget) < 2) jumpTarget = null;
    target = cameraAtScroll(clamp((y - journey.offsetTop) / scrollRange()));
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
    if (!reducedMotion.matches) {
      const featured=document.getElementById('featured-projects');
      motion.fromTo(featured.querySelector('h2'),{scaleX:.80,xPercent:8,transformOrigin:'left center'},
        {scaleX:1,xPercent:0,ease:'none',scrollTrigger:{trigger:featured,start:'top bottom',end:'top 20%',scrub:true}});
      const outline=document.createElement('div');
      outline.className='house-work-frame';
      canvas.parentElement.append(outline);
      motion.fromTo(outline,{clipPath:'polygon(46% 47%,54% 47%,54% 53%,46% 53%)',opacity:0},
        {clipPath:'polygon(0% 0%,100% 0%,100% 100%,0% 100%)',opacity:1,ease:'none',
        scrollTrigger:{trigger:journey,start:()=>journey.offsetTop+scrollRange()*.992,end:()=>journey.offsetTop+scrollRange(),scrub:true}});
    }
    window.ScrollTrigger.create({trigger:journey,start:()=>journey.offsetTop,end:()=>journey.offsetTop+scrollRange(),onUpdate:()=>tick(),invalidateOnRefresh:true});
  }
  let previousHeight = innerHeight, previousWidth = innerWidth;
  function resize() {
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

  document.getElementById('house-prev-station')?.addEventListener('click', () => {
    const prevIdx = Math.max(0, activeChapter - 1);
    goTo(CHAPTERS[prevIdx].at);
  });
  document.getElementById('house-next-station')?.addEventListener('click', () => {
    const nextIdx = Math.min(CHAPTERS.length - 1, activeChapter + 1);
    goTo(CHAPTERS[nextIdx].at);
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
  reducedMotion.addEventListener('change', () => tick(true));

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
  if (house && window.gsap) inStudio = connectStudio(house, canvas, journey, () => tick(true), selectSample, () => updateFilm(null));
  return { goTo, tick, get progress() { return target; } };
}
