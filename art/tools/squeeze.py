#!/usr/bin/env python3
"""squeeze — make GIFs smaller without changing a pixel: gifsicle -O3 stores each frame as only what changed since the last.

  python3 art/tools/squeeze.py a.gif b.gif …  [--min 10]

A file is replaced only if the result is at least --min percent smaller AND plays back the same: the same pictures (alpha included)
in the same order, each shown for the same time, and the same loop count (a clip that plays once must go on playing once). Anything else leaves the file
as it was and says why. Needs gifsicle (brew install gifsicle)."""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

def read(path):
    """The clip as what is seen and for how long: [pixels, ms] with equal neighbours folded into one (an optimiser may do that too)."""
    im = Image.open(path); out = []
    for i in range(getattr(im, 'n_frames', 1)):
        im.seek(i); px = np.array(im.convert('RGBA')); px[px[..., 3] == 0] = 0   # what a clear pixel "is" underneath does not show
        if out and (out[-1][0] == px).all(): out[-1][1] += im.info.get('duration', 0)
        else: out.append([px, im.info.get('duration', 0)])
    return out, im.info.get('loop')

def same(a, b):
    (fa, la), (fb, lb) = read(a), read(b)
    if la != lb: return f'loop count {la} -> {lb}'
    if len(fa) != len(fb): return f'{len(fa)} different pictures in a row -> {len(fb)}'
    for i, ((pa, da), (pb, db)) in enumerate(zip(fa, fb)):
        if da != db: return f'picture {i}: shown {da} -> {db} ms'
        if pa.shape != pb.shape or (pa != pb).any(): return f'picture {i}: pixels differ'
    return ''

def main(argv):
    least = float(argv[argv.index('--min') + 1]) if '--min' in argv else 10
    files = [a for i, a in enumerate(argv) if a.endswith('.gif') and (i == 0 or argv[i - 1] != '--min')]
    for f in files:
        with tempfile.TemporaryDirectory() as tmp:
            out = os.path.join(tmp, 'o.gif')
            subprocess.run(['gifsicle', '-O3', '--no-dither', f, '-o', out], check=True, stderr=subprocess.DEVNULL)
            was, now = os.path.getsize(f), os.path.getsize(out); gain = 100 - now * 100 / was
            why = same(f, out) or (f'only {gain:.0f}% smaller' if gain < least else '')
            if not why: os.replace(out, f)
            print(f'{f}: {was} -> {now} bytes ({gain:.0f}% smaller)  {"KEPT AS IT WAS: " + why if why else "replaced, plays back the same"}')

if __name__ == '__main__': main(sys.argv[1:])
