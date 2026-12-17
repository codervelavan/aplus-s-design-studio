import { sceneSounds } from './score.js?v=evening-1';

// Marks are in the two finished room cameras' pixel coordinates. The last value
// is the optical centre for the portrait crop once the people have entered.
const scenes = [
  { id: 'reading', name: 'Reading', place: 'Sofa', wide: [793, 349], tall: [606, 692], focus: 556,
    description: 'A woman turns the pages of a book on the olive sofa as the reading lamp comes on.' },
  { id: 'tea', name: 'Tea', place: 'Coffee table', wide: [706, 433], tall: [487, 842], focus: 544,
    description: 'Two people share a drink across the walnut tea board as the garden fades into dusk.' },
  { id: 'playtime', name: 'Playtime', place: 'Rug', wide: [958, 477], tall: [777, 962], focus: 880,
    description: 'A mother and her daughter build with coloured blocks on the rug in the last of the sunlight.' }
];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function living(stage, arrive) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const profile = () => stage.clientWidth < stage.clientHeight ? 'tall' : 'wide';
  const guide = stage.querySelector('.story-column');
  const compare = stage.querySelector('.living-compare');
  const enter = document.createElement('button');
  enter.type = 'button';
  enter.className = 'life-open';
  enter.setAttribute('aria-controls', 'life');
  enter.innerHTML = '<span class="life-circle" aria-hidden="true"></span>Experience the Space';
  guide.querySelector('.story-body').append(enter);

  const root = document.createElement('section');
  root.id = 'life';
  root.setAttribute('aria-label', 'Life in the living room');
  root.hidden = true;
  root.innerHTML = `
    <div class="life-menu">
      <div class="life-choices"></div>
      <div class="life-caption">
        <span class="life-index">Living room &nbsp; / &nbsp; 03 scenes</span>
        <h3>Life at home</h3>
      </div>
    </div>
    <div class="life-film" hidden>
      <div class="life-screen"></div>
      <div class="life-caption">
        <span class="life-index"></span>
        <h3></h3>
      </div>
      <div class="life-controls">
        <button type="button" class="life-action"></button>
        <button type="button" class="life-back">All scenes</button>
      </div>
      <div class="life-progress" aria-hidden="true"><i></i></div>
      <span class="life-status" role="status"></span>
    </div>
    <button type="button" class="life-return">Return to tour <span aria-hidden="true">×</span></button>`;
  stage.append(root);
  const find = selector => root.querySelector(selector);
  const menu = find('.life-menu');
  const film = find('.life-film');
  const screen = find('.life-screen');
  const action = find('.life-action');
  const message = find('.life-status');
  const progress = find('.life-progress i');
  const close = find('.life-return');
  let current, origin, frame, timer, sounds, profileAtStart;

  const points = scenes.map(scene => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'life-point';
    button.dataset.scene = scene.id;
    button.innerHTML = '<i aria-hidden="true"></i><span>' + scene.name + '</span>';
    button.setAttribute('aria-description', scene.place + '. ' + scene.description);
    button.onclick = () => openScene(scene);
    find('.life-choices').append(button);
    return button;
  });

  function placePoints() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const format = profile();
    const [width, height] = format === 'tall' ? [1225, 1284] : [1600, 600];
    const scale = Math.max(w / width, h / height);
    points.forEach((button, i) => {
      const [x, y] = scenes[i][format];
      const xx = w / 2 + (x - width / 2) * scale;
      const yy = h / 2 + (y - height / 2) * scale;
      const flip = xx > w - 118 || (i === 1 && xx > 85);
      button.classList.toggle('flip', flip);
      button.style.left = clamp(xx, flip ? 104 : 26, w - (flip ? 26 : 112)) + 'px';
      button.style.top = clamp(yy, 80, h - 29) + 'px';
    });
  }

  // A pending fetch or media callback must not take over a later choice.
  function release() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    sounds?.stop();
    sounds = null;
    const video = screen.querySelector('video');
    screen.replaceChildren();
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    message.textContent = '';
    progress.style.transform = 'scaleX(0)';
  }

  function leave(focus = false) {
    if (root.hidden) return;
    release();
    root.hidden = true;
    current = null;
    delete stage.dataset.life;
    guide.inert = compare.inert = false;
    if (focus) enter.focus({preventScroll: true});
  }

  function choose() {
    release();
    root.hidden = menu.hidden = false;
    guide.inert = compare.inert = film.hidden = true;
    stage.dataset.life = 'menu';
    placePoints();
    points[Math.max(0, scenes.indexOf(current))].focus({preventScroll: true});
    current = null;
  }

  // Start exactly on the walkthrough crop, then follow the people as the
  // camera pushes in. Drive both the move and the sound from media time.
  function frameShot(node, time) {
    if (profileAtStart !== 'tall') return;
    const crop = 1224 - 1284 * stage.clientWidth / stage.clientHeight;
    if (crop <= 0) return;
    const q = clamp(time / 1.55);
    const pan = clamp(.5 + (current.focus - 612) / crop);
    node.style.objectPosition = (50 + (pan * 100 - 50) * q * q * (3 - 2 * q)) + '% 50%';
  }

  function showStill(failed = false) {
    release();
    const still = new Image();
    still.alt = current.description;
    still.onerror = () => {
      if (still.parentNode !== screen) return;
      still.remove();
      message.textContent = 'Scene unavailable. Please try again.';
    };
    screen.append(still);
    still.src = './assets/living/' + current.id + '-' + profileAtStart + '.webp';
    frameShot(still, 8);
    action.textContent = failed ? 'Retry' : 'Play film';
    action.onclick = play;
    find('.life-progress').hidden = true;
    message.textContent = failed ? 'Showing a still. The film could not load.' : '';
  }

  function play() {
    release();
    const video = document.createElement('video');
    video.muted = video.playsInline = video.disablePictureInPicture = true;
    video.setAttribute('aria-label', current.description);
    video.setAttribute('playsinline', '');
    screen.append(video);
    const active = () => screen.firstChild === video;
    sounds = sceneSounds(current.id);
    find('.life-progress').hidden = false;
    action.textContent = 'Pause';

    function paint() {
      if (!active()) return;
      const t = video.currentTime;
      frameShot(video, t);
      progress.style.transform = 'scaleX(' + clamp(t / (video.duration || 8)) + ')';
      if (video.paused || video.ended) return;
      sounds.at(t);
      frame = requestAnimationFrame(paint);
    }

    function waiting() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (active() && !video.paused) message.textContent = 'Loading ' + current.name + '…';
        timer = setTimeout(() => {
          if (active() && !video.paused && video.readyState < 3) showStill(true);
        }, 12000);
      }, 500);
    }

    function start() {
      if (video.ended) video.currentTime = 0;
      waiting();
      video.play().catch(error => {
        if (!active() || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') showStill();
        else showStill(true);
      });
    }

    video.onseeked = () => { if (active() && video.paused) paint(); };
    video.onplaying = () => {
      if (!active()) return;
      clearTimeout(timer);
      message.textContent = '';
      action.textContent = 'Pause';
      cancelAnimationFrame(frame);
      paint();
    };
    video.onwaiting = () => { if (active()) waiting(); };
    video.onpause = video.onended = () => {
      if (!active() || !video.paused) return;
      clearTimeout(timer);
      message.textContent = '';
      cancelAnimationFrame(frame);
      sounds.stop();
      action.textContent = video.ended ? 'Replay' : 'Resume';
      paint();
    };
    video.onerror = () => { if (active()) showStill(true); };
    action.onclick = () => video.paused ? start() : video.pause();
    video.src = './assets/living/' + current.id + '-' + profileAtStart + '.mp4';
    start();
  }

  function openScene(scene) {
    current = scene;
    profileAtStart = profile();
    stage.dataset.life = scene.id;
    menu.hidden = true;
    film.hidden = false;
    find('.life-film .life-index').textContent = 'Living room     /     0' + (1 + scenes.indexOf(scene));
    find('.life-film h3').textContent = scene.name;
    if (motion.matches || navigator.connection?.saveData) showStill();
    else play();
    action.focus({preventScroll: true});
  }

  enter.onclick = () => {
    arrive();
    origin = scrollY;
    choose();
  };
  close.onclick = () => leave(true);
  find('.life-back').onclick = choose;
  addEventListener('scroll', () => {
    if (!root.hidden && Math.abs(scrollY - origin) > .5) leave();
  }, {passive: true});
  addEventListener('resize', () => {
    if (root.hidden) return;
    if (!current) placePoints();
    else if (profileAtStart !== profile()) choose();
    else {
      const node = screen.firstChild;
      if (node) frameShot(node, node.currentTime ?? 8);
    }
  }, {passive: true});
  addEventListener('keydown', event => {
    if (root.hidden || event.key !== 'Escape' || document.body.classList.contains('menu-open')) return;
    if (current) choose();
    else leave(true);
  });
  for (const event of ['hashchange','pagehide','house-room-change']) addEventListener(event, () => leave());
  document.addEventListener('visibilitychange', () => { if (document.hidden) screen.querySelector('video')?.pause(); });
  document.getElementById('menu-toggle')?.addEventListener('click', () => leave());
  motion.addEventListener('change', () => { if (current && motion.matches) showStill(); });
  return visible => {
    enter.hidden = !visible;
    if (!visible) leave();
  };
}
