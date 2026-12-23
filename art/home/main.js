// @ts-check
// Quest 1 · 두 사람의 방: 창으로 오후 빛이 드는 작은 방. 달력·편지·카메라·봉투·식탁·우체통과 두 사람이 누를 수 있는 물건이다.
// 프레임 184×150 은 카드 안에 1 art px = 2 CSS px 로 보이고, 좁은 화면은 양옆 18 px 씩을 잘라 낸다 (물건은 모두 x 18…166 안).
import { createApp, STEP, withUrlEnv, mergeEnv, setFrame, bakeScene, layerStack, Z, rampFrom, buildPalette, registerPalette, hexToLinear, mixRamps,
  createSprite, keyLight, createWind, createLife, createField, createWarp, contactShadow, materialId, VIEWS } from './engine/pixelcore.js';
import { createPerson, rest, drawPerson, PEOPLE_RAMPS } from './people.js';

const T = 6, W = 184, H = 150, S = setFrame(W, H), SEED = 5, FL = 102;   // FL: the row where the wall meets the floor

// ---- palette: every surface in 2–3 flat tones
const WALL = rampFrom([0x8a7460, 0xc4ad92, 0xe6d6bd, 0xf6ecd8], 6);
const SAGE = rampFrom([0x4e6450, 0x7f987c, 0xa9bfa2, 0xcfdec6], 6);
const FLOOR = rampFrom([0x5a4030, 0x8a6648, 0xb58a62, 0xd4ad84, 0xecd0aa], 7);
const RUG = rampFrom([0x7a3e36, 0xb86a58, 0xdc9a82, 0xf0c8b0], 5);
const WOOD = rampFrom([0x3e2c22, 0x6a4c36, 0x94704e, 0xba946c], 6);
const WHITE = rampFrom([0x9a968c, 0xcfcabb, 0xeee9dc, 0xfbf8f0], 5);
const CURT = rampFrom([0x6e7f96, 0x9cb0c6, 0xc6d6e4, 0xe6eef4], 5);
const RED = rampFrom([0x7a241e, 0xb23a30, 0xd9584a, 0xf08a78], 5);
const LEAF = rampFrom([0x214c2c, 0x357038, 0x53924a, 0x82b560], 5);
const INK = rampFrom([0x101012, 0x26262a, 0x4a4a50, 0x7c7c84, 0xc4c8d0], 6);
const OUT = [0xf3f6de, 0xc6d9aa, 0xa9c58c, 0x8eb072], YOLK = 0xe9c46a, TAPE = 0xe6d9a0;   // the garden through the window: sky, three tree lines, a trunk

const STACK = layerStack({ planes: [{ name: 'out', z: 0.9 }], near: 0, fog: false });   // one plane behind the wall: the garden seen through the window
const KEYDIR = /** @type {[number, number]} */ ([-0.6, -0.8]);
const ENV = withUrlEnv(STACK.apply(mergeEnv({
  palette: 'room', loop: T,
  ambient: { near: [0.22, 0.21, 0.2], far: [0.22, 0.21, 0.2] },
  sun: { color: hexToLinear(0xfff0d2), intensity: 0.95, shadowStrength: 0 },   // no computed shadows: the window's light and every shade are material shapes
  gi: { sky: [0.1, 0.1, 0.09], skyBelow: 0.2, emissiveGain: 2 },
  bloom: { threshold: 0.98, intensity: 0.3, radius: S.len(6), halo: 0 },
  lights: { wobble: 0, dither: 0 }, grade: { dither: 0, ditherFar: 0 },
  toe: [0.02, 0.02, 0.018, 5], actorLight: [0.2, 0.19, 0.17], litClamp: 1,
}, keyLight({ azimuth: 125, elevation: 50 }))));
const sunMax = ENV.sun.color.map((/** @type {number} */ c) => c * ENV.sun.intensity * 1.75);
const SCENE_RAMPS = [WALL, SAGE, FLOOR, RUG, WOOD, WHITE, CURT, RED, LEAF, INK];
registerPalette('room', buildPalette({ ramps: [...SCENE_RAMPS, OUT, [YOLK, TAPE], ...PEOPLE_RAMPS,
  ...mixRamps([...SCENE_RAMPS, ...PEOPLE_RAMPS].map((r) => r.slice(1)), [sunMax], { fill: ENV.ambient.near, steps: 5, from: 0, to: 1, litClamp: ENV.litClamp }),
] }));

const UNLIT = { unlit: true }, ROOM = { receive: 0.55 }, SUN = materialId({ receive: 1.1 }), SHADE = materialId({ receive: 0.25 });
// the window's light on the floor: a slanted pane, cut by the shadow of its cross
const inSun = (/** @type {number} */ x, /** @type {number} */ y) => {
  if (y < FL + 3) return false;
  const u = x - (y - FL) * 0.95;                                      // undo the slant
  return u > 52 && u < 98 && !(u > 73 && u < 77) && !(y > 122 && y < 126);
};
// floor shadows: under the table, the desk, the postbox
const inShade = (/** @type {number} */ x, /** @type {number} */ y) =>
  ((x - 46) / 26) ** 2 + ((y - 122) / 4) ** 2 < 1 || ((x - 159) / 12) ** 2 + ((y - 141) / 3) ** 2 < 1 || (y >= FL && y < FL + 6 && x > 129 && x < 179);

// tap targets of the page, art px [x, y, w, h]: kept here beside the things they cover (app.js copies them)
export const HOT = { camera: [131, 32, 24, 18], calendar: [85, 19, 27, 34], plate: [20, 86, 50, 36], letter: [111, 24, 20, 24], mailbox: [145, 100, 24, 44], envelope: [136, 64, 24, 17], couple: [78, 76, 50, 64] };

function bake() {
  return bakeScene({ seed: SEED, view: [W, H], layers: STACK.layers, stages: [
    { name: 'out', paint(ctx) {                                       // sky, three tree lines, a trunk: flat and unlit
      const P = ctx.layers.out.brush({ z: 0.9, occ: 0, mat: UNLIT });
      P.paintRect(18, 6, 56, 70, (x, y) => (y > 58 + 2 * Math.sin(x * 0.8 + 2) ? OUT[3] : y > 47 + 3 * Math.sin(x * 0.55) ? OUT[2] : y > 33 + 4 * Math.sin(x * 0.4 + 1) ? OUT[1] : OUT[0]));
    } },
    { name: 'surface', paint(ctx) {
      const P = ctx.layers.surface;
      // wall: cream above a rail, sage boards below, a dark baseboard
      P.brush({ z: Z.WALL, occ: 0, mat: ROOM });
      P.rect(0, 0, W, 70, WALL[4]); P.rect(0, 70, W, 2, WALL[5]); P.rect(0, 72, W, 25, SAGE[3]);
      for (let x = 6; x < W; x += 14) P.rect(x, 74, 1, 23, SAGE[2]);
      P.rect(0, 97, W, 5, WOOD[1]); P.rect(0, 97, W, 1, WOOD[2]);
      // floor: boards running left to right, their rows wider toward us, staggered joints
      P.rect(0, FL, W, H - FL, FLOOR[4]);
      [108, 116, 126, 138].forEach((y, i) => { const h = [6, 8, 10, 12][i]; P.rect(0, y, W, 1, FLOOR[3]); for (let x = 20 + i * 23; x < W; x += 58) P.rect(x, y - h, 1, h, FLOOR[3]); });
      // rug: an oval in two tones
      P.brush({ z: Z.WALL - 0.004, occ: 0, mat: ROOM });
      P.ellipse(103, 137, 44, 9, RUG[2]); P.ellipse(103, 137, 38, 7, RUG[3]);
      // window: a hole in the wall onto the garden, the frame and its cross, the sill at the rail
      for (let y = 12; y < 69; y++) for (let x = 23; x < 67; x++) P.erase(x, y);
      P.brush({ z: Z.WALL - 0.006, occ: 0, mat: ROOM });
      P.rect(20, 9, 50, 3, WHITE[4]); P.rect(20, 69, 50, 3, WHITE[4]); P.rect(20, 9, 3, 63, WHITE[4]); P.rect(67, 9, 3, 63, WHITE[4]);
      P.rect(44, 12, 2, 57, WHITE[4]); P.rect(23, 39, 44, 2, WHITE[4]);
      P.rect(23, 12, 21, 1, WHITE[1]); P.rect(46, 12, 21, 1, WHITE[1]); P.rect(23, 12, 1, 27, WHITE[1]); P.rect(23, 41, 1, 28, WHITE[1]);   // the frame's own depth
      P.rect(17, 72, 56, 3, WHITE[4]); P.rect(18, 75, 54, 1, WHITE[1]);
      P.rect(5, 5, 80, 2, WOOD[1]); P.rect(3, 4, 3, 4, WOOD[0]); P.rect(84, 4, 3, 4, WOOD[0]);     // curtain rod
      // calendar: May, the 29th ringed
      P.rect(90, 24, 21, 29, WALL[3]); P.rect(88, 22, 21, 29, WHITE[4]); P.rect(88, 22, 21, 6, RED[2]);
      P.rect(92, 20, 2, 4, WOOD[0]); P.rect(103, 20, 2, 4, WOOD[0]);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
        const x = 90 + c * 3, y = 31 + r * 5;
        if (r === 3 && c === 4) { P.rect(x - 1, y - 1, 4, 4, RED[2]); P.rect(x, y, 2, 2, WHITE[4]); } else if (r < 3 || c < 5) P.rect(x, y, 2, 2, WHITE[1]);
      }
      // letter taped to the wall
      P.rect(116, 30, 14, 18, WALL[3]); P.rect(114, 28, 14, 18, WHITE[4]);
      P.rect(116, 33, 9, 1, WHITE[1]); P.rect(116, 36, 10, 1, WHITE[1]); P.rect(116, 39, 7, 1, WHITE[1]);
      P.rect(122, 41, 1, 1, RED[2]); P.rect(124, 41, 1, 1, RED[2]); P.rect(122, 42, 3, 1, RED[2]); P.rect(123, 43, 1, 1, RED[2]);
      P.rect(118, 26, 6, 3, TAPE);
      // shelf: the camera, two books, a plant
      P.brush({ z: Z.PROP + 0.02, occ: 0, mat: ROOM });
      P.rect(133, 49, 44, 2, WALL[3]);                                                         // its shade on the wall
      P.rect(131, 47, 44, 3, WOOD[3]); P.rect(131, 50, 44, 1, WOOD[1]); P.rect(136, 51, 2, 5, WOOD[1]); P.rect(168, 51, 2, 5, WOOD[1]);
      P.rect(135, 38, 16, 9, INK[1]); P.rect(135, 38, 16, 1, INK[2]); P.rect(138, 36, 6, 2, INK[1]); P.rect(147, 36, 2, 2, RED[2]);
      P.disc(143, 43, 4, INK[3]); P.disc(143, 43, 3, INK[0]); P.rect(142, 41, 2, 2, INK[4]);
      P.rect(153, 39, 3, 8, CURT[1]); P.rect(156, 41, 3, 6, RED[1]);
      P.ellipseRot(163, 38, 5, 2, -1.0, LEAF[2]); P.ellipseRot(169, 37, 5, 2, -2.1, LEAF[2]); P.ellipseRot(166, 35, 5, 2, -1.57, LEAF[3]);
      P.rect(162, 42, 7, 5, RUG[1]); P.rect(161, 41, 9, 2, RUG[2]);
      // desk under it, the envelope leaning on the wall
      P.rect(129, 79, 48, 3, WOOD[3]); P.rect(131, 82, 44, 14, WOOD[2]); P.rect(131, 82, 44, 1, WOOD[1]);
      P.rect(134, 85, 38, 1, WOOD[1]); P.rect(134, 92, 38, 1, WOOD[1]); P.rect(134, 85, 1, 8, WOOD[1]); P.rect(171, 85, 1, 8, WOOD[1]); P.rect(151, 88, 4, 2, WOOD[0]);
      P.rect(131, 96, 3, 10, WOOD[1]); P.rect(172, 96, 3, 10, WOOD[1]);
      P.rect(140, 69, 16, 10, WHITE[4]); P.rect(140, 78, 16, 1, WHITE[1]);
      P.line(140, 69, 147, 74, WHITE[1]); P.line(155, 69, 148, 74, WHITE[1]);
      P.rect(146, 73, 1, 1, RED[2]); P.rect(148, 73, 1, 1, RED[2]); P.rect(146, 74, 3, 1, RED[2]); P.rect(147, 75, 1, 1, RED[2]);
      // table: a round top under a pale blue cloth, two plates, a small vase
      P.brush({ z: Z.PROP, occ: 0, mat: ROOM });
      P.poly([[20, 101], [70, 101], [67, 120], [23, 120]], CURT[2]);
      for (const x of [30, 44, 58]) P.rect(x, 107, 2, 13, CURT[1]);
      P.ellipse(45, 102, 25, 6, CURT[1]); P.ellipse(45, 101, 25, 6, CURT[3]);
      for (const [x, y] of [[35, 101], [55, 102]]) { P.ellipse(x, y + 1, 8, 3, CURT[1]); P.ellipse(x, y, 8, 3, WHITE[4]); P.rect(x - 4, y - 1, 4, 2, RED[2]); P.rect(x, y - 2, 4, 3, YOLK); P.rect(x + 1, y + 1, 4, 1, LEAF[2]); }
      P.rect(44, 92, 3, 6, WHITE[2]); P.rect(45, 88, 1, 4, LEAF[1]); P.rect(43, 86, 2, 2, RED[3]); P.rect(46, 85, 2, 2, RED[2]); P.rect(45, 83, 2, 2, RED[3]);
      // postbox: red, a slot, a white plate, on a short post
      P.brush({ z: Z.PROP - 0.02, occ: 0, mat: ROOM });
      P.ellipse(157, 108, 9, 5, RED[2]); P.rect(148, 108, 18, 22, RED[2]); P.rect(148, 108, 2, 22, RED[3]); P.rect(164, 108, 2, 22, RED[1]);
      P.rect(151, 112, 12, 2, RED[0]); P.rect(152, 117, 10, 7, WHITE[4]); P.rect(154, 119, 6, 1, WHITE[1]); P.rect(154, 121, 4, 1, WHITE[1]);
      P.rect(148, 129, 18, 1, RED[1]); P.rect(155, 130, 4, 9, RED[1]); P.rect(151, 139, 12, 3, RED[0]);
      // light and shade on the floor and the rug: material only, the albedo stays flat
      const GROUND = new Set([...FLOOR, ...RUG]);
      for (let y = FL; y < H; y++) for (let x = 0; x < W; x++) if (GROUND.has(P.colorAt(x, y))) { if (inShade(x, y)) P.setMat(x, y, SHADE); else if (inSun(x, y)) P.setMat(x, y, SUN); }
    } },
  ] });
}

/** a curtain: four folds, a stepped hem @param {boolean} flip */
function curtain(flip) {
  const art = createSprite(13, 68, { z: Z.PROP + 0.03, occ: 0 }), tones = [CURT[3], CURT[2], CURT[3], CURT[1]];
  art.brush({ z: Z.PROP + 0.03, occ: 0, mat: ROOM });
  for (let k = 0; k < 4; k++) art.rect(flip ? 10 - k * 3 : k * 3, 0, k === 3 ? 4 : 3, 66 + (k % 2) * 2, tones[k]);
  return art;
}

/** @param {any} baked @param {any} events */
function createWorld(baked, events) {
  const wind = createWind({ x: S.len(6), gust: S.len(8), seed: SEED, loop: T });
  const life = createLife({ wind, events, view: [W, H], seed: SEED, loop: T, layers: STACK });
  const air = life.add(createField('wind', { amp: S.len(3) })), play = baked.buffers.surface;
  for (const [x, flip] of /** @type {[number, boolean][]} */ ([[8, false], [69, true]]))
    life.add(createWarp({ layer: play, name: 'surface', art: curtain(flip), x, y: 7, field: air, pin: 'top', amp: 1, gain: 1.5 }));
  return { life };
}

const HEART_PX = ['.oo.oo.', 'ooooooo', 'ooooooo', '.ooooo.', '..ooo..', '...o...'];
/** @type {ReturnType<typeof createWorld>} */ let WORLD;
/** @param {any} app */
const scene = (app) => {
  let tick = 0;
  const bride = createPerson('bride', { H: 60, light: KEYDIR, shadow: false, name: 'bride' }), groom = createPerson('groom', { H: 60, light: KEYDIR, shadow: false, name: 'groom' });
  const step = (/** @type {number} */ dt) => { if (dt > 0) tick++; WORLD.life.update(dt, sc.camera); };
  const sc = {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = bake();
      app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('room'); app.setLayers(baked);
      WORLD = createWorld(baked, app.events); step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { WORLD.life.reset(); tick = 0; for (let i = 0, n = Math.round(t / STEP); i < n; i++) step(STEP); step(0); },
    /** @param {any} r */
    render(r) {
      const t = (tick * STEP) % T, u = t / T;
      WORLD.life.draw(r.batch, 0, r.camera); WORLD.life.draw(r.batch, 1); WORLD.life.drawFx(r.fx); WORLD.life.lights(r);
      // the two of them, side by side: a breath each, a blink each
      for (const [R, x, ph, blinkAt, yaw] of /** @type {[any, number, number, number, number][]} */ ([[bride, 92, 0, 1.3, VIEWS.threeQuarter], [groom, 116, 0.5, 3.6, VIEWS.threeQuarterLeft]])) {
        const p = R.pose; rest(R);
        p.legs = 'stand'; p.yaw = yaw; p.turn = yaw === VIEWS.threeQuarter ? 1 : -1; p.breath = Math.sin((u * 2 + ph) * Math.PI * 2); p.blink = t >= blinkAt && t < blinkAt + 0.14 ? 1 : 0;
        R.build();
        contactShadow(r.fx, x + 2, 137, 30, Z.ACTOR + 0.004, 0, 0.3, 1, 0x3a2418, true);
        drawPerson(r, R, x, 137);
      }
      if (t >= 2.0 && t < 3.6) {                                      // a heart between them
        const rise = Math.min(5, Math.floor((t - 2.0) / 0.14));
        r.batch.style({ z: Z.FRONT, mat: materialId(UNLIT) });
        HEART_PX.forEach((row, j) => { for (let q = 0; q < row.length; q++) if (row[q] === 'o') r.batch.rect(100 + q, 72 - rise + j, 1, 1, j > 0 && j < 3 && q > 0 && q < 3 ? RED[3] : RED[2]); });
      }
    },
    inspect: () => ({ loop: T, hot: HOT, life: { ...WORLD.life.stats } }),
  };
  return sc;
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: SEED, rendererOptions: { depth: STACK.depth }, scenes: { main: scene }, initial: 'main' });
const px = /** @type {any} */ (globalThis).__px;
if (px) { px.life = () => (WORLD ? WORLD.life.stats : null); px.lights = () => []; }
app.start();
