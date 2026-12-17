"""Extract foreground and recurrent alpha from locally licensed video takes.
Run at the project root. Model, source clips and actor layers stay in .cache.
"""
import hashlib
from pathlib import Path
import sys
import time

import cv2 as cv
import numpy as np
import onnxruntime as ort

CACHE = Path('.cache/life')
MODEL = CACHE / 'rvm.onnx'
WARMUP = 8
TAKES = {
    # source index: first frame, sha256 of 720p take
    786: (34, 'f2878c6fa5fc43d7c5cd00da409289f338c97b536dff90c3e1f8b57d5633ee44'),
    2305: (0, '30ca1264c0486676e5cc1dc33aa9498dea0c5b93e630c27b68d40d0cdd075f71'),
    42180: (39, '06759d1dbfd470020acf1e3f801e390ded3e4802c2c57bca1924eafe9e93bb59')
}
COUNT = 192


def check(path, sha):
    if hashlib.sha256(path.read_bytes()).hexdigest() != sha:
        raise ValueError(f'Unexpected input {path}. Check the take and its registration.')


def extract(session, take):
    start, sha = TAKES[take]
    path = CACHE / f'{take}.mp4'
    check(path, sha)
    output = CACHE / str(take)
    output.mkdir(exist_ok=True)
    capture = cv.VideoCapture(str(path))
    capture.set(cv.CAP_PROP_POS_FRAMES, start)
    recurrent = [np.zeros([1, 1, 1, 1], dtype=np.float32)] * 4
    downsample = np.array([.5], dtype=np.float32)
    inputs = [x.name for x in session.get_inputs()]
    timer = time.monotonic()
    for i in range(COUNT):
        ok, bgr = capture.read()
        if not ok:
            raise RuntimeError(f'Failed at frame {start+i} of {path}')
        rgb = cv.dnn.blobFromImage(bgr, 1 / 255, swapRB=True)
        # Pre-roll the first frame to settle the recurrent state.
        for _ in range(WARMUP if i == 0 else 1):
            fgr, alpha, *recurrent = session.run(None, dict(zip(inputs, [rgb, *recurrent, downsample])))
        key = np.clip(alpha[0, 0], 0, 1)
        # Preserve original detail in opaque regions. Use the matting estimate
        # along hair and moving edges to keep the source wall from spilling in.
        amount = np.clip((1-key)*3, 0, 1)[..., None]
        rgb = bgr + (fgr[0, ::-1].transpose(1, 2, 0)*255-bgr)*amount
        plate = np.dstack((rgb, 255*key)).clip(0, 255).round().astype('uint8')
        if not cv.imwrite(str(output / f'{i:03}.png'), plate, [cv.IMWRITE_PNG_COMPRESSION, 1]):
            raise IOError(output)
        if i % 48 == 47:
            print(f'{take} {i+1}/{COUNT} in {time.monotonic()-timer:.1f}s', flush=True)
    capture.release()


if __name__ == '__main__':
    check(MODEL, '88d4531297118f595bf2fd60f6f566aec2e559393802d1f436c380f0cbbd2828')
    cv.setNumThreads(2)
    options = ort.SessionOptions()
    options.intra_op_num_threads = 5
    model = ort.InferenceSession(str(MODEL), sess_options=options, providers=['CPUExecutionProvider'])
    for clip in map(int, sys.argv[1:]):
        extract(model, clip)
