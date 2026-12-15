"""Render the original score 'Light Court' locally with NumPy and FFmpeg.
Run from the repository root. No recordings, samples, plug-ins or network.
"""
from pathlib import Path
import subprocess
import numpy as np

SR = 32000
BAR = 4.8
rng = np.random.default_rng(51)
# Broken voicings for felt keys over bowed harmonics. Time in eighth notes.
score = [
    ((38,45,52,57), [(0,62),(.17,69),(2.96,73),(5,76),(5.91,74)]),
    ((38,45,52,57), [(2,69),(4.95,64),(6,66)]),
    ((33,45,52,59), [(0,61),(.12,68),(2.88,69),(5,73)]),
    ((33,45,52,59), [(1,64),(3.03,59),(5.9,61)]),
    ((35,42,50,57), [(0,62),(.16,66),(2.87,69),(5,76),(6.05,73)]),
    ((35,42,50,57), [(2.95,66),(4.96,62),(6,61),(7,59)]),
    ((40,47,54,57), [(0,64),(.13,71),(5.1,69)]),
    ((40,47,52,56), [(.1,64),(2.1,68),(4,66)]),
    ((38,45,52,57), [(0,62),(.12,69),(1,73),(2.94,76),(5,78),(6.94,76)]),
    ((38,45,52,57), [(.8,69),(2,73),(4.04,74),(6,69)]),
    ((37,45,52,59), [(0,64),(.16,71),(3,73),(5,76),(5.98,71)]),
    ((37,45,52,59), [(.2,68),(2.92,69),(5.1,64)]),
    ((35,42,50,57), [(0,62),(.16,69),(2.9,74),(4,73),(5,71)]),
    ((35,42,50,57), [(.3,66),(3,69),(5.05,64),(7,62)]),
    ((33,45,52,56), [(0,61),(.19,64),(1.93,68),(3,69),(6,71)]),
    ((33,45,52,59), [(.1,64),(3,61),(5,59)]),
    ((38,45,52,57), [(0,57),(.12,64),(3,66),(6.13,62)]),
    ((38,45,52,57), [(2.98,57)]),
]
n = round(BAR * len(score) * SR)
dry = np.zeros((2,n), dtype='f')
wet = np.zeros_like(dry)
hz = lambda m: 440 * 2**((m-69)/12)
time = lambda sec: np.arange(round(sec*SR)) / SR
def mix(when, wave, pan=0., gain=1., send=.5):
    start = round(when * SR) % n
    end = min(n-start, len(wave))
    stereo = gain*wave*np.sqrt([[1-pan], [1+pan]])
    for dst, amount in [(dry,1.),(wet,send)]:
        dst[:, start:start+end] += stereo[:,:end]*amount
        if end < len(wave):
            dst[:, :len(wave)-end] += stereo[:,end:]*amount

def felt(note, at, velocity):
    f = hz(note)
    t = time(7.2)
    # Inharmonic steel strings with staggered beating and a very soft hammer.
    wave = 0.
    for k,amp in enumerate([1,.54,.26,.095,.08,.048,.02,.012,.008,.005],1):
        speed = .52 + .13*k + .00062*f
        env = np.exp(-speed*t)*(.56+.44*np.exp(-3.8*t))
        phase = 2*np.pi*t*f*k*np.sqrt(1+.00015*k*k)
        wave += amp * env * np.sin(phase+.64*k) * np.cos(.0035*f*t*k)
    key = rng.normal(size=len(t))
    key = np.convolve(key,np.hanning(21)/5,mode='same')
    wave += .082 * key*np.exp(-42*t) + .043*np.sin(t*425)*np.exp(-24*t)
    wave *= (1-np.exp(-240*t)) * np.minimum(1,(7.2-t)*4)
    mix(at,wave,(note-66)*.026+rng.uniform(-.10,.10),velocity*.5*(320/f)**.39,.68)

def arco(note, at, length, gain):
    t = time(length+4.1)
    f = hz(note)
    env = .5-.5*np.cos(np.pi*np.minimum(1,t/2.7))
    env *= .5+.5*np.cos(np.pi*np.clip((t-length)/4,0,1))
    for strand in range(3):
        ph = rng.random(5)*6.28
        cycle = t*f*(1+(strand-1)*.0026)+.037*np.sin(t*3.3+ph[0])+.012*np.sin(t*29+ph[1])
        wav = 0
        for k,amp in enumerate([1,.46,.24,.135,.06,.035,.021],1):
            wav += amp*np.sin(2*np.pi*cycle*k+ph[k%5])*(.88+.12*np.sin(t*1.32+ph[k%5]))
        mix(at,wav*env,(strand-1)*.62,gain*.34,.54)
for i,(chord,keys) in enumerate(score):
    if i==0 or chord!=score[i-1][0]:
        bars=2 if i+1<len(score) and chord==score[i+1][0] else 1
        for j,note in enumerate(chord):
            arco(note,BAR*i-1.95+.24*j,bars*BAR,[.32,.155,.098,.076][j])
        if 3<=i<=14: arco(chord[2]+12,BAR*i+.75,BAR*bars-2.7,.054)
    for index,(eighth,note) in enumerate(keys):
        velocity = (.82 if index==0 else .62) * rng.uniform(.78,1.03)
        felt(note, BAR*i+.12+eighth*.6, velocity)
    if i%2==0:
        felt(chord[0]+12, BAR*i+.045,.49)
        felt(chord[1]+12, BAR*i+1.19,.29)
        if i>2 and i<16:
            felt(chord[2]+12, BAR*i+2.52,.225)

# Short stone reflections and a longer diffuse, progressively darkening tail.
t = time(5.2)
for side in range(2):
    air = rng.normal(size=len(t))
    ir = np.convolve(air,np.hanning(12)/6,'same')*np.exp(-2.4*t)
    ir += np.convolve(air,np.hanning(31)/15,'same')*np.exp(-1.7*t)
    ir *= np.minimum(1,np.maximum(0,t-.014)*17)
    ir *= .59/np.linalg.norm(ir)
    for k,sec in enumerate([.026,.052,.082,.133,.19,.31]):
        ir[round(SR*(sec+rng.uniform(-.005,.005)))]+=.28*(-.84)**k
    wash = np.fft.irfft(np.fft.rfft(wet[side])*np.fft.rfft(ir,n),n)
    dry[side]+=wash
dry = np.tanh(dry*.92)
dry *= .74/np.max(np.abs(dry))
asset = Path('dist/assets/light-court.mp3')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0',
                '-codec:a','libmp3lame','-b:a','112k','-metadata','title=Light Court',
                '-metadata','artist=A+S DESIGN STUDIO',str(asset)],input=dry.T.astype('<f').tobytes(),check=True)
print('Rendered',asset,round(n/SR,2),'s',asset.stat().st_size,'bytes')
