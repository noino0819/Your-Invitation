#!/usr/bin/env python3
"""ab — before and after side by side, enlarged without blending, and a third panel with every changed pixel in magenta.

  python3 art/tools/ab.py before.png after.png out.png [--k 4] [--crop x,y,w,h]

A GIF is compared at its first frame. Prints how many pixels differ. Look at the sheet before accepting any pass over a picture.
"""
import sys
import numpy as np
from PIL import Image

def main(argv):
    opt = {argv[i][2:]: argv[i + 1] for i in range(len(argv) - 1) if argv[i].startswith('--')}
    a, b, out = [x for x in argv if not x.startswith('--') and x not in opt.values()]
    A, B = (np.array(Image.open(p).convert('RGBA')) for p in (a, b))
    assert A.shape == B.shape, f'sizes differ: {A.shape} {B.shape}'
    if 'crop' in opt: x, y, w, h = map(int, opt['crop'].split(',')); A, B = A[y:y + h, x:x + w], B[y:y + h, x:x + w]
    k = int(opt.get('k', 4)); diff = (A != B).any(-1)
    D = (B[..., :3] * 0.35).astype(np.uint8); D[diff] = (255, 0, 255)
    bg = np.array([86, 86, 96], np.uint8)
    flat = lambda X: np.where(X[..., 3:] > 0, X[..., :3], bg)
    gap = np.full((A.shape[0], 2, 3), 255, np.uint8)
    sheet = np.concatenate([flat(A), gap, flat(B), gap, D], 1)
    Image.fromarray(sheet).resize((sheet.shape[1] * k, sheet.shape[0] * k), Image.NEAREST).save(out)
    print(f'{int(diff.sum())} of {diff.size} px differ ({100 * diff.mean():.2f} %) -> {out}')

if __name__ == '__main__':
    main(sys.argv[1:])
