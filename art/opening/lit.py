# 빛이 만든 색을 재서 팔레트에 넣는다: 스냅 전(prelut) 프레임을 찍어 정원과 관을 따로 줄인다 → lit.json
# 장면의 빛(ENV)이나 재질 색을 바꾸면 다시 돌린다: python3 lit.py  (서버가 PX_PORT 에 떠 있어야 한다)
import json, subprocess, sys, os
from PIL import Image
import numpy as np
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../.claude/skills/pixelcore/scripts/shot.mjs')
W, H, CX, CY, R = 240, 520, 120, 246, 124
yy, xx = np.mgrid[0:H, 0:W]; garden = np.hypot(xx + .5 - CX, yy + .5 - CY) < R + 1
def cut(px, n):
    im = Image.fromarray(px.reshape(1, -1, 3)).quantize(colors=n, method=Image.Quantize.MEDIANCUT, kmeans=4, dither=Image.Dither.NONE)
    p = im.getpalette()[:n * 3]; used = sorted(set(im.getdata()))
    return [(p[i * 3] << 16) | (p[i * 3 + 1] << 8) | p[i * 3 + 2] for i in used]
out = {}
for who in ('bride', 'groom'):
    g, p = [], []
    for q, t in (('', 0), ('', 3), ('&act=1', 1.2), ('&act=1', 3.1), ('&act=1', 5.6)):
        f = f'out/lit-{who}.png'
        subprocess.run(['node', S, f'index.html?who={who}{q}', '--out', f, '--view', 'prelut', '--scale', '1', '--t', str(t)], check=True, capture_output=True)
        a = np.asarray(Image.open(f).convert('RGB')); g.append(a[garden]); p.append(a[~garden])
    out[who] = cut(np.concatenate(g), 124) + cut(np.concatenate(p), 20)
    os.remove(f)
json.dump(out, open('lit.json', 'w'))
print({k: len(v) for k, v in out.items()})
