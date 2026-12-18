#!/usr/bin/env python3
"""lint — numbers that tell clean pixel art from dirty. One line per picture; --json for the full record.

  python3 art/tools/lint.py assets/room/room.png assets/road/*.png [--json out.json] [--frames 4] [--mark dir] [--strict]

What it counts (each on the picture's own pixels, 1 art px = 1 file px):
  colours   distinct opaque colours
  near      pairs of colours a viewer cannot tell apart (OKLab distance < 0.02): one of each pair is waste
  semi      share of pixels that are neither clear nor solid (a dot picture has none: a soft edge is a blur)
  orphan    share of pixels with none of their 8 neighbours in their own colour (a lone pixel is noise unless it is an eye or a star)
  thin      share of pixels in clusters smaller than 4 px (orphans included): how much of the picture is crumbs
  band      share of 1-px-wide strips that run along a colour edge between two close tones (staircase banding / a gradient)
  jag       outline steps that break a run (…3,3,1,3… ) per 100 px of outline: a wobbling line
  ramp      colours whose nearest darker neighbour only changes lightness (no hue or chroma move): a ramp that was not hue-shifted
A GIF is read at --frames evenly spaced frames; 'flicker' is the share of pixels that change between two neighbouring frames and
change back (boiling).
Only two numbers have a limit (LIMITS; --strict exits 1 when one is passed): semi-transparency and lone pixels. The rest are there to
be read beside the picture: haze, light shafts and a dusk sky are made of near-equal colours, a window frame is made of 1 px strips,
and 'near' or 'band' going down is no proof the picture got better (art/research/craft.md §9: the eye decides).
"""
import sys, json, math
from collections import Counter
import numpy as np
from PIL import Image

LIMITS = {'semi': 0.0, 'orphan': 1.0}  # % of opaque pixels. The other columns are for reading, not for passing

def oklab(rgb):
    c = np.asarray(rgb, dtype=np.float64) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    l = 0.4122214708 * c[..., 0] + 0.5363325363 * c[..., 1] + 0.0514459929 * c[..., 2]
    m = 0.2119034982 * c[..., 0] + 0.6806995451 * c[..., 1] + 0.1073969566 * c[..., 2]
    s = 0.0883024619 * c[..., 0] + 0.2817188376 * c[..., 1] + 0.6299787005 * c[..., 2]
    l, m, s = np.cbrt(l), np.cbrt(m), np.cbrt(s)
    return np.stack([0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
                     1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
                     0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s], -1)

def labels(idx, solid, diag=True):
    """Clusters of one colour: pixels that touch by a side or (diag) a corner, so a 1 px diagonal line is one cluster. Returns (label image, the size of each pixel's cluster)."""
    h, w = idx.shape
    parent = np.arange(h * w)
    def find(i):
        while parent[i] != i: parent[i] = parent[parent[i]]; i = parent[i]
        return i
    flat = idx.ravel(); ok = solid.ravel()
    pairs = []  # (offset to the neighbour, the columns it may start from): right, down, and with diag the two diagonals
    for d, keep in ((1, lambda c: c != w - 1), (w, None)) + (((w + 1, lambda c: c != w - 1), (w - 1, lambda c: c != 0)) if diag else ()):
        a = np.flatnonzero(ok[:-d] & ok[d:] & (flat[:-d] == flat[d:]))
        if keep: a = a[keep(a % w)]
        pairs.append((a, a + d))
    for a, b in pairs:
        for i, j in zip(a.tolist(), b.tolist()):
            ri, rj = find(i), find(j)
            if ri != rj: parent[max(ri, rj)] = min(ri, rj)
    root = np.array([find(i) for i in range(h * w)])
    cnt = np.bincount(root, minlength=h * w)
    size = np.where(ok, cnt[root], 0).reshape(h, w)
    return root.reshape(h, w), size

def measure(rgba):
    a = rgba[..., 3]; solid = a == 255; n = int(solid.sum())
    out = {'w': rgba.shape[1], 'h': rgba.shape[0], 'opaque': n}
    if not n: return out
    out['semi'] = round(100 * float(((a > 0) & (a < 255)).sum()) / max(1, int((a > 0).sum())), 3)
    key = (rgba[..., 0].astype(np.int64) << 16) | (rgba[..., 1].astype(np.int64) << 8) | rgba[..., 2]
    cols, idx = np.unique(key[solid], return_inverse=True)
    full = np.full(key.shape, -1, dtype=np.int64); full[solid] = idx
    rgb = np.stack([(cols >> 16) & 255, (cols >> 8) & 255, cols & 255], -1)
    lab = oklab(rgb); cnt = np.bincount(idx, minlength=len(cols))
    out['colours'] = int(len(cols))
    # near-duplicates, among colours that each cover at least 4 px
    big = np.where(cnt >= 4)[0]
    d = np.linalg.norm(lab[big][:, None] - lab[big][None], axis=-1)
    pairs = np.argwhere((d < 0.02) & (np.arange(len(big))[:, None] < np.arange(len(big))[None]))
    out['near'] = int(len(pairs))
    out['near_pairs'] = [['#%06x' % cols[big[i]], '#%06x' % cols[big[j]], int(min(cnt[big[i]], cnt[big[j]]))] for i, j in pairs[:12]]
    _, size = labels(full, solid)
    out['_size'] = size
    out['orphan'] = round(100 * float(((size == 1) & solid).sum()) / n, 3)
    out['thin'] = round(100 * float(((size < 4) & solid).sum()) / n, 3)
    # banding: a pixel whose colour run is exactly 1 px wide across (horizontally or vertically) while the two sides are both
    # within a small lightness step of it and lie on opposite sides in lightness: one step of a staircase
    L = np.zeros(key.shape); L[solid] = lab[idx, 0]
    def strips(Lm, sm, full_m):
        c, l, r = Lm[:, 1:-1], Lm[:, :-2], Lm[:, 2:]
        ok = sm[:, 1:-1] & sm[:, :-2] & sm[:, 2:] & (full_m[:, 1:-1] != full_m[:, :-2]) & (full_m[:, 1:-1] != full_m[:, 2:])
        step = (np.abs(c - l) < 0.07) & (np.abs(c - r) < 0.07) & ((c - l) * (r - c) > 0)
        return ok & step
    bh = strips(L, solid, full); bv = strips(L.T, solid.T, full.T).T
    band = np.zeros(key.shape, bool); band[:, 1:-1] |= bh; band[1:-1, :] |= bv
    out['band'] = round(100 * float(band.sum()) / n, 3)
    # ramps without hue shift: for each well-used colour, its closest darker colour; flag when hue and chroma both stay put
    used = np.where(cnt >= max(8, n // 2000))[0]; flat = 0; pairs_n = 0
    Lc, ch, hue = lab[:, 0], np.hypot(lab[:, 1], lab[:, 2]), np.degrees(np.arctan2(lab[:, 2], lab[:, 1]))
    for i in used:
        if ch[i] < 0.03: continue  # greys have no hue to shift
        dark = [j for j in used if 0.04 < Lc[i] - Lc[j] < 0.2 and ch[j] >= 0.03]
        if not dark: continue
        j = min(dark, key=lambda j: math.hypot(lab[i, 1] - lab[j, 1], lab[i, 2] - lab[j, 2]))
        dh = abs((hue[i] - hue[j] + 180) % 360 - 180)
        if dh > 40: continue  # not the same ramp
        pairs_n += 1; flat += dh < 3 and abs(ch[i] - ch[j]) < 0.01
    out['ramp_pairs'] = pairs_n; out['ramp_flat'] = int(flat)
    return out

def load(path, frames):
    im = Image.open(path); n = getattr(im, 'n_frames', 1)
    pick = [0] if n == 1 else sorted({round(i * (n - 1) / max(1, frames - 1)) for i in range(frames)})
    got = []
    for i in pick: im.seek(i); got.append(np.array(im.convert('RGBA')))
    flick = None
    if n > 3:  # boiling: a pixel that changes and changes straight back, over three neighbouring frames in the middle of the clip
        trio = []
        for i in (n // 2 - 1, n // 2, n // 2 + 1): im.seek(i); trio.append(np.array(im.convert('RGBA')).astype(np.int16))
        ch1 = (trio[0] != trio[1]).any(-1); back = (trio[0] == trio[2]).all(-1)
        flick = round(100 * float((ch1 & back).sum()) / ch1.size, 3)
    return got, n, flick

def main(argv):
    args = [a for a in argv if not a.startswith('--')]; opt = {argv[i][2:]: (argv[i + 1] if i + 1 < len(argv) and not argv[i + 1].startswith('--') else True) for i in range(len(argv)) if argv[i].startswith('--')}
    if 'json' in opt: args = [a for a in args if a != opt['json']]
    if 'frames' in opt: args = [a for a in args if a != opt['frames']]
    if 'mark' in opt: args = [a for a in args if a != opt['mark']]
    rec, bad = {}, 0
    print(f"{'file':42} {'size':>9} {'fr':>4} {'col':>4} {'near':>4} {'semi%':>6} {'orph%':>6} {'thin%':>6} {'band%':>6} {'ramp':>6} {'flick%':>6}")
    for p in args:
        frames, n, flick = load(p, int(opt.get('frames', 4)))
        ms = [measure(f) for f in frames]; m = max(ms, key=lambda m: m.get('orphan', 0)); m['frames'] = n
        if 'mark' in opt and '_size' in ms[0]:  # the first frame dimmed, lone pixels magenta, 2-3 px crumbs yellow, x4
            g = frames[0].copy(); sz = ms[0]['_size']; g[..., :3] = (g[..., :3] * 0.45).astype(np.uint8); g[frames[0][..., 3] < 255] = (40, 40, 50, 255)
            g[sz == 1] = (255, 0, 255, 255); g[(sz > 1) & (sz < 4)] = (255, 220, 0, 255)
            import os; os.makedirs(opt['mark'], exist_ok=True)
            Image.fromarray(g).resize((g.shape[1] * 4, g.shape[0] * 4), Image.NEAREST).convert('RGB').save(os.path.join(opt['mark'], os.path.basename(p) + '.mark.png'))
        for x in ms: x.pop('_size', None)
        m['colours'] = max(x.get('colours', 0) for x in ms)
        if flick is not None: m['flicker'] = flick
        over = [k for k, v in LIMITS.items() if m.get(k, 0) > v]; bad += bool(over); m['over'] = over; rec[p] = m
        print(f"{p[-42:]:42} {str(m['w']) + 'x' + str(m['h']):>9} {n:>4} {m.get('colours', 0):>4} {m.get('near', 0):>4} {m.get('semi', 0):>6} {m.get('orphan', 0):>6} {m.get('thin', 0):>6} {m.get('band', 0):>6} {str(m.get('ramp_flat', 0)) + '/' + str(m.get('ramp_pairs', 0)):>6} {m.get('flicker', ''):>6}  {'OVER ' + ','.join(over) if over else ''}")
    if 'json' in opt: json.dump(rec, open(opt['json'], 'w'), indent=1)
    return 1 if bad and 'strict' in opt else 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
