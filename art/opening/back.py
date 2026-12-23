# 돌려주기 필름을 굽는다: 넘겨받기 필름(assets/opening/<who>-give.gif, give.py)을 끝에서부터 거꾸로, 인물이 카메라를 가슴에 다시 든
# 프레임(END)까지 → assets/opening/<who>-back.gif (한 번 재생하고 마지막 프레임에 멈춘다). 새로 그린 것은 없다: 손이 카메라를 들고
# 올라와 건네고 빈손으로 내려간다. 무손실: 프레임의 색 그대로, 바뀐 px 만 저장하고 다시 풀어 px 까지 맞는지 확인한다. 실행: python3 back.py
import os
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/opening')
END = 22   # give.js: f < 24 = the camera at the chest, standing. app.js HAND_AT = the frame the camera changes hands (give.js GRAB = 64)
for who in ('bride', 'groom'):
    g = Image.open(os.path.join(A, f'{who}-give.gif')); frames = []
    for i in range(g.n_frames - 1, END - 1, -1): g.seek(i); frames.append(g.convert('RGB'))
    cols = sorted({p for f in frames for p in f.getdata()}); assert len(cols) <= 255, len(cols)
    idx = {c: i + 1 for i, c in enumerate(cols)}; flat = [0, 0, 0] + [v for c in cols for v in c]   # index 0 = a px that did not change
    out, prev = [], None
    for f in frames:
        data = list(f.getdata()); im = Image.new('P', f.size); im.putpalette(flat + [0] * (768 - len(flat)))
        im.putdata([idx[p] for p in data] if prev is None else [0 if p == q else idx[p] for p, q in zip(data, prev)]); out.append(im); prev = data
    path = os.path.join(A, f'{who}-back.gif')
    out[0].save(path, save_all=True, append_images=out[1:], duration=g.info['duration'], transparency=0, disposal=1, optimize=False)   # no loop: plays once
    b = Image.open(path); assert b.n_frames == len(frames) and b'NETSCAPE2.0' not in open(path, 'rb').read()
    for i, f in enumerate(frames): b.seek(i); assert b.convert('RGB').tobytes() == f.tobytes(), (who, i)
    print(who, b.size, b.n_frames, 'frames', b.n_frames * g.info['duration'], 'ms', 'the camera changes hands at', (g.n_frames - 1 - 64) * g.info['duration'], 'ms', round(os.path.getsize(path) / 1024), 'KB')
