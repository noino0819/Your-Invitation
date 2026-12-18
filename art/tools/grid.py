#!/usr/bin/env python3
"""grid — in a device screenshot of the page, how many device pixels is each art pixel? All the same = crisp.

  python3 art/tools/grid.py screenshot.png [--crop x,y,w,h]     (crop in screenshot px: the picture alone)

Looks for the columns and rows where the picture changes (the edges between art pixels) and prints the spacings between them.
One spacing (or whole multiples of one) = every art pixel is the same size. Two neighbouring numbers (5 and 6) = a fractional device
pixel ratio is stretching some art pixels: the size in CSS px has to be  art px × N ÷ devicePixelRatio. A blurred edge shows as
'soft': the share of pixels that are a blend of their two neighbours.
"""
import sys
from collections import Counter
import numpy as np
from PIL import Image

def spacings(a, axis):
    d = np.abs(np.diff(a.astype(np.int32), axis=axis)).sum(axis=(1 - axis, 2))  # how much changes across each boundary
    edges = np.flatnonzero(d > d.max() * 0.04)
    return Counter(np.diff(edges).tolist())

def main(argv):
    opt = {argv[i][2:]: argv[i + 1] for i in range(len(argv) - 1) if argv[i].startswith('--')}
    a = np.array(Image.open([x for x in argv if not x.startswith('--') and x not in opt.values()][0]).convert('RGB'))
    if 'crop' in opt: x, y, w, h = map(int, opt['crop'].split(',')); a = a[y:y + h, x:x + w]
    bad = 0
    for name, axis in (('across', 1), ('down', 0)):
        c = spacings(a, axis); unit = max(c, key=c.get); n = sum(c.values())
        off = sum(v for k, v in c.items() if k % unit) / n  # edges that do not fall a whole number of art px after the last one
        bad += off > 0.1                                   # (a few always do: page furniture drawn over the picture)
        print(f'{name}: art px = {unit} device px; spacings {dict(sorted(c.items(), key=lambda kv: -kv[1])[:5])}; {100 * off:.0f} % off the grid -> {"UNEVEN" if off > 0.1 else "even"}')
    b = a.astype(np.int32); mid = b[:, 1:-1]; l, r = b[:, :-2], b[:, 2:]
    soft = ((np.abs(mid - l).sum(-1) > 12) & (np.abs(mid - r).sum(-1) > 12) & (np.abs(l - r).sum(-1) > 40) & (np.abs(2 * mid - l - r).sum(-1) < np.abs(l - r).sum(-1) * 0.5)).mean()
    print(f'soft: {100 * soft:.2f} % of pixels are a blend of their neighbours')
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
