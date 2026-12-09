# 넘겨받기 필름을 굽는다: ?act=2 를 25 fps 로 4.2 s 녹화(out/<who>-give.gif) → 반복 블록을 떼어(한 번 재생하고 마지막 프레임에 멈춤) assets/opening/<who>-give.gif
# 첫 프레임이 assets/opening/<who>-shot.png 와 바이트까지 같은지 확인한다. 실행: python3 give.py  (서버가 PX_PORT 에 떠 있어야 한다)
import os, subprocess
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(HERE, '../../.claude/skills/pixelcore/scripts/record.mjs'); A = os.path.join(HERE, '../../assets/opening')
LOOP = b'\x21\xff\x0bNETSCAPE2.0\x03\x01\x00\x00\x00'
for who in ('bride', 'groom'):
    out = os.path.join(HERE, f'out/{who}-give.gif')
    subprocess.run(['node', S, f'index.html?who={who}&act=2', '--out', out, '--seconds', '4.2', '--fps', '25'], check=True, capture_output=True, cwd=HERE)
    b = open(out, 'rb').read(); assert b.count(LOOP) == 1
    open(os.path.join(A, f'{who}-give.gif'), 'wb').write(b.replace(LOOP, b''))
    g = Image.open(os.path.join(A, f'{who}-give.gif')); same = g.convert('RGB').tobytes() == Image.open(os.path.join(A, f'{who}-shot.png')).convert('RGB').tobytes()
    print(who, g.size, g.n_frames, 'frames', g.n_frames * g.info['duration'], 'ms', 'frame 0 == shot.png:', same); assert same
