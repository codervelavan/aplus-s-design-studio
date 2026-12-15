// The music belongs to the document, so room changes never restart it.
// The first explicit press unlocks audio. Silent visits transfer no audio files.
const control = document.getElementById('tour-sound');
const status = control.querySelector('.sound-label');
const audio = new Audio();
audio.preload = 'none';
audio.loop = true;
let context, master, enabled = false, loaded = false, pauseTimer;
let previous = 0, lastCue = -Infinity;

function show(label) {
  control.setAttribute('aria-pressed', String(enabled));
  status.textContent = label;
  control.title = label === 'Unavailable' ? 'Music unavailable. Try again' :
    enabled ? 'Mute Light Court' : 'Play Light Court';
}
function fade(level, seconds) {
  if (!master) return;
  const gain = master.gain;
  const now = context.currentTime;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(gain.value, now);
  gain.linearRampToValueAtTime(level, now + seconds);
}
function unlock() {
  if (loaded) return;
  loaded = true;
  audio.src = new URL('../assets/light-court.mp3', import.meta.url).href;
  audio.volume = .41;
  try {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    context.createMediaElementSource(audio).connect(master);
  } catch {
    // Older engines can play the same score using the media element alone.
    master = null;
  }
}
function silence() {
  clearTimeout(pauseTimer);
  if (master && !document.hidden) {
    fade(0, .22);
    pauseTimer = setTimeout(()=>{audio.pause(); context.suspend().catch(()=>{});}, 240);
  } else {
    audio.pause();
    context?.suspend().catch(()=>{});
  }
}
function play() {
  clearTimeout(pauseTimer);
  context?.resume().catch(()=>{});
  fade(1, .42);
  audio.play().then(()=>{
    if (enabled) show('Sound on');
  }).catch(error=>{
    if (error.name === 'AbortError' || !enabled) return;
    enabled = false;
    silence();
    show('Unavailable');
  });
}
control.addEventListener('click', ()=>{
  enabled = !enabled;
  show(enabled ? 'Sound on' : 'Sound off');
  if (enabled) {
    unlock();
    if (audio.error) audio.load();
    play();
  } else silence();
});
document.addEventListener('visibilitychange', ()=>{
  if (!enabled) return;
  if (document.hidden) silence();
  else play();
});
addEventListener('pagehide', silence);
addEventListener('pageshow', ()=>{ if (enabled && !document.hidden) play(); });

// Quiet, short resonances in the score's key follow changes in the actual
// scene. Only trigger on forward crossings, with a guard against scroll jitter.
export function scoreAt(position) {
  const from = previous;
  previous = position;
  if (!enabled || !master || context.state !== 'running' || position<=from) return;
  const now = context.currentTime;
  if (now-lastCue < 1.15) return;
  const cue = [
    [3.37, [440,659.255,880]],       // concealed lettering light
    [5.73, [146.832,220]],           // passage
    [9.26, [293.665,440]],           // model lights
  ].find(([at])=>from<at && position>=at && position-at<.42);
  if (!cue) return;
  lastCue = now;
  cue[1].forEach((freq,i)=>{
    const partial = context.createOscillator(), env = context.createGain();
    const start = now+i*.13;
    partial.frequency.value = freq;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(.022/(1+i), start+.065);
    env.gain.exponentialRampToValueAtTime(.00001, start+3.8);
    partial.connect(env).connect(master);
    partial.start(start);
    partial.stop(start+3.9);
  });
}
