export function initProjectWalk(track) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [...track.children];
  const stage = document.createElement('div');
  stage.className = 'project-walk-stage';
  const guide = document.createElement('nav');
  guide.className = 'project-walk-guide';
  guide.setAttribute('aria-label', 'Featured project chapters');

  // Coordinates in source-image percentages. Each polygon follows an actual edge.
  const plates = [
    {path:'living', caption:'Timber seating', horizon:[49,54], mid:'18,17 63,17 63,70 18,70', near:'0,0 17,0 17,100 0,100', anchor:[47,74]},
    {path:'kitchen', caption:'Worktop edge', horizon:[54,53], mid:'25,16 79,16 79,76 25,76', near:'0,93 32,78 99,82 100,100 0,100', anchor:[66,84]},
    {path:'bedroom', caption:'Bedside light', horizon:[59,48], mid:'5,37 54,37 54,60 5,70', near:'8,66 45,55 95,68 96,89 76,100 16,100', anchor:[58,40]},
    {path:'flow/approach', caption:'Glazed facade', horizon:[54,63], mid:'9,31 56,0 72,34 72,73 9,71', near:'4,87 51,69 79,74 35,100 0,100', anchor:[56,53]},
  ];
  const scenes = cards.map((card, i) => {
    const media = card.querySelector('.project-card-media');
    const plate = plates[i];
    const { path, caption } = plate;
    const ink = document.createElement('img');
    ink.className = 'study-drawing';
    ink.alt = ''; ink.loading='lazy'; ink.width=1280; ink.height=720;
    ink.src = './assets/posters/' + path + '-drawing-layer.webp';
    media.append(ink);
    const relief = document.createElement('div');
    relief.className = 'study-relief';
    const url = './assets/posters/' + path + '.jpg';
    relief.innerHTML = [url, url.replace('.jpg','-plane1.webp'),url.replace('.jpg','-plane2.webp')]
      .map(src=>'<img alt="" loading="lazy" width="1280" height="720" src="'+src+'">').join('') + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
      [plate.mid,plate.near].map(points=>'<polygon points="'+points+'" pathLength="1"/>').join('')+'</svg>';
    media.append(relief);
    const detail = document.createElement('a');
    detail.className = 'study-detail';
    detail.href = card.querySelector('.card-actions a').href;
    detail.textContent = caption;
    card.append(detail);
    return { media, relief, layers:[...relief.querySelectorAll('img')], detail, plate };
  });
  const chapterButtons = cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1).padStart(2, '0');
    button.setAttribute('aria-label', card.querySelector('h3').textContent);
    button.addEventListener('click', () => {
      const { top, travel } = geometry();
      window.scrollTo({ top: window.scrollY + top + travel * (index + .68) / cards.length, behavior: 'instant' });
    });
    return button;
  });
  guide.append(...chapterButtons);
  stage.append(...cards, guide);
  track.replaceChildren(stage);
  let pending = 0;

  function geometry() {
    const pin = parseFloat(getComputedStyle(stage).top) || 0;
    return {
      top: track.getBoundingClientRect().top - pin,
      travel: Math.max(1, track.offsetHeight - stage.offsetHeight),
    };
  }

  function render() {
    pending = 0;
    const header = document.getElementById('site-header');

    if (reduced.matches) {
      track.classList.remove('is-project-walk');
      cards.forEach(card => { card.inert = false; card.style.visibility=''; });
      return;
    }
    track.classList.add('is-project-walk');
    if (!track.getClientRects().length) {header.classList.remove('over-study');return;}
    const { top, travel } = geometry();
    if (top > innerHeight || top < -travel-innerHeight) {header.classList.remove('over-study');return;}
    header.classList.toggle('over-study',top<=1 && top>=-travel);
    const position = Math.min(1, Math.max(0, -top / travel)) * cards.length;
    const active = Math.min(cards.length - 1, Math.floor(position));
    track.dataset.project = String(active + 1);
    cards.forEach((card, index) => {
      const local = position - index;
      const onstage=local>=0 && local<=1.16;
      card.style.visibility=onstage?'visible':'hidden';
      if(!onstage) {
        card.inert=true;
        chapterButtons[index].setAttribute('aria-current','false');
        return;
      }
      const clamp = n => Math.max(0, Math.min(1, n));
      const visible = index === 0 ? 1 : clamp(local / .15);
      const moving = clamp(local / .55);
      const departure = clamp((local-.85)/.30);
      const { media, relief, layers, detail, plate } = scenes[index];
      if (local >= 0 && local <= 1.16) {
        const layoutKey=innerWidth+'x'+innerHeight;
        if (scenes[index].layoutKey!==layoutKey) {
          scenes[index].layoutKey=layoutKey;
        const w = Math.max(media.clientWidth, media.clientHeight * 16 / 9), h = w * 9 / 16;
        relief.style.width = w+'px';
        relief.style.height = h+'px';
        relief.style.setProperty('--horizon',plate.horizon.join('% ')+'%');
        const anchorX = (media.clientWidth-w)/2+w*plate.anchor[0]/100;
        detail.style.left = Math.max(12,Math.min(media.clientWidth-detail.offsetWidth-12,anchorX))+'px';
        detail.style.top = (media.clientHeight-h)/2+h*plate.anchor[1]/100+'px';
        }
        const remaining = 1-moving-departure*.35;
        layers.forEach((layer,depth) => {
          const shift = depth * remaining * 1.85;
          const scale = 1.085 - remaining * (.045 + .010 * depth);
          layer.style.transition = 'none';
          layer.style.transform = 'translateX('+shift+'%) scale('+scale+')';
        });
        card.style.setProperty('--approach', String(1-clamp(local/.55) - departure*.35));

      }

      card.style.setProperty('--travel', String(1-moving));
      card.style.setProperty('--visible', String(local >= 0 && local <= 1.15 ? visible : 0));
      card.style.setProperty('--ink', String(Math.max(clamp(1-local/.50), .60*departure)));
      card.style.setProperty('--caption', String(clamp((local-.47)/.12)));
      card.inert = index !== active && !card.contains(document.activeElement);
      chapterButtons[index].setAttribute('aria-current', index === active ? 'step' : 'false');
    });
  }

  function schedule() {
    if (!pending) pending = requestAnimationFrame(render);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  reduced.addEventListener('change', schedule);
  render();
}
