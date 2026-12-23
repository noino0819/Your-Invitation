#!/usr/bin/env python3
"""finish — the last pass over a finished picture, the way a pixel artist cleans up: fewer colours, no crumbs.

  python3 art/tools/finish.py in.png|in.gif out.png|out.gif [--merge 0] [--crumb 0.05] [--keep '#rrggbb,…'] [--report]

1. merge   (off unless asked: --merge 0.012) colours closer than that OKLab distance become the more used of the two, never by
           more than that distance. Look at the A/B first: haze, light shafts and dusk bands are MADE of near-equal tones, and
           merging flattens them (the garden lost its mist at 0.012, its floor changed hue at 0.02). Over all frames of a GIF at once, so a colour means the same thing in every frame.
2. crumbs  a pixel that touches none of its own colour (8 neighbours), or a 2 px cluster, takes the colour that most of its
           neighbours have, if that colour is within --crumb of its own. A lone pixel that stands out (an eye, a star, a glint:
           further than --crumb from everything round it) is a decision and stays.
Nothing else moves: no pixel is shifted, no outline redrawn. Fully transparent stays transparent; alpha is made 0 or 255 (>= 128).
"""
import sys
import numpy as np
from PIL import Image
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from lint import oklab, labels

def read(path):
    im = Image.open(path); n = getattr(im, 'n_frames', 1); frames, dur = [], []
    for i in range(n): im.seek(i); frames.append(np.array(im.convert('RGBA'))); dur.append(im.info.get('duration', 40))
    return frames, dur, im.info.get('loop', 0)

def merge_map(cols, cnt, lab, eps, keep):
    """From the least used colour up, fold it into the most used colour within eps that has not itself been folded. A colour that
    took another in stays (no chains: nothing ends up further than eps from where it began). Returns the new index per colour."""
    to = np.arange(len(cols)); gone = np.zeros(len(cols), bool); took = np.zeros(len(cols), bool); base = cnt.copy()
    for i in np.argsort(base, kind='stable'):
        if cols[i] in keep or took[i]: continue
        d = np.linalg.norm(lab - lab[i], axis=1); d[i] = 9; d[gone] = 9
        near = np.flatnonzero((d < eps) & (base >= base[i]))
        if len(near):
            j = near[np.argmax(base[near])]; to[i] = j; gone[i] = True; took[j] = True
    return to

def crumbs(idx, solid, lab, eps, passes=2):
    h, w = idx.shape; fixed = 0
    for _ in range(passes):
        _, size = labels(idx, solid)
        ys, xs = np.nonzero((size > 0) & (size <= 2))
        out = idx.copy()
        for y, x in zip(ys.tolist(), xs.tolist()):
            me = idx[y, x]; votes = {}
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if (dy or dx) and 0 <= yy < h and 0 <= xx < w and solid[yy, xx] and idx[yy, xx] != me and size[yy, xx] > 2:
                        votes[idx[yy, xx]] = votes.get(idx[yy, xx], 0) + (2 if not (dy and dx) else 1)  # a side counts twice a corner
            if not votes: continue
            best = max(votes, key=lambda c: (votes[c], -np.linalg.norm(lab[c] - lab[me])))
            if np.linalg.norm(lab[best] - lab[me]) < eps: out[y, x] = best; fixed += 1
        idx = out
    return idx, fixed

def main(argv):
    args = [a for a in argv if not a.startswith('--')]; opt = {argv[i][2:]: argv[i + 1] for i in range(len(argv) - 1) if argv[i].startswith('--') and not argv[i + 1].startswith('--')}
    args = [a for a in args if a not in opt.values()]; src, dst = args
    eps_m, eps_c = float(opt.get('merge', 0)), float(opt.get('crumb', 0.05))
    keep = {int(c.strip().lstrip('#'), 16) for c in opt.get('keep', '').split(',') if c.strip()}
    frames, dur, loop = read(src)
    stack = np.stack(frames); solid = stack[..., 3] >= 128
    key = (stack[..., 0].astype(np.int64) << 16) | (stack[..., 1].astype(np.int64) << 8) | stack[..., 2]
    cols, inv, cnt = np.unique(key[solid], return_inverse=True, return_counts=True)
    rgb = np.stack([(cols >> 16) & 255, (cols >> 8) & 255, cols & 255], -1).astype(np.uint8); lab = oklab(rgb)
    to = merge_map(cols.tolist(), cnt.astype(np.int64).copy(), lab, eps_m, keep) if eps_m > 0 else np.arange(len(cols))
    idx = np.full(key.shape, -1, np.int64); idx[solid] = to[inv]
    fixed = 0
    for f in range(len(frames)):
        idx[f], n = crumbs(idx[f], solid[f], lab, eps_c); fixed += n
    out = np.zeros_like(stack); out[solid] = np.concatenate([rgb[idx[solid]], np.full((int(solid.sum()), 1), 255, np.uint8)], 1)
    left = len(np.unique(idx[solid]))
    if dst.lower().endswith('.gif'):
        used = np.unique(idx[solid]); remap = np.zeros(len(cols), np.int64); remap[used] = np.arange(len(used))
        clear = len(used) if (~solid).any() else None
        assert len(used) + (clear is not None) <= 256, f'{len(used)} colours: a GIF holds 256'
        pal = rgb[used].ravel().tolist() + [0, 0, 0] * (256 - len(used))
        ims = []
        for f in range(len(frames)):
            p = np.where(solid[f], remap[np.maximum(idx[f], 0)], clear or 0).astype(np.uint8)
            im = Image.fromarray(p, 'P'); im.putpalette(pal); ims.append(im)
        ims[0].save(dst, save_all=True, append_images=ims[1:], duration=dur, loop=loop, disposal=1, optimize=False, **({'transparency': clear} if clear is not None else {}))
    else:
        Image.fromarray(out[0]).save(dst, optimize=True)
    print(f'{src} -> {dst}: {len(cols)} -> {left} colours, {fixed} crumbs folded over {len(frames)} frame(s)')

if __name__ == '__main__':
    main(sys.argv[1:])
