export function createRoomPreview(canvas) {
  const preview = new Image();
  preview.className = 'room-travel-preview';
  preview.alt = '';
  preview.hidden = true;
  canvas.after(preview);
  const cache = new Map();
  let requested = -1;
  function load(index) {
    if (!cache.has(index)) {
      const image = new Image();
      image.src = './assets/room-travel/' + index + '.webp';
      cache.set(index, image.decode().then(() => image, () => null));
    }
    return cache.get(index);
  }
  return {
    show(progress) {
      const index = Math.min(216, Math.max(0, Math.round((progress-.408)*600)));
      if (index === requested) return;
      const direction = index >= requested ? 1 : -1;
      requested = index;
      load(index).then(image => {
        if (!image || requested !== index) return;
        preview.src = image.src;
        preview.hidden = false;
        for (let i=1;i<=4;i++) {
          const next=index+i*direction;
          if (next>=0 && next<=216) load(next);
        }
        for (const key of cache.keys()) if (Math.abs(key-index)>6) cache.delete(key);
      });
    },
    hide() { requested=-1; preview.hidden=true; }
  };
}
