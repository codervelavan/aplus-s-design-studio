import { rooms, finishedPose } from './rooms.js?v=evening-1';
import './score.js?v=evening-1';
import { createScrollFilm, filmMarkup } from './scroll-film.js';
import { initProjectWalk } from './project-walk.js';
import {
  HERO_PROMPTS,
  LIBRARY_ITEMS,
  PROJECTS,
  SERVICES,
  matchLibraryItems,
} from './data.js';
let houseLoad;
function prepareHouse(){
  return houseLoad ||= import('./house-controller.js?v=evening-1').then(({initHouseStory})=>{
    houseController=initHouseStory();

    window.ScrollTrigger?.refresh();
    return houseController;
  });
}

const $ = (id) => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  view: 'home',
  projectSlug: PROJECTS[0].slug,
  libraryQuery: '',
  libraryRoom: 'all',
  libraryMaterial: 'all',
  lightboxIndex: -1,
  lightboxList: [],
  refFileName: '',
};

let houseController = null;
let lastFocusedBeforeLightbox = null;

// ==================== Mobile Menu ====================
function setDrawer(open) {
  const toggle = $('menu-toggle');
  const drawer = $('mobile-drawer');
  if (!toggle || !drawer) return;
  drawer.hidden = !open;
  $('main-content').inert=open;
  document.body.classList.toggle('menu-open',open);
  toggle.setAttribute('aria-expanded', String(open));
  if (open) $('drawer-close')?.focus();
}

$('menu-toggle')?.addEventListener('click', () => {
  const isOpen = $('menu-toggle').getAttribute('aria-expanded') === 'true';
  setDrawer(!isOpen);
});
$('drawer-close')?.addEventListener('click', () => {
  setDrawer(false);
  $('menu-toggle')?.focus();
});

$('mobile-drawer').addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const links=[...$('mobile-drawer').querySelectorAll('button,a')];
  if(event.shiftKey && document.activeElement===links[0]) {event.preventDefault();links.at(-1).focus();}
  if(!event.shiftKey && document.activeElement===links.at(-1)){event.preventDefault();links[0].focus();}
});
$('mobile-drawer').addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link)return;
  setDrawer(false);
  if(link.hash)requestAnimationFrame(()=>{const target=document.querySelector(link.hash==='#/library'?'#library-query':link.hash==='#/contact'?'#contact':link.hash==='#/about'?'#studio':link.hash==='#/house'?'#opening-title':'#drawing-title');if(target){target.tabIndex=-1;target.focus({preventScroll:true});}});
});

// ==================== Opening Discovery Prompts ====================
function renderHeroPrompts() {
  const wrap = $('hero-prompts');
  if (!wrap) return;
  wrap.replaceChildren(
    ...HERO_PROMPTS.map((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'prompt-chip';
      btn.textContent = p.label;
      btn.onclick = () => openLibrary({ query: p.query });
      return btn;
    })
  );
}

$('hero-discovery')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const query = $('discovery-input')?.value.trim() || '';
  openLibrary({ query });
});

function renderServices() {
  const container = $('services-list');
  if (!container) return;
  container.classList.add('discipline-index');
  container.innerHTML = `
    <figure class="discipline-preview">
      <img alt="" loading="lazy">
      <figcaption class="figure-meta"><span></span><span></span></figcaption>
    </figure>
    <div class="discipline-list">
      ${SERVICES.map((service, index) => `
        <article>
          <h3><button type="button" class="discipline-select" aria-controls="discipline-${index}">
            <span class="mono-label">${String(index + 1).padStart(2, '0')}</span>
            <span>${service.title}</span><span aria-hidden="true">↗</span>
          </button></h3>
          <div class="discipline-details" id="discipline-${index}" hidden>
            <p>${service.summary}</p>
            <button type="button" class="text-link">Explore related studies →</button>
          </div>
        </article>
      `).join('')}
    </div>`;
  const image = container.querySelector('img');
  const captions = container.querySelectorAll('figcaption span');
  const selectors = [...container.querySelectorAll('.discipline-select')];
  const details = [...container.querySelectorAll('.discipline-details')];

  function show(index) {
    const service = SERVICES[index];
    image.src = service.media;
    image.alt = service.mediaAlt;
    captions[0].textContent = service.fig;
    captions[1].textContent = service.provenance;
    selectors.forEach((button, i) => {
      button.setAttribute('aria-expanded', String(index === i));
      details[i].hidden = index !== i;
    });
  }

  selectors.forEach((button, index) => {
    button.addEventListener('click', () => show(index));
    details[index].querySelector('button').addEventListener('click', () => {
      openLibrary({ room: SERVICES[index].filterRoom, query: '', material: 'all' });
    });
  });
  show(0);
}

function renderPlateRail() {
  const list = $('plate-list');
  const studies = LIBRARY_ITEMS.map((study) => {
    const file = study.video.split('/').pop().replace('.mp4', '.webp');
    return { ...study, image: `./assets/stills/${file}`, video: undefined };
  });
  list.replaceChildren(...studies.map((study, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'plate-item';
    button.innerHTML = `
      <img src="${study.image}" alt="" width="960" height="540" loading="lazy">
      <span class="plate-item-caption"><span class="mono-label">${String(index + 1).padStart(2, '0')}</span>
        <span>${study.title}</span></span>`;
    button.addEventListener('click', () => {
      state.lightboxList = studies;
      openLightbox(index);
    });
    return button;
  }));
  const move = (direction) => {
    const [first, second] = list.children;
    list.scrollBy({ left: (second.offsetLeft - first.offsetLeft) * direction, behavior: 'instant' });
  };
  $('plate-prev').addEventListener('click', () => move(-1));
  $('plate-next').addEventListener('click', () => move(1));
}

function renderFeaturedProjects() {
  const grid = $('featured-grid');
  if (!grid) return;
  const classes = ['project-card--wide', 'project-card--tall', 'project-card--half', 'project-card--half'];
  grid.replaceChildren(
    ...PROJECTS.map((proj, idx) => {
      const card = document.createElement('article');
      card.className = `project-card ${classes[idx] || 'project-card--half'}`;
      card.innerHTML = `
        <div class="project-card-media" style="aspect-ratio:${proj.ratio}">
          <img src="${proj.heroImage}" alt="${proj.title} — ${proj.type}" loading="lazy">
        </div>
        <div class="project-walk-caption">
        <div class="project-meta-line">
          <span class="mono-label">${proj.fig} · ${proj.type}</span>
          <span class="mono-muted">${proj.status}</span>
        </div>
        <h3>${proj.title}</h3>
        <p>${proj.descriptor}</p>
        <div class="card-actions">
          <a href="#/project/${proj.slug}" class="text-link">View study →</a>
        </div>
        </div>
      `;
      return card;
    })
  );
  initProjectWalk(grid);
}

// ==================== Work / Library View & Lightbox ====================
function renderLibrary() {
  const results = matchLibraryItems(LIBRARY_ITEMS, {
    query: state.libraryQuery,
    room: state.libraryRoom,
    material: state.libraryMaterial,
  });
  state.lightboxList = results;

  const queryInput = $('library-query');
  if (queryInput && queryInput.value !== state.libraryQuery) queryInput.value = state.libraryQuery;

  document.querySelectorAll('[data-filter-room]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.filterRoom === state.libraryRoom));
  });
  document.querySelectorAll('[data-filter-mat]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.filterMat === state.libraryMaterial));
  });

  const countLabel = $('library-count');
  if (countLabel) {
    const queryNote = state.libraryQuery ? ` matching “${state.libraryQuery}”` : '';
    countLabel.textContent = `SHOWING ${results.length} OF ${LIBRARY_ITEMS.length} STUDIES${queryNote}`;
  }

  const leadSlot = $('library-featured-slot');
  const grid = $('library-grid');
  const empty = $('library-empty');

  if (!results.length) {
    leadSlot?.replaceChildren();
    grid?.replaceChildren();
    if (empty) empty.hidden = false;
    return;
  }
  if (empty) empty.hidden = true;

  const [lead, ...rest] = results;
  if (leadSlot) {
    leadSlot.innerHTML = `
      <article class="library-lead-card">
        <img src="${lead.image}" alt="${lead.title}">
        <div>
          <p class="mono-label">${lead.provenance}</p>
          <h2>${lead.title}</h2>
          <p>${lead.caption}</p>
          <p class="mono-muted">MATERIALS: ${lead.materials.join(' · ')}</p>
          <div class="card-actions" style="margin-top:16px">
            <button type="button" class="btn-primary" data-open-lb="0">Inspect media</button>
            <a href="#/project/${lead.projectSlug}" class="text-link">Open case study →</a>
          </div>
        </div>
      </article>
    `;
    leadSlot.querySelector('[data-open-lb]')?.addEventListener('click', () => openLightbox(0));
  }

  if (grid) {
    grid.replaceChildren(
      ...rest.map((item, offset) => {
        const idx = offset + 1;
        const card = document.createElement('article');
        card.className = 'library-card';
        card.innerHTML = `
          <img src="${item.image}" alt="${item.title}" loading="lazy">
          <p class="mono-muted">${item.provenance}</p>
          <h3>${item.title}</h3>
          <p>${item.caption}</p>
          <div class="card-actions">
            <button type="button" class="btn-outline btn-sm" data-open-lb="${idx}">Inspect</button>
            <a href="#/project/${item.projectSlug}" class="text-link">Case study →</a>
          </div>
        `;
        card.querySelector('[data-open-lb]')?.addEventListener('click', () => openLightbox(idx));
        return card;
      })
    );
  }
}

function renderLightboxFrame() {
  const item = state.lightboxList[state.lightboxIndex];
  if (!item) return;
  $('lb-counter').textContent = `${String(state.lightboxIndex + 1).padStart(2, '0')} / ${String(state.lightboxList.length).padStart(2, '0')}`;
  $('lb-provenance').textContent = item.provenance;
  $('lb-title').textContent = item.title;
  $('lb-caption').textContent = item.caption;
  $('lb-project-link').href = `#/project/${item.projectSlug}`;

  const img = $('lb-img');
  const vid = $('lb-video');
  if (item.video && !reducedMotion.matches) {
    img.hidden = true;
    vid.hidden = false;
    vid.poster = item.image;
    vid.src = item.video;
    vid.play().catch(() => {});
  } else {
    vid.pause();
    vid.hidden = true;
    img.hidden = false;
    img.src = item.image;
    img.alt = item.title;
  }
}

function galleryTransition(reverse) {
  const thumb = lastFocusedBeforeLightbox?.querySelector('img');
  const target = $('lb-img').hidden ? $('lb-video') : $('lb-img');
  if (reducedMotion.matches || !thumb) return;
  const from = thumb.getBoundingClientRect(), to = target.getBoundingClientRect();
  if (!to.width || !to.height) return;
  const onscreen = from.bottom > 0 && from.top < innerHeight && from.right > 0 && from.left < innerWidth;
  const transform = 'translate(' + (from.left + from.width/2 - to.left - to.width/2) + 'px,' +
    (from.top + from.height/2 - to.top - to.height/2) + 'px) scale(' + from.width/to.width + ',' + from.height/to.height + ')';
  return target.animate(onscreen ? [{transform},{transform:'none'}] : [{opacity:0},{opacity:1}],
    {duration: onscreen ? 310 : 120, easing:'cubic-bezier(.25,.7,.25,1)',direction:reverse?'reverse':'normal'});
}

function openLightbox(index) {
  if (!state.lightboxList.length) return;
  lastFocusedBeforeLightbox = document.activeElement;
  state.lightboxIndex = (index + state.lightboxList.length) % state.lightboxList.length;
  $('lightbox').hidden = false;
  document.body.style.overflow = 'hidden';
  renderLightboxFrame();
  galleryTransition(false);
  $('lb-close')?.focus();
}

async function closeLightbox() {
  const lb = $('lightbox');
  if (!lb || lb.hidden) return;
  $('lb-video')?.pause();
  await galleryTransition(true)?.finished.catch(() => {});
  lb.hidden = true;
  document.body.style.overflow = '';
  if (lastFocusedBeforeLightbox && typeof lastFocusedBeforeLightbox.focus === 'function') {
    lastFocusedBeforeLightbox.focus({preventScroll:true});
  }
}

function stepLightbox(delta) {
  if (!state.lightboxList.length) return;
  state.lightboxIndex = (state.lightboxIndex + delta + state.lightboxList.length) % state.lightboxList.length;
  renderLightboxFrame();
}

$('lb-close')?.addEventListener('click', closeLightbox);
$('lb-backdrop')?.addEventListener('click', closeLightbox);
$('lb-prev')?.addEventListener('click', () => stepLightbox(-1));
$('lb-next')?.addEventListener('click', () => stepLightbox(1));

let lbTouchX = null;
$('lightbox')?.addEventListener('pointerdown', (e) => {
  lbTouchX = e.clientX;
});
$('lightbox')?.addEventListener('pointerup', (e) => {
  if (lbTouchX === null) return;
  const dx = e.clientX - lbTouchX;
  lbTouchX = null;
  if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
});

window.addEventListener('keydown', (e) => {
  if (!$('lightbox')?.hidden) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
    return;
  }
  if (e.key === 'Escape' && $('menu-toggle')?.getAttribute('aria-expanded') === 'true') {
    setDrawer(false);
    $('menu-toggle')?.focus();
  }
});

$('library-search-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  state.libraryQuery = $('library-query')?.value.trim() || '';
  renderLibrary();
});
function resetLibraryFilters() {
  state.libraryQuery = '';
  state.libraryRoom = 'all';
  state.libraryMaterial = 'all';
  renderLibrary();
}
$('library-reset')?.addEventListener('click', resetLibraryFilters);
$('library-empty-reset')?.addEventListener('click', resetLibraryFilters);
document.querySelectorAll('[data-filter-room]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.libraryRoom = btn.dataset.filterRoom;
    renderLibrary();
  });
});
document.querySelectorAll('[data-filter-mat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.libraryMaterial = btn.dataset.filterMat;
    renderLibrary();
  });
});

// ==================== Project Detail Case Study View ====================
function renderProjectDetail(slug) {
  const proj = PROJECTS.find((p) => p.slug === slug) || PROJECTS[0];
  state.projectSlug = proj.slug;
  $('project-detail-status').textContent = proj.status;

  const related = PROJECTS.filter((p) => p.slug !== proj.slug).slice(0, 2);
  const content = $('project-detail-content');
  if (!content) return;

  content.innerHTML = `
    <header>
      <p class="mono-label">${proj.fig} · ${proj.type}</p>
      <h1 id="project-detail-title">${proj.title}</h1>
      <p class="opening-lead" style="margin-top:14px">${proj.descriptor}</p>
    </header>

    <div class="case-meta-grid">
      <div><p class="mono-muted">STATUS</p><strong>${proj.status}</strong></div>
      <div><p class="mono-muted">CONTEXT</p><strong>${proj.location}</strong></div>
      <div><p class="mono-muted">DISCIPLINE</p><strong>${proj.type}</strong></div>
      <div><p class="mono-muted">PROVENANCE</p><strong>${proj.credit}</strong></div>
    </div>

    <figure class="case-hero">
      <video controls playsinline muted poster="${proj.heroImage}" src="${proj.heroVideo}" disablepictureinpicture></video>
      <figcaption class="figure-meta">
        <span>${proj.title.toUpperCase()} — STUDY CLIP</span>
        <span>${proj.status}</span>
      </figcaption>
    </figure>

    <div class="case-columns">
      <section>
        <p class="mono-label">01 / BRIEF</p>
        <h3>Design Intent</h3>
        <p>${proj.brief}</p>
      </section>
      <section>
        <p class="mono-label">02 / CONSTRAINTS</p>
        <h3>Existing Condition</h3>
        <p>${proj.constraints}</p>
      </section>
      <section>
        <p class="mono-label">03 / RESPONSE</p>
        <h3>Architectural Solution</h3>
        <p>${proj.response}</p>
      </section>
    </div>

    <section aria-label="Material palette">
      <p class="mono-label">04 / MATERIAL SPECIFICATION</p>
      <div class="case-palette">
        ${proj.palette.map((sw) => `<span class="palette-pill"><i style="background:${sw.hex}"></i>${sw.name}</span>`).join('')}
      </div>
    </section>

    <div class="card-actions" style="padding:24px 0;border-top:1px solid var(--rule-hairline);border-bottom:1px solid var(--rule-hairline);margin-bottom:36px">
      <button type="button" class="btn-primary" id="case-jump-3d">Inspect corresponding room in 3D house →</button>
      <a href="#/contact" class="btn-outline" id="case-enquire">Enquire about a similar space</a>
    </div>

    <section aria-label="Related concept studies">
      <p class="mono-label" style="margin-bottom:18px">05 / RELATED STUDIES</p>
      <div class="library-grid">
        ${related
          .map(
            (r) => `
          <article class="library-card">
            <img src="${r.heroImage}" alt="${r.title}">
            <p class="mono-muted">${r.status}</p>
            <h3>${r.title}</h3>
            <p>${r.descriptor}</p>
            <a href="#/project/${r.slug}" class="text-link">View study →</a>
          </article>`
          )
          .join('')}
      </div>
    </section>
  `;

  $('case-jump-3d')?.addEventListener('click', () => {
    const room = rooms.find(item => item.id === proj.room);
    if (room) location.hash = '#/house/' + room.id;
    else { navigateTo('home'); setTimeout(() => houseController?.goTo(proj.revealJump), 60); }
  });
  $('case-enquire')?.addEventListener('click', () => {
    const sel = document.querySelector('#consult-form select[name="type"]');
    if (sel) sel.value = 'Full interior design / apartment';
  });
}

// ==================== Enquiry / Contact Form ====================
$('ref-image-input')?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  const preview = $('ref-image-preview');
  if (!preview) return;
  if (!file) {
    preview.hidden = true;
    preview.replaceChildren();
    state.refFileName = '';
    return;
  }
  state.refFileName = file.name;
  const img = document.createElement('img');
  img.alt = 'Selected reference preview';
  img.src = URL.createObjectURL(file);
  const label = document.createElement('span');
  label.className = 'mono-muted';
  label.textContent = `Attached locally: ${file.name}`;
  preview.replaceChildren(img, label);
  preview.hidden = false;
});

function buildConsultDraft(form) {
  const f = new FormData(form);
  const fields = ['name', 'email', 'phone', 'location', 'type', 'brief'];
  const lines = [
    'A+S DESIGN STUDIO | CONSULTATION DRAFT',
    'Notice: Generated locally in browser prototype. Nothing has been transmitted to a server.',
    '',
    ...fields.map((k) => `${k.toUpperCase()}: ${String(f.get(k) || '').trim()}`),
  ];
  if (state.refFileName) lines.push(`REFERENCE_IMAGE: ${state.refFileName} (stored locally only)`);
  return lines.join('\n');
}

$('consult-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const status = $('form-status');
  if (!form.checkValidity()) {
    form.reportValidity();
    if (status) status.textContent = 'Please complete all required fields before preparing your draft.';
    return;
  }
  const body = buildConsultDraft(form);
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Aplus-consultation-draft.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  if (status) {
    status.textContent =
      'Draft downloaded locally (Aplus-consultation-draft.txt). Prototype note: no data was sent to an external server.';
  }
});

$('consult-copy')?.addEventListener('click', async () => {
  const form = $('consult-form');
  const status = $('form-status');
  if (!form?.checkValidity()) {
    form?.reportValidity();
    return;
  }
  try {
    await navigator.clipboard.writeText(buildConsultDraft(form));
    if (status) status.textContent = 'Consultation brief copied to clipboard. Prototype note: not transmitted to a server.';
  } catch {
    if (status) status.textContent = 'Clipboard unavailable; use “Download consultation draft” instead.';
  }
});

// ==================== Hash Router & Navigation ====================
function openLibrary({ query = state.libraryQuery, room = state.libraryRoom, material = state.libraryMaterial } = {}) {
  state.libraryQuery = query;
  state.libraryRoom = room;
  state.libraryMaterial = material;
  if(location.hash === '#/library') applyRoute();
  else location.hash = '#/library';
}

function navigateTo(view, sectionId = null) {
  if (view === 'home') {
    if (location.hash !== '#/' && location.hash !== '') {
      location.hash = '#/';
    }
    applyRoute(sectionId);
  }
}

history.scrollRestoration = 'manual';
const routePositions = new Map();
let selectedFigure;
let routeRevision = 0;
const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));

document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (studioEntry.resolve().view === 'home' && link.hash === '#featured-projects') {
    event.preventDefault();
    const heading = $('featured-title');
    heading.focus({preventScroll:true});
    $('featured-projects').scrollIntoView({behavior:reducedMotion.matches ? 'instant' : 'smooth'});
    return;
  }
  if (link.getAttribute('href') === '#/' && (location.hash === '#/' || !location.hash)) {
    event.preventDefault();
    scrollTo({top:0, behavior:'instant'});
    $('drawing-title').focus({preventScroll:true});
    return;
  }
  if (!link.hash.startsWith('#/project/')) return;
  const figure = link.closest('article')?.querySelector('img');
  if (link.closest('#featured-grid')) {
    const grid = $('featured-grid'), stage = grid.firstElementChild;
    const pin = parseFloat(getComputedStyle(stage).top) || 0;
    const returnTo = {slug:link.hash.slice(10), detail:link.classList.contains('study-detail'),
      y:scrollY, width:innerWidth, height:innerHeight,
      fraction:(pin-grid.getBoundingClientRect().top)/Math.max(1,grid.offsetHeight-stage.offsetHeight)};
    history.replaceState({...history.state, returnTo}, '');
  }
  selectedFigure = figure ? { route: link.hash, source: figure.currentSrc || figure.src } : undefined;
});
let previousScroll = window.scrollY;
window.addEventListener('scroll', () => { previousScroll = window.scrollY; }, { passive: true });
let currentRoute = location.hash || '#/';
window.addEventListener('house-room-change', () => { currentRoute = location.hash; });
let pavilionCleanup;
addEventListener('scrollend', () => {
 const progress = houseController?.progress;
 if (progress > 0 && progress < 1 && location.hash.startsWith('#/house/')) {
   history.replaceState({...history.state, houseProgress:progress}, '');
 }
});
function applyRoute(pendingSection = null) {
  pavilionCleanup?.();
  pavilionCleanup = undefined;
  const hash = location.hash || '#/';
  const revision = ++routeRevision;
  const route = studioEntry.resolve(hash);
  document.documentElement.dataset.view = route.view;
  const changed = currentRoute !== hash;
  const fromProject = currentRoute.startsWith('#/project/');
  if (changed) routePositions.set(currentRoute, previousScroll);
  currentRoute = hash;
  setDrawer(false);

  const homeView = $('home-view');
  const libView = $('library-view');
  const projView = $('project-view');

  document.querySelectorAll('.site-nav a[data-nav]').forEach((a) => a.removeAttribute('aria-current'));

  const gallery = hash === '#/gallery';
  if(!gallery) document.documentElement.classList.remove('exhibiting');
  if(!gallery)houseController?.setGallery(false);
  showIntro(route.view === 'home');
  if (route.view === 'library') {
    homeView.hidden = true;
    projView.hidden = true;
    libView.hidden = false;
    document.querySelector('.site-nav a[data-nav="library"]')?.setAttribute('aria-current', 'page');
    renderLibrary();
    houseController?.tick(true);
    window.scrollTo({ top: routePositions.get(hash) || 0, behavior: 'instant' });
    return;
  }

  if (route.view === 'project') {
    const slug = hash.replace('#/project/', '').trim();
    homeView.hidden = true;
    libView.hidden = true;
    projView.hidden = false;
    renderProjectDetail(slug);
    if (selectedFigure?.route === hash) {
      const hero = projView.querySelector('.case-hero video');
      if (hero) hero.poster = selectedFigure.source;
    }
    if (slug === 'olive-pavilion') {
      const oldFilm = projView.querySelector('video');
      if (oldFilm) {
        oldFilm.insertAdjacentHTML('afterend', '<div class="pavilion-travel">' + filmMarkup() + '</div>');
        const travel = oldFilm.nextElementSibling;
        oldFilm.remove();
        const update = createScrollFilm(travel.firstElementChild);
        const clip = { path: 'flow/pavilion', samples: 119, caption: 'Pavilion across the reflecting pool · separate AI-generated concept' };
        let raf = 0;
        const render = () => {
          raf = 0;
          const { top, height } = travel.getBoundingClientRect();
          const progress = Math.max(0, Math.min(1, (innerHeight * .24 - top) / Math.max(1, height - travel.firstElementChild.offsetHeight)));
          update(clip, progress);
        };
        const schedule = () => { if (!raf) raf = requestAnimationFrame(render); };
        addEventListener('scroll', schedule, { passive: true });
        addEventListener('resize', schedule);
        pavilionCleanup = () => {
          removeEventListener('scroll', schedule);
          removeEventListener('resize', schedule);
          cancelAnimationFrame(raf);
          update(null);
        };
        schedule();
      }
    }
    houseController?.tick(true);
    window.scrollTo({ top: routePositions.get(hash) || 0, behavior: 'instant' });
    return;
  }

  // Default: Home editorial story (supports #/about and #/contact section jumps)
  libView.hidden = true;
  projView.hidden = true;
  homeView.hidden = false;
  houseController?.tick(true);

  const saved = history.state?.returnTo;
  if (fromProject && saved && route.view === 'home') {
    (async () => {
      await document.fonts.ready;
      await nextFrame();
      if (revision !== routeRevision || location.hash !== hash && !(hash === '#/' && !location.hash)) return;
      window.ScrollTrigger?.refresh();
      const grid = $('featured-grid'), stage = grid.firstElementChild;
      const link = [...grid.querySelectorAll(saved.detail ? '.study-detail' : '.card-actions a')]
        .find(anchor => anchor.hash === '#/project/' + saved.slug);
      if (!link) return;
      if (saved.width === innerWidth && saved.height === innerHeight) scrollTo({top:saved.y,behavior:'instant'});
      else if (reducedMotion.matches) link.scrollIntoView({block:'center',behavior:'instant'});
      else {
        const pin = parseFloat(getComputedStyle(stage).top) || 0;
        scrollTo({top:scrollY + grid.getBoundingClientRect().top - pin +
          saved.fraction * (grid.offsetHeight-stage.offsetHeight), behavior:'instant'});
      }
      await nextFrame();
      await nextFrame();
      if (revision === routeRevision && studioEntry.resolve().view === 'home') link.focus({preventScroll:true});
    })();
    return;
  }
  if (route.view === 'house') {
    prepareHouse().then(controller => {
      if (revision !== routeRevision || studioEntry.resolve().view !== 'house') return;
      const room = rooms.find(item => hash === '#/house/' + item.id);
      if(gallery) {
        if(!controller.setGallery(true)) { location.replace('#/'); return; }
        controller.goTo(0,true);
        return;
      }
      controller.goTo(history.state?.houseProgress ?? (room ? finishedPose(room) : 0),true);
      window.ScrollTrigger?.refresh();
    }).catch(error=>{
      console.error(error);
      if(location.hash==='#/gallery') location.replace('#/');
    });
    return;
  }
  const targetId = pendingSection || route.section;
  if (hash === '#/about') document.querySelector('.site-nav a[data-nav="about"]')?.setAttribute('aria-current', 'page');
  if (hash === '#/contact') document.querySelector('.site-nav a[data-nav="contact"]')?.setAttribute('aria-current', 'page');

  if (changed && !targetId) window.scrollTo({ top: 0, behavior: 'instant' });
  if (changed && fromProject && !pendingSection && hash === '#featured-projects' && routePositions.has(hash)) {
    window.scrollTo({ top: routePositions.get(hash), behavior: 'instant' });
  } else if (targetId) {
    setTimeout(() => {
      if (revision !== routeRevision) return;
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'instant' });
    }, 30);
  }
}

import { bindRouteWipe } from './transitions.js';
bindRouteWipe(applyRoute,()=>currentRoute);

// ==================== Boot ====================
renderHeroPrompts();
renderServices();
renderFeaturedProjects();
renderPlateRail();

window.ScrollTrigger?.config({ignoreMobileResize:true});
const showIntro = initIntro();
applyRoute();

import { initIntro } from './intro.js';
import { revealSections } from './transitions.js';
const nearEditorial=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){nearEditorial.disconnect();revealSections();}
},{rootMargin:'60% 0px'});
for(const section of document.querySelectorAll('#featured-projects,#services,.plate-section,#studio,#contact')) nearEditorial.observe(section);
