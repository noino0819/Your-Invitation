# 공유 미리보기(og.png)와 파비콘을 다시 만든다:  python3 art/share/make.py  (Pillow 필요)
# 이름·날짜가 바뀌면 아래 글자만 고치고 다시 돌린다. 그림은 assets/room/room.png 를 정수배로만 키운다.
import os, tempfile, urllib.request
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
BG, PAPER, INK, ACCENT, DIM = '#2e2b25', '#f9f4ed', '#201e1d', '#f6a06b', '#a19786'  # styles.css 의 neutral-900/100, text, accent-400, neutral-500

# ponytail: 폰트는 저장소에 두지 않고 처음 한 번 CDN 에서 받아 임시 폴더에 둔다 (styles.css 가 쓰는 것과 같은 Galmuri11)
FONT = os.path.join(tempfile.gettempdir(), 'Galmuri11.ttf')
if not os.path.exists(FONT):
    urllib.request.urlretrieve('https://cdn.jsdelivr.net/npm/galmuri/dist/Galmuri11.ttf', FONT)
font = ImageFont.truetype(FONT, 12)  # 12 px 가 이 폰트의 제 크기: 여기서 그리고 정수배로만 키운다


def text(im, s, cx, y, k, color):
    """s 를 가로 가운데 cx, 위 y 에 12·k px 크기로 쓴다."""
    w = font.getbbox(s)[2]
    m = Image.new('1', (w, 14))
    ImageDraw.Draw(m).text((0, 0), s, 1, font)
    m = m.resize((w * k, 14 * k), Image.NEAREST)
    im.paste(color, (cx - w * k // 2, y), m)


def og():
    im = Image.new('RGB', (1200, 630), BG)
    d = ImageDraw.Draw(im)
    k, room = 3, Image.open(os.path.join(ROOT, 'assets/room/room.png')).convert('RGB')
    x, y, side = (1200 - 184 * k) // 2, (630 - 184 * k) // 2, 184 * k
    d.rectangle([x - 3, y - 3, x + side + 14, y + side + 14], INK)  # 인화지의 그림자
    d.rectangle([x - 9, y - 9, x + side + 8, y + side + 8], PAPER)  # 인화지
    im.paste(room.resize((side, side), Image.NEAREST), (x, y))
    # 두 사람에게 맞춘 초점 표시: app.js ROLL 의 'couple' 상자
    bx, by, bw, bh = 67, 87, 67, 91
    for cx, cy, sx, sy in [(bx, by, 1, 1), (bx + bw, by, -1, 1), (bx, by + bh, 1, -1), (bx + bw, by + bh, -1, -1)]:
        for dx, dy, col in [(1, 1, INK), (0, 0, PAPER)]:  # 어두운 그림자 위에 밝은 꺾쇠
            px, py = x + cx * k + dx * k, y + cy * k + dy * k
            d.rectangle(sorted_box(px, py, px + sx * 6 * k, py + sy * k), col)
            d.rectangle(sorted_box(px, py, px + sx * k, py + sy * 6 * k), col)
    # 양옆: 그림 속 자리 그대로 왼쪽이 신부, 오른쪽이 신랑. 가운데 630 px 정사각형으로 잘려도 글자가 걸리지 않게 띠 안쪽에 둔다
    for cx, role, name, line in [(154, '신부', '이찬주', '2027. 05. 29'), (1046, '신랑', '김승민', 'SAT 2:30 PM')]:
        text(im, role, cx, 186, 3, ACCENT)
        text(im, name, cx, 240, 6, PAPER)
        d.rectangle([cx - 15, 348, cx + 14, 350], DIM)
        text(im, line, cx, 374, 3, DIM)
    im.save(os.path.join(ROOT, 'og.png'), optimize=True)


def sorted_box(x0, y0, x1, y1):
    """한쪽 끝이 음수 방향이어도 되는 사각형: (x0,y0) 에서 (x1,y1) 직전까지."""
    (x0, x1), (y0, y1) = sorted((x0, x1)), sorted((y0, y1))
    return [x0, y0, x1 - 1, y1 - 1]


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


og()
icon(2).save(os.path.join(ROOT, 'favicon.png'), optimize=True)  # 탭 16 CSS px 의 2배
icon(9, 180, '#ccdbb2').save(os.path.join(ROOT, 'apple-touch-icon.png'), optimize=True)
