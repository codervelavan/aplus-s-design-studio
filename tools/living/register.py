"""Stabilize the three chosen takes in sensor space before placing them in the room."""
import sys

import cv2 as cv
import numpy as np

from key import TAKES, CACHE, COUNT


def track(take):
    cap = cv.VideoCapture(str(CACHE / f'{take}.mp4'))
    cap.set(1, TAKES[take][0])
    alignments = []
    for i in range(COUNT):
        ok, frame = cap.read()
        if not ok:
            raise RuntimeError('Truncated source')
        grey = cv.cvtColor(frame, cv.COLOR_BGR2GRAY)
        if not i:
            base = grey
            mask = np.full_like(grey, 255)
            if take == 42180:
                mask[120:,245:1000] = 0
            if take == 2305:
                mask[:540,180:1160] = 0
            if take == 786:
                mask[65:,390:1080] = 0
            pts = cv.goodFeaturesToTrack(base, maxCorners=260, qualityLevel=.003, minDistance=6, mask=mask, blockSize=7)
        if take == 786:
            # Slider take. Move the chair with the room and ignore the near leaf.
            matrix = np.float32([[1,0,.728*i],[0,1,-.012*i]])
        else:
            moved, good, error = cv.calcOpticalFlowPyrLK(base,grey,pts,None,winSize=(31,31),maxLevel=4)
            sel = (good.ravel()==1) & (error.ravel()<18)
            matrix, hits = cv.estimateAffinePartial2D(pts[sel],moved[sel],ransacReprojThreshold=2)
            if matrix is None or np.count_nonzero(hits) < 8:
                raise ValueError(f'Lost the camera at {take}, {i}')
        alignments.append(cv.invertAffineTransform(matrix))
    cap.release()
    transforms = np.stack(alignments)
    np.save(CACHE / str(take) / 'alignment.npy', transforms)
    return transforms


if __name__=='__main__':
    cv.setNumThreads(3)
    for t in map(int,sys.argv[1:]):
        (CACHE/str(t)).mkdir(exist_ok=True)
        a=track(t)
        print(t, 'maximum translation',abs(a[:,:,2]).max(axis=0),flush=True)
