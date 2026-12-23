// 굽기: 설정대로 장면을 돌려 청첩장이 쓰는 그림(assets/)을 다시 만든다. 장면은 숨은 iframe(studio/scene.html)에서 돌고,
// 프레임마다 장면 시간을 정해 그 화면을 그대로 읽어 온다 (같은 시간 = 같은 그림). 색은 엔진이 낸 그대로: GIF 도 PNG 도 무손실.
import { encodeGif } from './gif.js';

const SHOTS = ['calendar', 'camera', 'letter', 'plate', 'mailbox', 'envelope'], POSES = ['station', 'mall', 'lift', 'hall', 'wed', 'gaze'];
const FPS = 25, BACK_END = 22;   // BACK_END: the give clip's frame where the camera is back at the chest (art/opening/back.py): the return clip runs backwards to it
/** every picture with the two in it. scene = the module under art/ · q = its parameters · sec = the clip's length ·
 * gif / png (frame 0) / stills ({ frame: file }) = what it makes · once = the clip does not loop · back = the same clip backwards · key = sprites on a key colour */
export const JOBS = [
  ...['bride', 'groom'].flatMap(w => [
    { name: `정원 · ${w} 필름`, scene: 'opening/main', q: `who=${w}&act=1`, sec: 8, gif: `assets/opening/${w}-film.gif`, stills: { 140: `assets/opening/${w}-shot.png` } },
    { name: `정원 · ${w} 카메라 건네기`, scene: 'opening/main', q: `who=${w}&act=2`, sec: 4.2, gif: `assets/opening/${w}-give.gif`, once: true, back: `assets/opening/${w}-back.gif` },
  ]),
  { name: '방', scene: 'room/main', q: '', sec: 6, gif: 'assets/room/room.gif', png: 'assets/room/room.png' },
  ...SHOTS.map(s => ({ name: `방 · ${s}`, scene: 'room/main', q: `shot=${s}`, sec: 6, gif: `assets/room/room-${s}.gif`, png: `assets/room/room-${s}.png` })),
  { name: '길 · 서 있는 두 사람', scene: 'road/couple', q: '', sec: 0, png: 'assets/road/couple-stand.png', key: true },
  ...POSES.map(p => ({ name: `길 · ${p}`, scene: 'road/couple', q: `couple=${p}`, sec: 0, png: `assets/road/couple-${p}.png`, key: true })),
  { name: '길 · 걷기', scene: 'road/couple', q: 'couple=walk', sec: 0.8, gif: 'assets/road/couple-walk.gif', key: true },
];

/** a hidden page running one scene with this config; resolves to its window once the first frame is up */
function openScene(job, cfg) {
  return new Promise((ok, no) => {
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:-9999px;top:0;width:640px;height:560px;border:0';
    f.src = `scene.html?scene=${job.scene}&${job.q}#${encodeURIComponent(JSON.stringify(cfg))}`;
    document.body.append(f);
    const t0 = Date.now(), tick = setInterval(() => {
      const w = f.contentWindow;
      if (w && w.ready) { clearInterval(tick); ok(f); }
      else if ((w && w.failed) || Date.now() - t0 > 60000) { clearInterval(tick); f.remove(); no(new Error(`${job.name}: ${(w && w.failed) || '장면이 뜨지 않았어요'}`)); }
    }, 50);
  });
}
const png = async (frame, w, h, key) => {
  const d = new Uint32Array(frame);
  if (key !== null) for (let i = 0; i < d.length; i++) if (d[i] === key) d[i] = 0;
  const cv = new OffscreenCanvas(w, h);
  cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), w, h), 0, 0);
  return cv.convertToBlob({ type: 'image/png' });
};

/** @param {any} cfg the config the scenes read @param {(done: number, all: number, name: string) => void} [progress] @param {(job: any) => boolean} [only]
 * @returns {Promise<Map<string, Blob>>} file path → its bytes */
export async function bake(cfg, progress = () => {}, only = () => true) {
  const jobs = JOBS.filter(only), files = new Map(), all = jobs.reduce((n, j) => n + Math.max(1, Math.round(j.sec * FPS)), 0);
  let done = 0;
  for (const job of jobs) {
    const f = await openScene(job, cfg), win = f.contentWindow, n = Math.max(1, Math.round(job.sec * FPS)), frames = [];
    let w = 0, h = 0;
    try {
      for (let i = 0; i < n; i++) {
        const c = await win.grab(i / FPS);
        w = c.width; h = c.height; frames.push(new Uint32Array(c.data.buffer));
        progress(++done, all, job.name);
        if (i % 10 === 9) await new Promise(r => setTimeout(r));   // let the page paint its progress
      }
    } finally { f.remove(); }
    const key = job.key ? frames[0][0] : null;                    // a sprite's key colour is its top-left px
    const gif = (fr, o) => new Blob([encodeGif(fr, w, h, { key, ...o })], { type: 'image/gif' });
    if (job.gif) files.set(job.gif, gif(frames, { loop: !job.once }));
    if (job.back) files.set(job.back, gif(frames.slice(BACK_END).reverse(), { loop: false }));
    if (job.png) files.set(job.png, await png(frames[0], w, h, key));
    for (const [i, path] of Object.entries(job.stills || {})) files.set(path, await png(frames[i], w, h, key));
  }
  return files;
}

/** write files into the repo through the studio's server (studio/serve.mjs) @param {Map<string, Blob | string>} files */
export async function save(files) {
  for (const [path, body] of files) {
    const r = await fetch('/__save/' + path, { method: 'PUT', body });
    if (!r.ok) throw new Error(`${path}: 저장하지 못했어요 (${r.status} ${await r.text()})`);
  }
}
