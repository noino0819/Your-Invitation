# 파비콘과 홈 화면 아이콘을 다시 만든다:  python3 art/share/make.py  (Pillow 필요)
# 공유 미리보기(og.png)는 이름과 날짜가 들어가므로 스튜디오가 설정대로 만든다 (studio/studio.js 의 ogImage).
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')

# 파비콘: 렌즈에 하트가 비친 카메라, 16×16
ICON = {'k': '#2e2b25', 'c': '#f9f4ed', 's': '#dcd3c4', 'a': '#d67f48', 'r': '#f0564a'}
ROWS = [
    '................',
    '.....kkkkkk.....',
    '....kaaaaaak.kk.',
    '.kkkkkkkkkkkkkk.',
    'kcccccccccccccck',
    'kccccckkkkccccck',
    'kcccckrkkrkcccck',
    'kccckrrrrrrkccck',
    'kccckrrrrrrkccck',
    'kccckkrrrrkkccck',
    'kccckkkrrkkkccck',
    'kcccckkkkkkcccck',
    'kccccckkkkccccck',
    'kssssssssssssssk',
    '.kkkkkkkkkkkkkk.',
    '................',
]


def icon(k, size=None, bg=None):
    im = Image.new('RGBA', (16, 16))
    for y, row in enumerate(ROWS):
        for x, ch in enumerate(row):
            if ch != '.':
                im.putpixel((x, y), tuple(bytes.fromhex(ICON[ch][1:])) + (255,))
    im = im.resize((16 * k, 16 * k), Image.NEAREST)
    if size:  # 홈 화면 아이콘: 연한 풀색(accent-2-300) 바탕 위 가운데
        out = Image.new('RGBA', (size, size), bg)
        out.alpha_composite(im, ((size - 16 * k) // 2, (size - 16 * k) // 2))
        im = out.convert('RGB')
    return im


icon(2).save(os.path.join(ROOT, 'favicon.png'), optimize=True)  # 탭 16 CSS px 의 2배
icon(9, 180, '#ccdbb2').save(os.path.join(ROOT, 'apple-touch-icon.png'), optimize=True)
