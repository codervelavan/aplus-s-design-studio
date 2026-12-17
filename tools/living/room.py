"""Lighting passes for the courtyard film. Pixel coordinates match the two approved cameras."""
import math
from pathlib import Path

import cv2 as cv
import numpy as np

BASE = Path('dist/assets/matched')
CACHE = Path('.cache/life')


def ease(a,b,x):
    t = min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)


def mix(a,b,q):
    return cv.addWeighted(a,1-q,b,q,0)


def byte(v):
    return np.clip(v,0,255).astype('uint8')


def blur(v,r):
    return cv.GaussianBlur(v,(0,0),r)


def comp(plate, insert, alpha):
    # Premultiplication is deliberately deferred until after colour grading.
    return cv.blendLinear(plate,insert,1-alpha,alpha)


def polygon(shape,p,r=.7):
    alpha = np.zeros(shape,np.float32)
    cv.fillPoly(alpha,[np.int32(p)],1)
    return blur(alpha,r) if r else alpha


def tint(rgb):
    return np.float32(rgb[::-1])


class Room:
    def __init__(self,profile):
        self.tall = tall = profile=='tall'
        self.profile=profile
        self.ref=cv.imread(str(BASE/f'living-{profile}.webp'))
        h,w=self.ref.shape[:2]
        self.h,self.w=h,w
        self.size=(w,h)
        self.scale=1.71 if tall else 1
        self.x=np.arange(w,dtype=np.float32)[None,:]
        self.y=np.arange(h,dtype=np.float32)[:,None]
        self.sofa=(532,745) if tall else (745,374)
        self.lamp=(925,753) if tall else (1069,410)
        self.light=(726,401) if tall else (943,187)
        self.sun=(556,279) if tall else (770,91)
        self.horizon=720 if tall else 353
        if tall:
            glass=[(226,184),(1165,187),(1144,718),(951,718),(921,647),(214,647)]
            table=[(211,962),(357,792),(654,790),(664,797),(694,949),(698,985),(684,999),(224,1000),(212,990)]
            cup=[(467,795),(477,789),(510,786),(531,792),(533,835),(522,848),(483,848),(466,841)]
            mullions=[(222,14),(416,10),(553,25),(602,7),(792,7),(974,10),(1014,25),(1156,12)]
        else:
            glass=[(565,40),(1132,40),(1113,355),(1007,355),(975,315),(576,315)]
            table=[(559,505),(646,401),(822,398),(830,403),(849,501),(848,520),(841,527),(563,527)]
            cup=[(711,402),(722,398),(744,398),(752,402),(753,430),(743,435),(721,435),(712,431)]
            mullions=[(569,6),(682,5),(766,15),(795,5),(906,6),(1022,6),(1044,15),(1123,7)]
        self.table=polygon((h,w),table)
        self.cup=polygon((h,w),cup)
        self.occlude=np.maximum(self.table,self.cup)
        self.window=polygon((h,w),glass)
        if not tall:
            self.window+=polygon((h,w),[(0,0),(207,0),(236,333),(193,331),(0,366)])
        self.depth=blur(self.window,3*self.scale)
        self.panes=self.window.copy()
        for x,r in mullions:
            self.panes[:,x-r//2:x+(r+1)//2]=0
        self.panes=blur(self.panes,1)
        self.shadow_mask=self.floor_shadow()
        self.setup()

    def pool(self,x,y,rx,ry):
        return np.exp(-((self.x-x)/rx)**2-((self.y-y)/ry)**2)

    def floor_shadow(self):
        low=self.horizon
        reach=(self.y-low)/(self.h-low)
        surface=np.clip(reach*23,0,1)
        surface=surface*self.pool(self.w*.68,low,self.w*.5,self.h*.64)
        return (surface*(1-self.occlude)).astype(np.float32)

    def fixture(self,plate,on,opacity=1):
        # Project the two Cycles passes at the same scale as the upholstery.
        pos=self.lamp
        factor=(.303 if self.tall else .329)*self.scale
        lamp=cv.imread(str(CACHE/('lamp-lit.png' if on else 'lamp-day.png')),cv.IMREAD_UNCHANGED)
        alpha=lamp[:,:,3].astype('float32')/255
        premult=lamp[:,:,:3]*alpha[:,:,None]
        mixin=cv.resize(np.dstack((premult,alpha)),None,fx=factor,fy=factor,interpolation=cv.INTER_AREA)
        dx=int(pos[0]-609*factor)
        dy=int(pos[1]-1048*factor)
        layer=plate.copy()
        region=layer[dy:dy+mixin.shape[0],dx:dx+mixin.shape[1]]
        region[:]=byte(region*(1-mixin[:,:,3:])+mixin[:,:,:3])
        if self.tall:
            # The portrait camera places the foot behind the far sofa arm.
            seat=polygon((self.h,self.w),[(772,646),(899,646),(911,651),(919,683),(961,708),(990,732),(990,834),(772,834)])
            layer=comp(layer,plate,seat)
        return mix(plate,layer,opacity)

    def setup(self):
        tall=self.tall
        x,y=self.x,self.y
        s=self.scale
        lx,ly=self.light
        fx,fy=self.lamp
        sx,sy=self.sofa
        ax,ay=self.sun
        local=self.pool
        base=self.ref.astype('float32')
        outside=self.depth[...,None]
        floor=1-outside
        # Key, warm floor bounce and wall light follow the room, not the screen.
        rug=local(sx+82*s,sy+78*s,320*s,142*s)
        seat=local(sx,sy-46*s,231*s,148*s)
        side=local(fx+138*s,fy-223*s,135*s,222*s)
        cast=local(lx,ly+179*s,162*s,112*s)
        refl=local(sx+22*s,sy+96*s,27*s,111*s)*self.table
        wall=local(sx-348*s,sy-194*s,133*s,185*s)
        shadow=local(fx,fy+4*s,44*s,11*s)*(0 if tall else 1)
        # Background keyframes use separate exposures for outside and inside.
        # All operations below are BGR channel weights in display space.
        self.day=self.fixture(byte(base*(1-.41*shadow[:,:,None])),False)
        late=base*tint([1.07,.815,.59])+tint([5,1,0])
        late+=((cast*.16+rug*.06+wall*.09+side*.22)[:,:,None]*base)*tint([1,.75,.4])
        garden=(base-96)*1.06*tint([1,.84,.6])+tint([103,74,44])
        garden+=local(ax+118*s,ay+40*s,184*s,148*s)[:,:,None]*tint([68,32,3])
        self.late=self.fixture(byte((late*floor+garden*outside)*(1-.50*shadow[:,:,None])),False)
        # A real low-light hierarchy. The outside falls into blue hour, while
        # the paper shade, wood, stone and skin hold detail.
        self.evening=[]
        for night in [False,True]:
            cool=tint([.092,.14,.216] if night else [.31,.42,.60])
            exterior=(base**1.16/(255**.16))*cool + tint([1,4,11] if night else [4,7,14])
            interior=base*tint([.20,.205,.26] if night else [.38,.38,.45])
            ambient=cast*.61+side*.59+wall*.59+seat*.36+rug*.28
            interior+=base*ambient[:,:,None]*tint([1,.637,.298])*(1 if night else .62)
            interior+=refl[:,:,None]*tint([37,19,3])
            interior+=local(sx-82*s,sy-445*s,172*s,191*s)[:,:,None]*tint([22,12,3])
            # Garden uplights spread below the planting line and reflect the room.
            for a,b in [(ax-116*s,sy-118*s),(ax+203*s,sy-105*s)]:
                exterior+=local(a,b,45*s,77*s)[:,:,None]*base*tint([.31,.197,.055])
            if not tall:
                exterior+=local(124,247,49,109)[:,:,None]*base*tint([.23,.148,.029])
            env=exterior*outside+interior*floor
            env*=1-.68*shadow[:,:,None]
            # Small distant points of light, seen only through glass.
            for u,v,r in [(-98,-88,1.95),(-84,-87,1.4),(164,-75,2.1),(174,-78,1.2),(78,-133,1.1)]:
                px=int(ax+u*s); py=int(sy+v*s)
                bulb=local(px,py,s*r,s*r)*.9+local(px,py,s*r*4,s*r*4)*.14
                env+=(bulb*self.panes)[:,:,None]*tint([205,150,76])
            # Soft secondary image of the lamp in the glass.
            ghost=local(lx-72*s,ly-25*s,33*s,20*s)*self.panes
            env+=ghost[:,:,None]*tint([14,10,5])
            env+=local(lx,ly,88*s,93*s)[:,:,None]*tint([42,22,5])
            env+=local(lx,ly,42*s,34*s)[:,:,None]*tint([74,37,6])
            if tall:
                env+=local(555,0,225,92)[:,:,None]*tint([108,67,27])
            grade=self.fixture(comp(byte(env),blur(byte(env),2*s),self.depth*.81),True)
            grade=cv.addWeighted(grade,.992,blur(grade,4*s),.045,0)
            self.evening.append(grade)
        # Soft focus behind the glass. Avoid blurring faces and silhouettes.
        for frame in (self.late,):
            frame[:]=comp(frame,blur(frame,2*s),self.depth*.81)
        self.reflection=local(sx-15*s,sy+76*s,111*s,98*s)*self.table
        self.beams=[]
        for i in range(31):
            u=i/30
            xx=ax+s*(16+151*u);yy=ay+s*(19+79*u)
            falloff=local(xx,yy,s*146,s*116)
            glare=local(xx,yy,s*32,s*34)
            sun=local(xx,yy,s*8,s*8)
            disk=(glare*1.31+sun*1.4)*self.panes + falloff*.21 + glare*.42
            self.beams.append(byte(disk[:,:,None]*tint([156,81,29])))
        self.vignette=local(sx,sy-66*s,self.w*.59,self.h*.77)
        self.vignette=cv.merge([self.vignette]*3)


    def frame(self,t):
        q=ease(.012,.16,t)
        p=ease(.065,.44,t)
        blue=ease(.41,.72,t)
        night=ease(.68,.97,t)
        if night:
            stage=mix(*self.evening,night)
        elif blue:
            stage=mix(self.late,self.evening[0],blue)
        elif p:
            stage=mix(self.day,self.late,p)
        else:
            stage=self.day.copy()
        if p and blue<1:
            # Sun and mullion shadows move in the same direction as the sun sets.
            motion=ease(.065,.72,t)
            stride=motion*29.999
            a=int(stride)
            glow=mix(self.beams[a],self.beams[a+1],stride-a)
            amplitude=math.sin(motion*math.pi)**1.45*.73
            stage=cv.addWeighted(stage,1,glow,amplitude,0)
            if amplitude>.005:
                y0=self.horizon
                z=self.scale
                u=((self.x-self.sun[0])/z-(self.y[y0:]-y0)*(.9+motion*.65)/z-210*motion)
                stripe=np.minimum(abs((u+88)%176-88),abs((u+44)%88-44)*1.24)
                m=self.shadow_mask[y0:]*(.08-.28*np.exp(-(stripe/8)**2))*amplitude+1
                stage[y0:]=byte(stage[y0:]*m[:,:,None])
        return stage, q, p*(1-blue), blue, night
