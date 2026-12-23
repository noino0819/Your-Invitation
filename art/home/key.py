# 키 색(왼쪽 위 px) → 투명. 두 사람의 정지 PNG 와 걷기 GIF 를 assets/road 로 내보낸다:  python3 key.py
from PIL import Image
OUT = '../../assets/road/'
st = Image.open('out/couple-stand-key.png').convert('RGB'); key = st.getpixel((0, 0))
def cut(im):
    im = im.convert('RGB'); a = Image.new('RGBA', im.size); a.putdata([(0, 0, 0, 0) if p == key else p + (255,) for p in im.getdata()]); return a
cut(st).save(OUT + 'couple-stand.png')
g = Image.open('out/couple-walk-key.gif'); frames = []
for i in range(g.n_frames): g.seek(i); frames.append(cut(g))
cols = sorted({p[:3] for f in frames for p in f.getdata() if p[3]})
assert len(cols) < 255, len(cols)
pal = Image.new('P', (1, 1)); flat = [0, 0, 0] + [c for col in cols for c in col]; pal.putpalette(flat + [0] * (768 - len(flat)))   # index 0 = transparent
idx = {c: i + 1 for i, c in enumerate(cols)}
ps = []
for f in frames:
    p = Image.new('P', f.size); p.putpalette(pal.getpalette()); p.putdata([idx[q[:3]] if q[3] else 0 for q in f.getdata()]); ps.append(p)
ps[0].save(OUT + 'couple-walk.gif', save_all=True, append_images=ps[1:], duration=40, loop=0, transparency=0, disposal=2, optimize=False)
Image.open('out/road.png').convert('RGB').save(OUT + 'road.png')
print('key', '%02x%02x%02x' % key, 'colours', len(cols), 'frames', len(ps))
