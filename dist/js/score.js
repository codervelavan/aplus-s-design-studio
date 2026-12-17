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

let room='entrance', lastBeat=-1;
export function orchestration(id){room=id;}
function tone(freq,length,level,type='sine'){
  if(!enabled||!master||context.state!=='running'||document.hidden)return;
  const now=context.currentTime,o=context.createOscillator(),g=context.createGain();
  o.type=type;o.frequency.value=freq;
  g.gain.setValueAtTime(0,now);
  g.gain.linearRampToValueAtTime(level,now+Math.min(.12,length*.2));
  g.gain.exponentialRampToValueAtTime(.00001,now+length);
  o.connect(g).connect(master);o.start();o.stop(now+length);
}
const voices={
  living:[2,3.4,.026], kitchen:[1,.48,.027],dining:[2,1.7,.031],
  bedroom:[4,5,.021],bath:[3,2.1,.016],exterior:[2,4,.028]
};
function accompany(){
  if(audio.paused||!enabled)return;
  const beat=Math.floor(audio.currentTime/.6);
  if(beat===lastBeat)return;
  lastBeat=beat;
  const v=voices[room];
  if(!v||beat%v[0])return;
  const f=[293.665,440,659.255,440,587.33,329.63,440,659.255][beat%8];
  tone(room==='bath'?f*2:f,v[1],v[2]);
  if(['living','exterior','dining'].includes(room))tone(f/2,v[1],.009,'triangle');
  if(room==='exterior')tone(f*1.5,3,.011);
}
audio.addEventListener('timeupdate',accompany);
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
    [9.29, [293.665,440]],           // model lights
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

// A local Foley bus for each take. Cut its tail on a pause, seek or departure.
// Muted visits create no AudioContext and transfer no separate effects track.
const events = {
  reading: [[1.26,'paper'], [1.57,'leaf'], [4.57,'paper'], [4.92,'leaf']],
  tea: [[.83,'saucer'], [2.25,'china'], [2.34,'saucer'], [4.36,'paper']],
  playtime: [[1.15,'block'], [1.29,'click'], [2.65,'block'], [3.92,'click'],
             [4.4,'block'], [5.75,'click'], [6.17,'block'], [6.24,'click']]
};
let air;
export function sceneSounds(id) {
  let bus, previous = -1;
  function stop() {
    previous = -1;
    if (!bus) return;
    const old = bus;
    old.gain.setTargetAtTime(0, context.currentTime, .012);
    setTimeout(() => old.disconnect(), 90);
    bus = null;
  }
  function sound(kind) {
    if (!bus) {
      bus = context.createGain();
      bus.connect(master);
    }
    const now = context.currentTime;
    function partial(delay, hz, length, level, rustle = false) {
      const start = now + delay;
      const voice = rustle ? context.createBufferSource() : context.createOscillator();
      const envelope = context.createGain();
      if (rustle) {
        if (!air) {
          air = context.createBuffer(1, context.sampleRate, context.sampleRate);
          const samples = air.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
        }
        voice.buffer = air;
        const band = context.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.setValueAtTime(hz, start);
        band.frequency.exponentialRampToValueAtTime(hz * .55, start + length);
        voice.connect(band).connect(envelope);
      } else {
        voice.frequency.value = hz;
        voice.connect(envelope);
      }
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(level, start + (rustle ? length * .23 : .004));
      envelope.gain.exponentialRampToValueAtTime(.00001, start + length);
      envelope.connect(bus);
      voice.start(start);
      voice.stop(start + length);
    }
    if (kind === 'paper' || kind === 'leaf') {
      partial(0, kind === 'paper' ? 1820 : 2810, .44, .061, true);
      partial(.074, 4350, .27, .022, true);
    } else if (kind === 'block' || kind === 'click') {
      partial(0, 2150, .053, .086, true);
      partial(.002, kind === 'block' ? 513 : 738, .097, .032);
      partial(.003, 1268, .051, .014);
    } else if (kind === 'evening') {
      for (let i = 0; i < 3; i++) partial(i * .054, 3540 + 32 * i, .034, .002);
    } else {
      const f = kind === 'china' ? 1360 : 1022;
      partial(0, 3230, .045, .044, true);
      partial(.002, f, .46, .016);
      partial(.003, f * 2.41, .22, .005);
    }
  }
  function at(t) {
    if (previous >= 0 && t >= previous && t - previous < .32 && enabled &&
        master && context.state === 'running' && !document.hidden) {
      for (const [when, kind] of events[id]) {
        if (previous < when && t >= when) sound(kind);
      }
      if (t > 5.35 && Math.floor(t / .62) !== Math.floor(previous / .62)) sound('evening');
    }
    previous = t;
  }
  return {at, stop};
}
