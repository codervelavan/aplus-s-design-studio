"""Keyed takes, their held props, coffee-table holdout, reflections and contact shadows."""
import cv2 as cv
import numpy as np

from key import TAKES
from room import CACHE, byte, tint, polygon, comp, blur

CLIPS={'reading':786, 'tea':2305, 'playtime':42180}


class Cast:
    def __init__(self,name):
        self.name=name
        self.number=CLIPS[name]
        self.folder=CACHE/str(self.number)
        self.track=np.load(self.folder/'alignment.npy')
        self.raw=cv.VideoCapture(str(CACHE/f'{self.number}.mp4'))
        self.start=TAKES[self.number][0]
        self.raw.set(1,self.start)
        self.next_frame=0

    def plate(self,i):
        if i!=self.next_frame:
            self.raw.set(1,i+self.start)
        ok,rgb=self.raw.read()
        if not ok:
            raise RuntimeError(f'Unreadable frame of {self.name}')
        self.next_frame=i+1
        actor=cv.imread(str(self.folder/f'{i:03}.png'),cv.IMREAD_UNCHANGED)
        if actor is None:
            raise ValueError('Run key.py before rendering')
        # Stabilize before adding holdouts. Warps only undo the measured
        # camera transform of the live-action source.
        transform=self.track[i]
        actor=cv.warpAffine(actor,transform,(1280,720))
        rgb=cv.warpAffine(rgb,transform,(1280,720))
        alpha=actor[:,:,3].astype('float32')/255
        colour=actor[:,:,:3].copy()
        x=np.arange(1280)[None,:]
        y=np.arange(720)[:,None]
        if self.name=='playtime':
            # Keep the coloured building pieces as well as the hands. The bed
            # in the source is desaturated. Recover just the coloured pieces.
            hsv=cv.cvtColor(rgb,cv.COLOR_BGR2HSV)
            toys=(x>725)&(x<1116)&(y>574)&(y<695)
            saturated=((hsv[:,:,1]>103)&(hsv[:,:,2]>52)&(hsv[:,:,0]<114))
            mask=((saturated|((hsv[:,:,2]<90)&(x>780)))&toys).astype('uint8')
            mask=cv.morphologyEx(mask,cv.MORPH_CLOSE,cv.getStructuringElement(cv.MORPH_ELLIPSE,(9,9)))
            # Discard the black area that enters at the bottom during the tilt.
            mask[rgb.max(axis=2)<7]=0
            props=blur(mask.astype('float32'),1.15)
            alpha=np.maximum(alpha,props)
            colour=comp(colour,rgb,props)
            colour=byte(colour*tint([1.03,1.01,.879])+tint([1,1,1]))
        elif self.name=='tea':
            # Preserve the shared tray and both occupied cups where the matte
            # considers them furniture. At the end of the dolly, nearer objects
            # move a little more than the window used for registration.
            offset=-25*min(1,i/140)
            pot=polygon((720,1280),np.array([(755,518),(802,467),(841,457),(893,510),(924,516),
                (924,458),(949,455),(957,391),(994,385),(1005,404),(997,467),
                (1029,468),(1057,571),(1057,618),(744,602)])+[offset,0],0)
            dark=(rgb.max(2)<149).astype('float32')*pot
            dark=blur(cv.morphologyEx(dark,cv.MORPH_CLOSE,np.ones((5,5),np.uint8)),1.15)
            mask=polygon((720,1280),[(184,507),(1076,502),(1113,634),(176,659)],1.2)
            # The cup at the right starts beside the tray before being lifted.
            if i<25:
                m=polygon((720,1280),[(725,461),(781,462),(776,546),(726,546)],1.4)
                mask=np.maximum(mask,m*(1-min(1,max(0,(i-9)/15))))
            alpha=np.maximum(alpha,np.maximum(dark,mask))
            colour=comp(colour,rgb,np.maximum(dark,mask))
            # Close the lower edge of the tray in perspective.
            base=polygon((720,1280),[(176,446),(1102,444),(1122,652),(175,673)],1.1)
            alpha[505:]=base[505:]
            grain=np.cos(y*.85)*3+np.sin(y*.21)*4
            lip=polygon((720,1280),[(175,651),(1120,625),(1126,654),(173,682)],1.2)
            wood=byte((1+grain[...,None]/90)*np.ones((1,1280,1),np.float32)*tint([62,41,26]))
            colour=comp(colour,wood,lip)
            # The wooden tea board sits in front of the right hand sitter.
            rim=polygon((720,1280),[(1044+offset,506),(1110,503),(1130,646),(1049+offset,650),(1047+offset,573)],1.4)
            fill=np.broadcast_to(colour[506:650,545:546],(144,1280,3))
            top=byte(fill*tint([.39,.35,.32])+tint([11,9,5]))
            colour[506:650]=comp(colour[506:650],top,rim[506:650])
            colour[503:509,1042+int(offset):1110]=[38,43,56]
            # Preserve contrast on the faces against the backlit windows.
            brightness = np.clip((colour.astype('float32')-38)/209,0,1)
            lift = byte(brightness**.77*tint([284,281,272])+tint([6,6,7]))
            colour=cv.addWeighted(lift,1.29,blur(lift,7),-.29,0)
            alpha=cv.erode(alpha,np.ones((3,3),np.uint8))
            alpha[625:,:]=np.minimum(alpha[625:,:],base[625:,:])
            colour[625:]=comp(colour[625:],wood[625:],lip[625:])
        else:
            # A turn of the page can remove part of the open book from a human matte.
            mask=polygon((720,1280),[(511,518),(622,535),(745,501),(799,598),(593,590),(525,562)])
            colour=comp(colour,rgb,mask)
            alpha=np.maximum(alpha,mask)
        # Remove small isolated islands while keeping the original soft edges.
        alpha=np.clip((alpha-.055)*1.12,0,1)
        return colour,alpha

    def placement(self,r):
        # Sensor space → the corresponding height of a seated adult. The base
        # mark is on the cushion, rear table edge, or the rug beside the sofa.
        if self.name=='reading':
            return (732,614), ((523,736,.562) if r.tall else (728,369,.332))
        if self.name=='tea':
            return (635,647), ((496,814,.457) if r.tall else (733,412,.266))
        return (655,664), ((876,974,.661) if r.tall else (967,502,.412))

    def place(self,r,stage,col,alpha,gold,blue,night):
        anchor,(cx,cy,k)=self.placement(r)
        x0,y0=(int(cx-anchor[0]*k),int(cy-anchor[1]*k))
        # Supersampling preserves fingers, curls and the silhouette of the book.
        a=cv.resize(alpha,None,fx=k,fy=k,interpolation=cv.INTER_AREA)
        p=cv.resize(col*alpha[:,:,None],(a.shape[1],a.shape[0]),interpolation=cv.INTER_AREA)
        p/=np.maximum(.0001,a)[:,:,None]
        h,w=a.shape
        x1=min(x0+w,r.w);y1=min(y0+h,r.h)
        x0=max(0,x0);y0=max(0,y0)
        w=x1-x0; h=y1-y0
        patch=np.s_[y0:y1,x0:x1]
        p=p[:h,:w];a=a[:h,:w]
        # Lighting is independent from the backdrop. Warm the side facing
        # the practical and leave a weaker, cooler skylight on the garden side.
        xx=np.arange(w,dtype=np.float32)[None,:]
        yy=np.arange(h,dtype=np.float32)[:,None]
        rim=np.clip(a-blur(a,3*r.scale),0,1)*2
        right=np.clip((xx-w*.16)/(w*.69),0,1)
        day=tint([1,.986,.959])
        evening=tint([.69,.58,.55])+right[:,:,None]*tint([.57,.28,.055])
        evening-=night*tint([.085,.056,.09])
        if self.name=='tea':
            evening+=tint([.16,.123,.096])*(1-right[:,:,None])
        grade=day+gold*tint([.108,-.085,-.29])
        p*=grade*(1-blue)+evening*blue
        if self.name=='tea':
            # Keep the glints and reflections in the serving board, but bring
            # its near-white backlight down to the value of the walnut in the room.
            board=np.clip((yy-504*k)/(23*k),0,1)[:,:,None]
            grain=np.cos(yy*.43/k)*.012+np.sin(yy*.095/k)*.018
            p*=1-board*(tint([.36,.53,.64])+grain[:,:,None])
            # Diffuse fill for the backlit sitter furthest from the practical.
            bounce=np.exp(-((xx/k-384)/204)**2-((yy/k-255)/182)**2)
            p*=1+bounce[:,:,None]*(.11+.16*blue)
        p+=rim[:,:,None]*(gold*tint([77,54,24])+blue*right[:,:,None]*tint([69,41,12]))
        # Cast occlusion down and into the cushion. A wider ambient shadow meets
        # a narrow contact line at the hips and just beneath the toys.
        shadow=cv.warpAffine(a,np.float32([[1,0,-3*r.scale],[0,1,6*r.scale]]),(w,h))
        shadow=blur(shadow,6*r.scale)*.39
        foot=blur(cv.warpAffine(a,np.float32([[1,0,0],[0,1,2*r.scale]]),(w,h)),1.65*r.scale)
        shadow+=np.clip((yy/h-.48)*3,0,1)*foot*.48
        if self.name=='playtime':
            shadow+=r.pool(cx,cy,136*r.scale,16*r.scale)[patch]*.25
            shadow+=r.pool(cx+61*r.scale,cy-12*r.scale,75*r.scale,9*r.scale)[patch]*.19
        elif self.name=='reading':
            shadow+=r.pool(cx,cy,91*r.scale,17*r.scale)[patch]*.27
        else:
            shadow+=r.pool(cx,cy+3*r.scale,110*r.scale,8*r.scale)[patch]*.62
        occluder=r.cup if self.name=='tea' else r.occlude
        bg=stage[patch].copy()
        fg=byte(bg*(1-np.clip(shadow,0,.8))[:,:,None])
        fg=comp(fg,byte(p),a)
        stage[patch]=comp(fg,bg,occluder[patch])
        if self.name!='playtime':
            # Moving reflection on honed stone. It stops at the edge of the top.
            mat=np.float32([[1,0,x0],[0,-.48,cy+.48*(cy-y0)]])
            ray=cv.warpAffine(a,mat,r.size)
            soft=blur(ray,5*r.scale)*r.reflection*(1-r.cup)
            stage=cv.addWeighted(stage,1,byte(soft[:,:,None]*tint([37,33,28])), -1,0)
        return stage
