// @ts-check
// 예식장 가는 길 — the street strip behind Quest 2 (184×120, a 16 s loop). The masses, materials and light come from
// plan.json (brief.mjs → refkit plan): every shape is painted through the surface primitives and lit by the plan's key.
// This page adds what a plan cannot say: the clouds' drift, the flag, the lift car, and the trees' own depth band
// so the wind can warp the crowns alone.
import plan from './plan.json' with { type: 'json' };
import LIT from './lit.json' with { type: 'json' };
import { createApp, setFrame, withUrlEnv, STEP, bakeScene, blockoutScene, buildPalette, registerPalette, mixRamps, makeStyle, cycle,
  createWind, createLife, createField, createWarp, createPainted, createSprite, createWaveCloth, waveClothAt, waveClothDraw, shapeOf, formOf, materialOf, paintSurface, bakeReflection } from './engine/pixelcore.js';

const T = 16;  // THE LOOP, seconds: 400 frames at 25 fps
const [W, H] = plan.size, S = setFrame(W, H);
const SHAPES = /** @type {any[]} */ (plan.shapes);
const TREE_DZ = 0.06, TREES = new Set(SHAPES.filter((s) => s.group === 'tree' || s.group === 'park' || /^trunk/.test(s.id)).map((s) => s.shape));
let tree = false;
// the trees sit TREE_DZ nearer than the fronts behind them: a warp lifts that depth band and nothing else
const B = blockoutScene(plan, { view: [W, H], paint: { formOf, materialOf,
  shapeOf: (/** @type {any} */ d, /** @type {any[]} */ ...a) => { tree = TREES.has(d); return shapeOf(d, ...a); },
  paintSurface: (/** @type {any} */ pb, /** @type {any} */ sh, /** @type {any} */ fo, /** @type {any} */ ma, /** @type {any} */ o) => paintSurface(pb, sh, fo, ma, tree ? { ...o, z: o.z - TREE_DZ } : o) } });
// the tower's glass mirrors what stands to its left: the sky's bands, then the skyline and the park, squeezed 2 : 1
const mix = (/** @type {number} */ a, /** @type {number} */ c, /** @type {number} */ k) => [16, 8, 0].reduce((v, s) => v | (Math.round(((a >> s) & 255) * (1 - k) + ((c >> s) & 255) * k) << s), 0);
B.stages.push({ name: 'reflect', paint(/** @type {any} */ ctx) {
  // only the panes mirror: the joints keep their tone, so the grid stays, and the lift core stays plain
  const pb = ctx.layers[B.layerOf.play], PANE = SHAPES.find((s) => s.id === 'tower').material, body = plan.palette.ramps[PANE.ramp]?.[PANE.body] ?? PANE.ramp[PANE.body];
  const panes = new Uint8Array(pb.w * pb.h);
  for (let i = 0; i < panes.length; i++) panes[i] = +(((pb.albedo[i * 4] << 16) | (pb.albedo[i * 4 + 1] << 8) | pb.albedo[i * 4 + 2]) === body);
  const pane = (/** @type {number} */ x, /** @type {number} */ y) => (x < 142 || x > 146) && panes[y * pb.w + x] === 1;
  const o = { axis: /** @type {'x'} */ ('x'), line: 132, x: 132, y: 21, w: 46, h: 49, gap: 0, jitter: 0, fade: 0, keep: pane };
  /** @param {string} src @param {number} k the share of the mirrored tone @param {number} stretch */
  const lay = (src, k, stretch) => bakeReflection(ctx.layers[B.layerOf.play], ctx.layers[src], { ...o, stretch, tone: (/** @type {number} */ c, /** @type {number} */ under) => mix(under, c, k) });
  lay('sky', 0.2, 1); lay('far', 0.2, 2); lay('mid', 0.3, 2);
} });
const SKY_LIT = [0xd3e1cb, 0xd8e3cc, 0xdee6cc];   // the three sky bands as the grade leaves them: 5 rgb steps apart, under lit.py's threshold, so they snapped to two duller neighbours
const KEY = /** @type {[number, number]} */ ([-0.55, -0.83]);                    // the direction TO the key (the people rig's)
const CLOUD = [0xcfdfc6, 0xf1f7e6, 0xfcfef6], BIRD = 0x35453f, CABIN = 0x3a444e, FLAG = [0xb8453a, 0xd9584a, 0xee7f6c, 0xf7a896], CAR = 0xf6dc9c;
// tones the haze, the key and the glow make that the plan's own palette lacks: lit.py reads them off the prelut view
// (where a px moved furthest in the snap) and writes lit.json. Run it again after any change of light or material.
const ENV = withUrlEnv(B.stack.apply({ ...B.env, palette: 'plan', loop: T, bloom: { halo: 0 }, lights: { dither: 0 }, gi: { ...(B.env.gi ?? {}), emissiveGain: 0.35 } }));
const sunMax = ENV.sun.color.map((/** @type {number} */ c) => c * ENV.sun.intensity * 1.75);
registerPalette('plan', buildPalette({ colors: [...B.colors, ...CLOUD, BIRD, CAR, CABIN, ...SKY_LIT, ...LIT], ramps: mixRamps([FLAG], [sunMax], { fill: ENV.ambient.near, steps: 6, from: 0, to: 1, litClamp: ENV.litClamp ?? 0.7 }) }));

// clouds: lobed tops, a level base; light on top, shade under. Rows of [dx, dy, w, tone]. They ride a sky 200 px round:
// 1 px every 2 frames of 25 fps, one lap per loop, so the far side of the lap is the near side of the next
const PUFFS = [
  { x: 24, y: 3, rows: [[10, 0, 8, 2], [8, 1, 13, 2], [22, 1, 6, 2], [6, 2, 24, 2], [3, 3, 29, 1], [1, 4, 33, 1], [0, 5, 34, 1], [1, 6, 32, 0], [4, 7, 26, 0]] },
  { x: 112, y: 9, rows: [[12, 0, 6, 2], [5, 1, 15, 2], [3, 2, 19, 1], [0, 3, 24, 1], [1, 4, 22, 0], [5, 5, 14, 0]] },
  { x: 170, y: 2, rows: [[6, 0, 7, 2], [2, 1, 14, 2], [0, 2, 18, 1], [3, 3, 13, 0]] },
];
const LAP = 200;
const zPlay = B.stack.layers.find((/** @type {any} */ l) => l.finish)?.z ?? 0.5;
const S_MARK = makeStyle({ z: zPlay - 0.12, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: { unlit: true } });   // exact tones: the lift car
// two birds cross the far sky once a loop, 1 px a frame on a 400 px lap; off the frame at t 0. [x0, y, flap phase]
const BIRDS = [[-30, 22, 0], [-41, 18, 3]];
const S_BIRD = makeStyle({ z: 0.9, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: { unlit: true } });   // between the skyline and the park: the fronts hide them
const S_FRONT = makeStyle({ z: zPlay - 0.1, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
const flag = createWaveCloth({ cols: 6, rows: 4, w: 10, h: 6, pin: 'left' });
/** the 25 fps frame a time falls in: every held step below counts whole frames of the capture @param {number} t */
const frameOf = (t) => Math.round(t * 25);
/** the lift car's height above the lobby, px: up 1 px every 3 frames, a wait at the hall, down, a wait at the lobby (400 frames) @param {number} f */
const carAt = (f) => { const q = ((f % 400) + 400) % 400; return q < 150 ? Math.floor(q / 3) : q < 200 ? 50 : q < 350 ? 50 - Math.floor((q - 200) / 3) : 0; };

/** @param {any} baked @param {any} events */
function createMovers(baked, events) {
  const wind = createWind({ x: S.len(10), gust: S.len(16), seed: B.seed, loop: T });
  const life = createLife({ wind, events, view: [W, H], seed: B.seed, loop: T, layers: B.stack });
  const air = life.add(createField('wind', { amp: S.len(3) }));
  for (const m of B.motion) {                                                     // the plan's rows: the far tree line
    const layer = baked.buffers[m.layer], plane = B.stack.planes.find((/** @type {any} */ p) => p.name === m.layer), [x, y, w, h] = m.box;
    if (layer) life.add(createWarp({ layer, name: m.layer, ...(plane ? { plane } : {}), x, y, w, h, field: air, pin: 'bottom', amp: m.amp }));
  }
  const mid = B.stack.planes.find((/** @type {any} */ p) => p.name === 'mid');
  life.add(createWarp({ layer: baked.buffers.mid, name: 'mid', plane: mid, x: 0, y: 38, w: W, h: 44, z: [mid.z - TREE_DZ - 0.03, mid.z - TREE_DZ + 0.03], field: air, pin: 'bottom', amp: 1 }));   // the park's crowns
  const play = B.layerOf.play, layer = baked.buffers[play];
  for (const [x, y, w, h] of new URLSearchParams(location.search).has('still') ? [] : [[48, 54, 20, 36], [112, 52, 20, 38]])   // each street tree, foot pinned
    life.add(createWarp({ layer, name: play, x, y, w, h, z: [zPlay - TREE_DZ - 0.03, zPlay - TREE_DZ + 0.03], field: air, pin: 'bottom', amp: 2 }));
  // the clouds live in the sky layer, in its own tones: each puff twice, a lap apart
  /** @type {{ kit: any, p: any, lap: number }[]} */ const puffs = [];
  for (const p of PUFFS) for (const lap of [0, -LAP]) {
    const w = Math.max(...p.rows.map((r) => r[0] + r[2])), art = createSprite(w, p.rows[p.rows.length - 1][1] + 1, { z: 1, occ: 0 });
    for (const [dx, dy, rw, k] of p.rows) art.rect(dx, dy, rw, 1, CLOUD[k]);
    puffs.push({ kit: life.add(createPainted({ layer: baked.buffers.sky, name: 'sky', art, anchor: [0, 0], x: p.x + lap, y: p.y, mode: 'over' })), p, lap });
  }
  return { life, puffs };
}

/** @type {ReturnType<typeof createMovers>} */ let M;
/** @param {any} app */
const scene = (app) => {
  let tick = 0, now = 0;
  const step = (/** @type {number} */ dt) => {
    if (dt > 0) now = ++tick / 60;
    const drift = (frameOf(now) >> 1) % LAP;
    for (const q of M.puffs) q.kit.moveTo((q.p.x + drift) % LAP + q.lap, q.p.y);
    M.life.update(dt, scene.camera);
  };
  const scene = {
    camera: { x: B.first[0], y: B.first[1] },
    enter() {
      const baked = bakeScene({ layers: B.stack.layers, stages: B.stages, view: [W, H], size: B.size, seed: B.seed });
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('plan');
      app.setLayers(baked);
      M = createMovers(baked, app.events);
      step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { M.life.reset(); tick = 0; for (let i = 0, n = Math.round(t / STEP); i < n; i++) step(STEP); now = t; step(0); },
    /** @param {any} r */
    render(r) {
      const b = r.batch, f = frameOf(r.time);
      M.life.draw(b, 0, r.camera);
      M.life.draw(b, 1);
      // the flag on the tower's roof, and the lift car on its core: up, a wait at the hall, down, a wait at the lobby
      waveClothAt(flag, cycle((f >> 1) * 0.08, T, 16), { amp: 1.5, waves: 1.2 });
      b.style(S_FRONT); waveClothDraw(b, flag, 166, 1, FLAG, { light: KEY });
      const car = carAt(f);
      b.style(S_MARK); b.rect(142, 65 - car, 5, 6, CABIN); b.rect(143, 66 - car, 3, 4, CAR);   // a dark cabin, its lit window
      b.style(S_BIRD);
      for (const [x0, y0, ph] of BIRDS) {
        const x = (x0 + f + 400) % 400, up = ((f + ph) % 12) < 6 ? -1 : 1;              // wings up, wings down: 6 frames each
        b.rect(x, y0 + up, 1, 1, BIRD); b.rect(x + 1, y0, 1, 1, BIRD); b.rect(x + 2, y0 - up, 1, 1, BIRD); b.rect(x + 3, y0, 1, 1, BIRD); b.rect(x + 4, y0 + up, 1, 1, BIRD);
      }
      M.life.drawFx(r.fx);
      M.life.lights(r);
    },
    inspect: () => ({ warnings: [...B.warnings, ...M.life.warnings], motion: B.motion.length, regions: B.regions.length, loop: T, life: { ...M.life.stats } }),
    // the hand-built movers, for the checks: the flag, the lift car where it is now, the two birds
    boxes: () => {
      const f = frameOf(now), car = carAt(f);
      return [{ name: 'flag', x: 165, y: 0, w: 13, h: 9 }, { name: 'lift', x: 142, y: 65 - car, w: 5, h: 6 },
        ...BIRDS.map(([x0, y0], i) => ({ name: `bird${i + 1}`, x: (x0 + f + 400) % 400 - 1, y: y0 - 2, w: 7, h: 5 })).filter((q) => q.x < W)];
    },
  };
  return scene;
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: B.seed, rendererOptions: { depth: B.stack.depth }, scenes: { main: scene }, initial: 'main' });
const px = /** @type {any} */ (globalThis).__px;
if (px) { px.life = () => (M ? M.life.stats : null); px.lights = () => []; }
app.start();
