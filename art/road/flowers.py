# 꽃길: the flowers that open where the pair has walked, larger the further they go. python3 flowers.py -> ../../assets/road/flowers.png
# A sheet of 15x24 art px cells: 5 frames across (nothing, sprout, bud, half open, bloom), one flower per row, each standing on
# its cell's bottom row, its stem in the cell's middle column. Rows 0-3 small (a 5 px blossom, then three of 7), 4-7 middle (9 px),
# 8-11 large (13 px): the row behind the pair. Rows 12-15 middle and 16-19 large on a short stem: the row in front of their feet.
# Drawn by hand, px by px, not rendered by the engine: a blossom this small has three tones and its shadow is one dash. The
# tones follow the street's key (upper left): A lit, B the petal's own colour, C the side away from the key.
from PIL import Image
RAMPS = {  # A, B, C of a petal colour
    'white': (0xffffff, 0xf6f1e4, 0xbcc0d2), 'pink': (0xffd0cc, 0xf2949e, 0xc25c76), 'red': (0xf47860, 0xd8503a, 0xa2362e),
    'yellow': (0xffe98c, 0xf2c94e, 0xcc9634), 'blue': (0xc6d0ff, 0x94a2ee, 0x6670bc),
}
C = {'G': 0x74bf52, 'g': 0x59953e, 'd': 0x3c6e2c,             # leaf, stem, their dark side: the street trees' greens
     'Y': 0xfbe07a, 'y': 0xdaa53c,                             # a yellow eye, lit and shade
     'n': 0xa8823c, 'o': 0x7e6629, 'k': 0x57421f}             # a seed head: lit, its own colour, shade
SHADOW = 0x26261e                                               # couple-shadow.png's colour (export.py solves it from the street), at its two alphas
HEADS = {  # a blossom, top row first
    # 3 px: what a small flower is while half open
    'daisy3': ['.B.', 'BYC', '.C.'],
    # 5 px
    'daisy5': ['.A.B.', 'ABBBC', '.BYC.', 'BBCCC', '.C.C.'],
    'tulip5': ['A.B.C', 'ABBBC', 'ABBCC', 'BBBCC', '.BCC.'],
    'sun5': ['.ABB.', 'ABnoC', 'BBokC', '.CCC.'],
    'rose5': ['.ABB.', 'ABCBC', 'BCBCC', 'BBCCC', '.CCC.'],
    # 7 px
    'daisy7': ['.AA.BB.', 'AABBBBC', 'ABBYBCC', '.BYYyC.', 'BBByCCC', 'BBCCCCC', '.CC.CC.'],
    'sun7': ['.A.A.B.', 'AABBBBC', '.BnooB.', 'BBoooBC', '.BookC.', 'BBCCCCC', '.C.C.C.'],
    'tulip7': ['A..A..C', 'AB.A.CC', 'ABAAACC', 'ABAAACC', 'BBAABCC', 'BBAABCC', 'BBBABCC', '.BBBCC.', '..BCC..'],
    # 9 px
    'daisy9': ['....A....', '.AA.A.BB.', '.AAAABBB.', '..AYYYB..', 'AAAYYyBBC', '..BYyyC..', '.BBBCCCC.', '.BB.C.CC.', '....C....'],
    'sun9': ['..A.A.B..', '.AAABBBB.', 'AABnnoBBB', '.BnooooB.', 'BBnooookC', '.BoooookC', 'BBBookkCC', '.BBCCCCC.', '..C.C.C..'],
    'rose9': ['..AABBB..', '.AABBBBB.', 'AABBCCCBB', 'ABBCBBBCB', 'ABCBAABCC', 'BBCBBBCBC', 'BBBCCCBCC', '.BBBBCCC.', '..CCCCC..'],
    # 13 px (the tulip and the rose 11)
    'cosmos13': ['.....AAB.....', '....AAABB....', '.AA.AAABB.BB.', 'AAAAABBBBBBBC', 'AABBBBYYBBBBC', 'ABBBBYYyyBBCC', '.BBBBByyBBCC.',
                 '..BBBBBBBCC..', '.BBBBB.BBBCC.', '.BBBBC.BCCCC.', '.BBCC...CCCC.', '..CC.....CC..'],
    'daisy13': ['.....AAB.....', '.AA..AAB..BB.', '.AAA.AAB.BBB.', '..AAAABBBBB..', '...AAYYYBB...', 'AAAAYYYYyBBBC', 'AAABYYYyyBBCC',
                'BBBBYyyyyCCCC', '...BByyyCC...', '..BBBBCCCCC..', '.BBB.BCC.CCC.', '.BB..BCC..CC.', '.....CCC.....'],
    'tulip13': ['.A...A...C.', 'AB..AAA..CC', 'ABB.AAA.BCC', 'ABBAAAAABCC', 'ABBAAAAABCC', 'BBBAAAAABCC', 'BBBAAAABBCC', 'BBBBAAABBCC',
                'BBBBBABBCCC', '.BBBBBBCCC.', '..BBBBCCC..', '...BBCCC...'],
    'sun13': ['....A.A.B....', '..A.AAABB.B..', '...AAABBBBB..', '.AAABnnoBBBB.', '..ABnnoooBB..', 'AABnnoooooBBB', '.BBnoooookBC.',
              'BBBoooookkCCC', '..BBoookkCC..', '.BBBBokkCCCC.', '...BBCCCCC...', '..B.BCCCC.C..', '....C.C.C....'],
    'rose13': ['...AABBB...', '.AAABBBBBB.', '.AABBCCCCBB', 'AABBCBBBBCB', 'ABBCBAABBCC', 'ABBCBABCBCC', 'BBBCBBCCBCC', 'BBBBCCCBCCC',
               '.BBBBBBCCC.', '.BBCCCCCCC.', '...CCCCC...'],
}
# (blossom, its colour, height of the whole flower, the blossom it is while half open)
ROWS = [('daisy5', 'white', 10, 'daisy3'), ('tulip7', 'pink', 13, 'tulip5'), ('sun7', 'yellow', 12, 'sun5'), ('daisy7', 'blue', 12, 'daisy5'),
        ('daisy9', 'white', 17, 'daisy5'), ('tulip7', 'pink', 17, 'tulip5'), ('sun9', 'yellow', 16, 'sun7'), ('rose9', 'red', 15, 'rose5'),
        ('cosmos13', 'pink', 23, 'daisy7'), ('daisy13', 'white', 22, 'daisy9'), ('tulip13', 'red', 24, 'tulip7'), ('sun13', 'yellow', 21, 'sun9'),
        ('daisy9', 'blue', 12, 'daisy5'), ('sun9', 'yellow', 11, 'sun7'), ('rose9', 'pink', 12, 'rose5'), ('tulip7', 'red', 13, 'tulip5'),
        ('daisy13', 'blue', 16, 'daisy9'), ('rose13', 'red', 15, 'rose9'), ('cosmos13', 'white', 16, 'daisy7'), ('tulip13', 'yellow', 16, 'tulip7')]
W, H, FRAMES = 15, 24, 5
assert all(len(r) == len(rows[0]) and len(r) % 2 for rows in HEADS.values() for r in rows)   # every blossom a rectangle of odd width: it has a middle column
im = Image.new('RGBA', (W * FRAMES, H * len(ROWS)))
def put(row, frame, x, y, c, a=255):   # x from the stem's column, y up from the ground row
    if -(W // 2) <= x <= W // 2 and 0 <= y < H: im.putpixel((frame * W + W // 2 + x, row * H + H - 1 - y), (c >> 16, c >> 8 & 255, c & 255, a))
def leaf(row, frame, side, y, big):    # a blade off the stem at height y, to one side: 1 px, or a 4 px blade with a dark underside
    for dx, dy, ch in ([(1, 0, 'g'), (2, 0, 'd'), (2, 1, 'G'), (3, 1, 'G')] if big else [(1, 0, 'G')]): put(row, frame, side * dx, y + dy, C[ch])
def stem(row, frame, n, big):          # n px of stem with leaves on alternate sides
    for y in range(n): put(row, frame, 0, y, C['g'])
    for i, y in enumerate(range(1, n - (3 if big else 1), 5 if big else 3)): leaf(row, frame, -1 if i % 2 else 1, y, big)
def head(row, frame, rows, ramp, y0):  # the blossom's bottom row at height y0
    for j, r in enumerate(reversed(rows)):
        for i, ch in enumerate(r):
            if ch != '.': put(row, frame, i - len(r) // 2, y0 + j, ramp['ABC'.index(ch)] if ch in 'ABC' else C[ch])
def shadow(row, frame, n):             # a dash on the ground, thrown to the right: n px of core, a lighter px at its end
    for x in range(1, n + 1): put(row, frame, x, 0, SHADOW, 153)
    put(row, frame, n + 1, 0, SHADOW, 76)
for row, (name, colour, tall, half) in enumerate(ROWS):
    rows, ramp = HEADS[name], RAMPS[colour]; n = tall - len(rows); big = len(rows[0]) > 5; wide = len(rows[0]) > 9
    stem(row, 1, 4 if wide else 3 if big else 2, False); put(row, 1, -1, 1, C['G'])                # sprout: a short stem, a leaf either side
    b = max(2, n * 2 // 3)                                                                           # bud: a closed blossom on two thirds of the stem
    stem(row, 2, b, big)
    head(row, 2, ['.B.', 'BBC', 'BCC', 'gCg'] if big else ['B', 'C'], ramp, b)
    hn = max(b, tall - len(HEADS[half]) - (3 if wide else 2 if big else 1))                          # half open: the smaller blossom, almost at its height
    stem(row, 3, hn, big); head(row, 3, HEADS[half], ramp, hn); shadow(row, 3, 1 if big else 0)
    stem(row, 4, n, big); head(row, 4, rows, ramp, n); shadow(row, 4, 4 if wide else 2 if big else 0)   # bloom
im.save('../../assets/road/flowers.png')
print(im.size)
