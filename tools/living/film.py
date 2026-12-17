"""Assemble the six eight-second shots from the calibrated camera profiles."""
import argparse
import subprocess
import time
from pathlib import Path

import cv2 as cv
import numpy as np

from cast import Cast, CLIPS
from key import COUNT
from room import Room, ease, mix, CACHE, blur

OUT=Path('dist/assets/living')


def compose(room,person,i):
    t=i/(COUNT-1)
    plate,arrival,gold,blue,night=room.frame(t)
    col,a=person.plate(i)
    image=person.place(room,plate,col,a,gold,blue,night)
    amount=ease(0,1,t)**.76
    # Focus with the move. The foreground and glazing fall away before the cast.
    if person.name!='playtime':
        start=int(.53*room.h)
        grad=np.clip((room.y-(room.sofa[1]+42*room.scale))/(66*room.scale),0.,1.)
        falloff=room.table[start:]*grad[start:]*amount*.79
        bottom=image[start:]
        soft=blur(bottom,2.4*room.scale)
        bottom[:]=cv.blendLinear(bottom,soft,1-falloff,falloff)
    image=cv.multiply(image,room.vignette*(.072*arrival)+(1-.072*arrival),dtype=cv.CV_8U)
    if arrival<1:
        image=mix(room.ref,image,arrival)
    # A continuous, easing optical push from the exact finished frame.
    _,(x,y,scale)=person.placement(room)
    focus={'reading':(1.47,1.19), 'tea':(1.64,1.19), 'playtime':(1.32,1.11)}[person.name]
    zoom=1+amount*(focus[room.tall]-1)
    tx=x-room.w*.5
    ty=y-room.h*.5-74*room.scale
    max_dx=(room.w*(zoom-1))*.485
    max_dy=(room.h*(zoom-1))*.485
    move_x=np.clip(amount*tx*zoom,-max_dx,max_dx)
    move_y=np.clip(amount*ty*zoom,-max_dy,max_dy)
    if room.tall:
        move_x=max_dx*{'reading':-.44,'tea':-.78,'playtime':.33}[person.name]
    M=np.float32([[zoom,0,(1-zoom)*room.w*.5-move_x],[0,zoom,(1-zoom)*room.h*.5-move_y]])
    return cv.warpAffine(image,M,room.size,flags=cv.INTER_CUBIC,borderMode=cv.BORDER_REPLICATE)


def export(r,name,proof):
    actor=Cast(name)
    tag=name+'-'+r.profile
    start=time.monotonic()
    if proof:
        for i in (36,89,145,191):
            img=compose(r,actor,i)
            cv.imwrite(str(CACHE/f'{tag}-{i}.jpg'),img,[cv.IMWRITE_JPEG_QUALITY,96])
        print(tag,'graded frame check',round(time.monotonic()-start,1),flush=True)
        return
    params=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-s',f'{r.w}x{r.h}',
            '-r','24','-pixel_format','bgr24','-i','pipe:0','-an','-vf',
            'scale=trunc(iw/2)*2:ih:out_color_matrix=bt709,format=yuv420p',
            '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
            '-c:v','libx264','-threads','4','-crf','16','-preset','medium',
            '-g','48','-movflags','+faststart']
    pending=CACHE/f'{tag}.mp4'
    with subprocess.Popen([*params,str(pending)],stdin=subprocess.PIPE) as mux:
        for i in range(COUNT):
            mux.stdin.write(compose(r,actor,i).tobytes())
            if (i+1)%48==0:print(tag,i+1,round(time.monotonic()-start,1),flush=True)
        mux.stdin.close()
        if mux.wait():
            raise RuntimeError('Video encode failed')
    pending.replace(OUT/pending.name)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','6.95','-i',str(OUT/pending.name),
                    '-frames:v','1','-quality','88',str(OUT/f'{tag}.webp')],check=True)


if __name__=='__main__':
    cv.setNumThreads(4)
    cli=argparse.ArgumentParser()
    cli.add_argument('--proof',action='store_true')
    cli.add_argument('--profiles',nargs='+',default=['wide','tall'],choices=['wide','tall'])
    cli.add_argument('--activities',nargs='+',default=list(CLIPS),choices=list(CLIPS))
    args=cli.parse_args()
    if not args.proof:
        OUT.mkdir(parents=True,exist_ok=True)
    for profile in args.profiles:
        r=Room(profile)
        for name in args.activities:
            export(r,name,args.proof)
        del r
