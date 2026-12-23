# The page's layout, for looking: the standing couple and its shadow over road.png at each stop (and one walk frame).
#   python3 compose.py  ->  shots/stops.png (4x), shots/stops1.png (1x)
from PIL import Image
A = '../../assets/road/'
STOPS, FEET_ROW, SPRITE_FEET, SHADOW_AT = [24, 90, 144, 160], 107, 66, (14, 61)   # stop x (middle of the pair) · the ground row · the feet row in the sprite · the shadow's place in the sprite frame
road, stand, shadow, walk = Image.open(A + 'road.png').convert('RGBA'), Image.open(A + 'couple-stand.png'), Image.open(A + 'couple-shadow.png'), Image.open(A + 'couple-walk.gif')
tiles = []
for i, x in enumerate(STOPS + [57]):
    im = road.copy(); left, top = x - stand.size[0] // 2, FEET_ROW - SPRITE_FEET
    if i == len(STOPS): walk.seek(5); fig = walk.convert('RGBA')
    else: fig = stand
    im.alpha_composite(shadow, (left + SHADOW_AT[0], top + SHADOW_AT[1])); im.alpha_composite(fig, (left, top)); tiles.append(im)
W, H = road.size
one = Image.new('RGBA', (W * len(tiles), H)); [one.paste(t, (W * i, 0)) for i, t in enumerate(tiles)]; one.save('shots/stops1.png')
big = Image.new('RGBA', (W * 4 * 2, H * 4 * 3)); [big.paste(t.resize((W * 4, H * 4), Image.NEAREST), (W * 4 * (i % 2), H * 4 * (i // 2))) for i, t in enumerate(tiles)]; big.save('shots/stops.png')
