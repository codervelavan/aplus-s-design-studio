const assets = './assets/';
const staticMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function createScrollFilm(figure, { still = false } = {}) {
  const poster = figure.querySelector('img');
  const video = figure.querySelector('video');
  const frame = figure.querySelector('.film-frame');
  const caption = figure.querySelector('figcaption');
  let clip, controller, blob, requested, painted, loading;
  const cache = new Map();

  function reset(next) {
    controller?.abort();
    video.removeAttribute('src');
    video.load();
    if (blob) URL.revokeObjectURL(blob);
    blob = undefined;
    clip = next;
    requested = painted = loading = undefined;
    video.hidden = frame.hidden = true;
    frame.removeAttribute('src');
    cache.clear();
    if (!next) return;
    poster.src = assets + 'posters/' + next.path + '.jpg';
    caption.textContent = next.caption;
    figure.dataset.frame = 'poster';
  }

  function seek() {
    if (!Number.isFinite(video.duration) || video.seeking || requested === painted) return;
    const time = Math.min(requested / 24, Math.max(0, video.duration - 0.5 / 24));
    if (Math.abs(video.currentTime - time) < 0.005 && video.readyState >= 2) {
      painted = requested;
      video.hidden = false;
      figure.dataset.frame = String(painted);
    } else video.currentTime = time;
  }

  video.addEventListener('loadeddata', seek);
  video.addEventListener('seeked', seek);
  video.addEventListener('error', () => { video.hidden = true; });

  function sequence(width, index) {
    const key = width + '/' + String(index + 1).padStart(3, '0') + '.webp';
    if (!cache.has(key)) {
      const image = new Image();
      image.src = assets + 'frames/' + clip.path.split('/').pop() + '/' + key;
      cache.set(key, image.decode().then(() => image.src, () => null));
    }
    return cache.get(key);
  }

  return function update(next, progress = 0) {
    if (clip !== next) reset(next);
    figure.hidden = !next;
    if (!next) return;
    if (still || staticMotion.matches || navigator.connection?.saveData) {
      video.hidden = frame.hidden = true;
      figure.dataset.frame = 'poster';
      painted = requested = undefined;
      return;
    }
    if (next.frames) {
      const index = Math.round(progress * (next.frames - 1));
      const width = figure.clientWidth > 650 ? 1280 : 640;
      const key = width + ':' + index;
      if (key === requested) return;
      requested = key;
      sequence(width, index).then((src) => {
        if (clip !== next || requested !== key || !src) return;
        frame.src = src;
        frame.hidden = false;
        figure.dataset.frame = String(index);
        for (const offset of [-2, -1, 1, 2]) {
          const neighbor = index + offset;
          if (neighbor >= 0 && neighbor < next.frames) sequence(width, neighbor);
        }
        while (cache.size > 10) cache.delete(cache.keys().next().value);
      });
      return;
    }
    requested = Math.round(progress * (next.samples - 1));
    if (loading) { seek(); return; }
    controller = new AbortController();
    const signal = controller.signal;
    loading = fetch(assets + 'video/' + next.path + '.mp4', { signal })
      .then((response) => {
        if (!response.ok) throw new Error('Film unavailable');
        return response.blob();
      })
      .then((media) => {
        if (signal.aborted) return;
        blob = URL.createObjectURL(media);
        video.src = blob;
      })
      .catch(() => {});
  };
}

export function filmMarkup() {
  return '<figure class="scroll-film" hidden><img alt=""><img class="film-frame" alt="" hidden><video muted playsinline preload="auto" aria-hidden="true" hidden></video><figcaption></figcaption></figure>';
}
