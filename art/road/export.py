# Export for the page (assets/road): python3 export.py   after
#   record.mjs index.html --out out/road --seconds 16 --fps 25                (400 frames, 1x)
#   record.mjs "couple.html?couple=walk" --out out/walk --seconds 0.8 --fps 25   (20 frames)
#   shot.mjs couple.html --out out/stand.png --scale 1 --t 0 ; shot.mjs "couple.html?couple=shadow" --out out/shadow.png --scale 1 --t 0
#   for each stop (station mall lift hall), wed and gaze: shot.mjs "couple.html?couple=<stop>" --out out/pose-<stop>.png --scale 1 --t 0
# The key colour is read from the top-left px (the lit frame is snapped to the palette). GIFs are lossless: the exact
# colours of the frames, no dither; the background stores only the px that change (checked by decoding it again).
import glob, os
from PIL import Image
OUT = '../../assets/road/'
os.makedirs(OUT, exist_ok=True)
rgb = lambda p: Image.open(p).convert('RGB')

def gif(frames, path, key=None):
    """frames: RGB images. key: that colour is transparent in every frame (a sprite); else only changed px are stored."""
    cols = sorted({p for f in frames for p in f.getdata()} - {key})
    assert len(cols) <= 255, len(cols)
    flat = [0, 0, 0] + [c for col in cols for c in col]
    idx = {c: i + 1 for i, c in enumerate(cols)}                       # index 0 = transparent
    out, prev = [], None
    for f in frames:
        data = list(f.getdata())
        if key is not None: ix = [0 if p == key else idx[p] for p in data]
        elif prev is None: ix = [idx[p] for p in data]
        else: ix = [0 if p == q else idx[p] for p, q in zip(data, prev)]
        prev = data
        im = Image.new('P', f.size); im.putpalette(flat + [0] * (768 - len(flat))); im.putdata(ix); out.append(im)
    out[0].save(path, save_all=True, append_images=out[1:], duration=40, loop=0, transparency=0, disposal=2 if key is not None else 1, optimize=False)
    # decode it again: every frame must come back px for px
    g = Image.open(path); assert g.n_frames == len(frames), (g.n_frames, len(frames))
    for i, f in enumerate(frames):
        g.seek(i); back = g.convert('RGBA')
        want = [(0, 0, 0, 0) if p == key else p + (255,) for p in f.getdata()]
        got = [(0, 0, 0, 0) if q[3] == 0 else q for q in back.getdata()]
        assert got == want, f'{path}: frame {i} differs after decoding'
    return len(cols)

# the couple: stand, walk
stand = rgb('out/stand.png'); key = stand.getpixel((0, 0))
def alpha(im):
    a = Image.new('RGBA', im.size); a.putdata([(0, 0, 0, 0) if p == key else p + (255,) for p in im.getdata()]); return a
alpha(stand).save(OUT + 'couple-stand.png')
feet = lambda im: max(y for y in range(im.size[1]) for x in range(im.size[0]) if im.getpixel((x, y)) != key)
for stop in ('station', 'mall', 'lift', 'hall', 'wed', 'gaze'):   # the pose held at each stop, and the pair in wedding clothes (wed, then gaze = turned to each other): the same frame and floor row as the standing pair
    im = rgb(f'out/pose-{stop}.png'); assert im.size == stand.size and im.getpixel((0, 0)) == key and feet(im) == feet(stand), stop
    alpha(im).save(OUT + f'couple-{stop}.png')
walk = [rgb(p) for p in sorted(glob.glob('out/walk/f_*.png'))]
assert all(f.size == stand.size and f.getpixel((0, 0)) == key for f in walk)
n = gif(walk, OUT + 'couple-walk.gif', key)
print('couple', stand.size, 'key %02x%02x%02x' % key, 'walk frames', len(walk), 'colours', n, 'feet row stand', feet(stand), 'walk', sorted({feet(f) for f in walk}))

# the background: first frame, loop
road = [rgb(p) for p in sorted(glob.glob('out/road/f_*.png'))]
road[0].save(OUT + 'road.png')
print('road', road[0].size, 'frames', len(road), 'colours', gif(road, OUT + 'road.gif'))

# the shadow: the markers become the street's own cast shadow. C and the alphas are solved from the frame: the colour
# that, laid over sunlit paving at CORE_A, gives the paving in a building's shadow; the rim is the same colour at half.
from collections import Counter
mode = lambda box: Counter(road[0].crop(box).getdata()).most_common(1)[0][0]
GROUND = { 'lit': mode((0, 104, 184, 111)), 'shade': mode((76, 98, 108, 101)) }   # the walking rows in the sun · the paving under the mall's shadow
CORE_A = 0.6
C = tuple(max(0, min(255, round((s - (1 - CORE_A) * l) / CORE_A))) for l, s in zip(GROUND['lit'], GROUND['shade']))
sh = rgb('out/shadow.png'); skey = sh.getpixel((0, 0)); assert skey == key
px = [p for p in sh.getdata()]; marks = sorted(set(px) - {key}); assert len(marks) == 2, marks
W, H = sh.size; xs = [i % W for i, p in enumerate(px) if p != key]; ys = [i // W for i, p in enumerate(px) if p != key]
box = (min(xs), min(ys), max(xs) + 1, max(ys) + 1)
core = (0, 0, 255)                                                        # couple.js CORE; the other marker is the rim
assert core in marks
a = Image.new('RGBA', sh.size); a.putdata([(0, 0, 0, 0) if p == key else C + (round(255 * (CORE_A if p == core else CORE_A / 2)),) for p in px])
a.crop(box).save(OUT + 'couple-shadow.png')
print('ground lit %02x%02x%02x' % GROUND['lit'], 'shade %02x%02x%02x' % GROUND['shade'])
print('shadow', a.crop(box).size, 'at', box[:2], 'of the sprite frame; colour %02x%02x%02x' % C, 'alpha', CORE_A, CORE_A / 2)
for n in ('road.gif', 'road.png', 'couple-stand.png', 'couple-walk.gif', 'couple-shadow.png'): print(n, round(os.path.getsize(OUT + n) / 1024, 1), 'KB')
