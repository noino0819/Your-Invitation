#!/usr/bin/env python3
"""export — the 3D room of this folder as the files the invitation ships: <out>/model.gif (a 6 s loop) and <out>/model.png (its first frame).

    python3 art/pixel3d/export.py [out_dir = assets/room]

Serves the repository on a throwaway local port, opens the lab page in headless Chrome (art/tools/shot.mjs) and asks it for one frame
per step of time (lab.frame in index.html: the same code that draws the page). The backdrop is asked for in magenta and becomes
transparent, the frames are cut to the room's own outline, equal neighbours are folded into one longer frame, and the GIF gets one
palette for all frames: every pixel is the colour the page drew. Then art/tools/squeeze.py packs it and art/tools/lint.py reads it."""
import base64, io, json, os, socket, subprocess, sys, tempfile
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STEP, POSES = 0.75, [0] * 8  # seconds a frame · the pair in each (index.html POSES: 0 = standing, in their everyday clothes). 8 × 0.75 = the lamp's 6 s
KEY = (255, 0, 255)

def frames():
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        with tempfile.TemporaryDirectory() as tmp:
            js = f"[{','.join(f'lab.frame({i * STEP}, {p})' for i, p in enumerate(POSES))}]"
            subprocess.run(['node', os.path.join(ROOT, 'art/tools/shot.mjs'), f'http://127.0.0.1:{port}/art/pixel3d/?still&backdrop=ff00ff', os.path.join(tmp, 'page.png'),
                            '--wait', '3500', '--eval', js, '--json', os.path.join(tmp, 'f.json')], check=True, stdout=subprocess.DEVNULL)
            return [np.array(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')) for u in json.load(open(os.path.join(tmp, 'f.json')))]
    finally: srv.terminate()

def main(out):
    fr = frames()
    solid = [(f != KEY).any(-1) for f in fr]
    assert all((s == solid[0]).all() for s in solid), 'the outline moved between frames'
    ys, xs = np.where(solid[0]); box = (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1)
    fr = [f[box[0]:box[1], box[2]:box[3]] for f in fr]; solid = solid[0][box[0]:box[1], box[2]:box[3]]
    cols = sorted({tuple(c) for f in fr for c in f[solid]})
    assert len(cols) <= 255, f'{len(cols)} colours: a GIF holds 255 and one clear'
    pal = [KEY] + cols; at = {c: i for i, c in enumerate(pal)}
    idx = [np.where(solid, np.vectorize(lambda r, g, b: at[(r, g, b)], otypes=[np.uint8])(*np.moveaxis(f, -1, 0)), 0).astype(np.uint8) for f in fr]
    keep, dur = [idx[0]], [STEP]
    for i in idx[1:]:
        if (i == keep[-1]).all(): dur[-1] += STEP
        else: keep.append(i); dur.append(STEP)
    ims = []
    for i in keep: im = Image.fromarray(i, 'P'); im.putpalette([v for c in pal for v in c]); ims.append(im)
    os.makedirs(out, exist_ok=True); gif, png = os.path.join(out, 'model.gif'), os.path.join(out, 'model.png')
    ims[0].save(gif, save_all=True, append_images=ims[1:], duration=[round(d * 1000) for d in dur], loop=0, disposal=2, transparency=0, optimize=False)
    rgba = np.dstack([fr[0], np.where(solid, 255, 0).astype(np.uint8)]); Image.fromarray(rgba, 'RGBA').save(png, optimize=True)
    print(f'{gif}: {ims[0].size[0]}x{ims[0].size[1]}, {len(keep)} frames {[round(d * 1000) for d in dur]} ms, {len(cols)} colours, {os.path.getsize(gif)} bytes; {png}: {os.path.getsize(png)} bytes')
    subprocess.run([sys.executable, os.path.join(ROOT, 'art/tools/squeeze.py'), gif])  # frames as differences: a sixth of the bytes, the same playback
    subprocess.run([sys.executable, os.path.join(ROOT, 'art/tools/lint.py'), gif, png])

if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'assets/room'))
