# 꽃길: the flowers that open where the pair has walked, larger the further they go. python3 flowers.py -> ../../assets/road/flowers.png
# A sheet of 9x14 art px cells: 4 frames across (nothing, sprout, bud, bloom), one flower per row, each standing on its cell's
# bottom row. Rows 0-3 small, 4-7 middle, 8-11 large (the row behind the pair), 12-15 middle on a short stem (the kerb in front
# of their feet). Drawn by hand, px by px, not rendered by the engine: at this size the only light is one shade step on the side
# away from the street's key (upper left).
from PIL import Image
C = {'g': 0x59953e, 'G': 0x74bf52,                                   # stem, leaf: the street trees' greens
     'W': 0xfaf6ea, 'w': 0xd0c6ae, 'P': 0xf0a8a0, 'p': 0xc8706c,     # cream and pink petals, lit and shade
     'Y': 0xf2cc5e, 'y': 0xd8b252, 'R': 0xd8503a, 'r': 0xac3d2c,     # yellow (the tactile strip's), red (the awning's)
     'o': 0x7e6629}                                                 # a dark centre
HEADS = {  # a blossom, top row first; lower-case = its shade side
    'daisyS': ['.W.', 'WYw', '.w.'], 'tulipS': ['P.P', 'PPp', 'Ppp'], 'sunS': ['.Y.', 'YoY', '.y.'],
    'daisyM': ['.W.W.', 'WWWWw', '.WYw.', 'WWwww', '.w.w.'], 'tulipM': ['P.P.P', 'PPPPp', 'PPPpp', 'PPppp', '.ppp.'],
    'sunM': ['.YYY.', 'YYooy', 'YYooy', '.yyy.'], 'roseM': ['.RRR.', 'RRrRr', 'RrRrr', 'RRrrr', '.rrr.'],
    'cloverL': ['.WW.WW.', 'WWWWWWw', 'WWWYWww', '.WYYYw.', 'WWWYwww', 'WWwwwww', '.ww.ww.'],
    'tulipL': ['R..R..R', 'RR.R.Rr', 'RRRRRrr', 'RRRRrrr', 'RRRrrrr', '.RRrrr.', '..rrr..'],
    'sunL': ['.Y.Y.Y.', 'YYYYYYy', '.YoooY.', 'YYoooYy', '.YoooY.', 'YYyyyyy', '.y.y.y.'],
}
recolour = lambda rows, a, b: [r.replace('W', a).replace('w', b) for r in rows]
HEADS['tulipSr'] = [r.replace('P', 'R').replace('p', 'r') for r in HEADS['tulipS']]
HEADS['cloverLp'] = recolour(HEADS['cloverL'], 'P', 'p')
ROWS = [('daisyS', 7), ('tulipS', 7), ('sunS', 6), ('tulipSr', 6),            # (blossom, height of the whole flower)
        ('daisyM', 10), ('tulipM', 10), ('sunM', 9), ('roseM', 9),
        ('cloverL', 13), ('cloverLp', 12), ('tulipL', 13), ('sunL', 12),
        ('daisyM', 8), ('sunM', 7), ('roseM', 8), ('tulipM', 8)]
W, H = 9, 14
im = Image.new('RGBA', (W * 4, H * len(ROWS)))
def put(row, frame, x, y, ch):   # x from the stem's column, y up from the ground row
    if ch != '.': c = C[ch]; im.putpixel((frame * W + W // 2 + x, row * H + H - 1 - y), (c >> 16, c >> 8 & 255, c & 255, 255))
def stem(row, frame, n):          # n px of stem, a leaf on alternate sides every third px
    for y in range(n):
        put(row, frame, 0, y, 'g')
        if y % 3 == 1 and y < n - 1: put(row, frame, 1 if y % 2 else -1, y, 'G')
def head(row, frame, rows, y0):   # the blossom's bottom row at height y0
    for j, r in enumerate(reversed(rows)):
        for i, ch in enumerate(r): put(row, frame, i - len(r) // 2, y0 + j, ch)
for row, (name, tall) in enumerate(ROWS):
    rows = HEADS[name]; n = tall - len(rows); petal = next(ch for r in rows for ch in r if ch != '.')
    stem(row, 1, 2); put(row, 1, -1, 1, 'G')                                  # sprout
    half = max(2, n * 2 // 3); stem(row, 2, half); put(row, 2, 0, half, petal.lower() if petal.lower() in C else petal); put(row, 2, 0, half + 1, petal)   # bud
    stem(row, 3, n); head(row, 3, rows, n)                                    # bloom
im.save('../../assets/road/flowers.png')
print(im.size)
