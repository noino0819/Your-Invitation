# The palette must hold the colours the light makes. Shoot prelut (before the snap) and final at two moments, and add
# every tone that the snap moved far: python3 lit.py   (needs PX_PORT and the server; rewrites lit.json from nothing)
import json, os, subprocess
from collections import Counter
from PIL import Image
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '.claude', 'skills', 'pixelcore', 'scripts', 'shot.mjs')
FAR, SAME, MIN = 9.0, 6.0, 3   # a snap further than FAR (rgb distance) is a miss · tones within SAME are one · on MIN px or more
dist = lambda p, q: sum((a - b) ** 2 for a, b in zip(p, q)) ** .5
lit = []
for n in range(5):
    json.dump(lit, open('lit.json', 'w'))
    err = Counter()
    for t in (3, 11):
        subprocess.run(['node', S, 'index.html', '--out', 'shots/lit.png', '--view', 'final,prelut', '--scale', '1', '--t', str(t)], check=True, capture_output=True)
        a, f = Image.open('shots/lit_prelut.png').convert('RGB'), Image.open('shots/lit.png').convert('RGB')
        for p, q in zip(a.getdata(), f.getdata()):
            if dist(p, q) > FAR: err[p] += 1
    add = []
    for p, c in err.most_common():
        if c < MIN: break
        if all(dist(p, o) > SAME for o in add): add.append(p)
    print('pass', n, 'px snapped far', sum(err.values()), 'tones added', len(add))
    if not add: break
    lit += [(r << 16) | (g << 8) | b for r, g, b in add[:60]]
json.dump(lit, open('lit.json', 'w'))
print('lit.json:', len(lit), 'tones')
