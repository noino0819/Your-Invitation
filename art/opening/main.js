// @ts-check
// 오프닝: 콘크리트 관 안에서 내다본 정원. ?who=bride|groom 으로 인물·정원 색을 고르고, ?act=1 이면 인물이 걸어 들어와 사진을 찍는다.
// ?act=2 는 그 필름의 5.6 s(= <who>-shot.png)에서 이어지는 넘겨받기: 인물이 카메라를 내밀고 관 안의 우리 손이 받아 간다 (give.js).
// 프레임 240×520 은 휴대폰 화면에 1 art px = 2 CSS px 로 가운데를 잘라 보여 준다 (중요한 것은 가운데 180×320 안).
// 빛은 전부 엔진이 계산한다: 해(키)가 줄기·수관·바위·잔디를 면의 방향대로 밝히고, 관 안은 어둠 지도로 해를 막은 뒤 입구의 면광원이 벽을 밝힌다.
import { createApp, STEP, withUrlEnv, mergeEnv, setFrame, bakeScene, layerStack, Z, rampFrom, buildPalette, registerPalette, hexToLinear, mixRamps,
  createSprite, shapeRect, shapePoly, shapeEllipse, shapeEdge, formPlane, formRound, formRidged, paintSurface, patternOf, keyLight, Plate, scallopLine, bladeFan, massRecipe, stampSet,
  bakeOcclusion, addAreaLight, createWind, createLife, createField, createWarp, contactShadow, materialId, cycle, VIEWS } from './engine/pixelcore.js';
import LIT from './lit.json' with { type: 'json' };
import { createPerson, aim, rest, wave, drawPerson, PEOPLE_RAMPS, fitPalette } from './people.js';
import { createGive, GIVE_RAMPS } from './give.js';

const Q = new URLSearchParams(globalThis.location?.search ?? '');
const WHO = Q.get('who') === 'groom' ? 'groom' : 'bride', GIVE = Q.get('act') === '2', ACT = GIVE || Q.get('act') === '1';   // act=2: the handover, on from 5.6 s of the film
const T0 = GIVE ? 336 : 0;                                            // ticks the scene clock starts at (5.6 s × 60)
const T = 6, W = 240, H = 520, S = setFrame(W, H), SEED = WHO === 'groom' ? 7 : 3;
const CX = 120, CY = 246, R = 124, HZ = CY + 46;                      // the mouth of the pipe (wider than a phone: its sides run off screen); the horizon row, low: we crouch in the pipe
const GREEN = WHO === 'bride';                                        // her garden is lush, his is drier and paler

// ---- albedo: mid-tone ramps; the light makes the rest
const PIPE = rampFrom([0x2a2822, 0x5a564a, 0x8a8572, 0xb4ae98], 6);
const LITTER = rampFrom([0x2e261c, 0x5a4a34, 0x8a7450, 0xb09868], 5);
const FARG = GREEN ? [0xd6e4bc, 0xb4cc98, 0x96b67c, 0x7a9e64, 0x628850] : [0xe2e4c0, 0xc8d09c, 0xaaba7e, 0x90a266, 0x788c54];
const BARK = rampFrom([0x2a1f18, 0x4a382a, 0x6e563e, 0x947a5a, 0xb89c78], 6);
const LEAF = GREEN ? rampFrom([0x163222, 0x234e2e, 0x37723a, 0x55944c, 0x84b662, 0xb8d888], 8) : rampFrom([0x252f1a, 0x3e4e26, 0x607236, 0x88984c, 0xb4be6c, 0xd8dc96], 8);
const GRASS = GREEN ? rampFrom([0x3c5a30, 0x5c7e42, 0x7e9e54, 0x9eba6a, 0xbcd486], 7) : rampFrom([0x586236, 0x7a8648, 0x9ca65e, 0xbcc27a, 0xd6d89a], 7);
const PATH = rampFrom([0x6c5c44, 0x968464, 0xb8a682, 0xd4c6a2, 0xeadfc2], 7);
const STONE = rampFrom([0x44443c, 0x6e6d62, 0x98968a, 0xbebbac, 0xdedbcc], 7);
const SKYR = GREEN ? [0xcfe2d2, 0xdfecd0, 0xeef3dc, 0xfbfaf0] : [0xdcdcc2, 0xe9e6cc, 0xf3f0dc, 0xfcfaf0];
const HEART = [0xa8483c, 0xd9705f, 0xf2a08e], BLOOM = [0xf7f3e6, 0xf4c9bd, 0xf2dc8a];

const STACK = layerStack({ planes: [{ name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }], near: 1, haze: { color: SKYR[2], from: 0.12, to: 0.4 }, light: false, quiet: true });
const [PM, PF] = STACK.planes;
const KEY = keyLight({ azimuth: 130, elevation: 42 });
const KEYDIR = /** @type {[number, number]} */ ([-KEY.sun.dir[0], -KEY.sun.dir[1]]);   // toward the key, in the picture
const MOUTH = hexToLinear(0xf4f6e0), MOUTH_I = 0.42;                                   // the daylight that comes in through the mouth
const ENV = withUrlEnv(STACK.apply(mergeEnv({
  palette: 'scene', loop: T,
  sky: { top: hexToLinear(SKYR[0]), bottom: hexToLinear(SKYR[2]) },
  ambient: { near: [0.07, 0.085, 0.08], far: [0.26, 0.3, 0.25] },
  sun: { color: hexToLinear(0xfff0d2), intensity: 1.15 },
  gi: { sky: [0.12, 0.14, 0.11], skyBelow: 0.2, emissiveGain: 2 },
  bloom: { threshold: 0.9, intensity: 0.55, radius: S.len(8), halo: 0 },
  lights: { wobble: 0, dither: 0 }, grade: { dither: 0, ditherFar: 0 },
  dark: 1, darkAmbient: 0.6, darkFar: 0,                             // the pipe: no sun in there, 40 % of the fill, and whatever the mouth's light gives
  toe: [0.02, 0.022, 0.018, 5], actorLight: [0.14, 0.15, 0.13], litClamp: 1,
}, KEY)));
const sunMax = ENV.sun.color.map((/** @type {number} */ c) => c * ENV.sun.intensity * 1.75);
// the palette holds the colours the LIGHT makes: measured on the frame before the snap (lit.py → lit.json), the garden and the pipe apart,
// so the pipe's falloff lands on a dozen clean rings and no lit leaf snaps to a sand or skin tone. Unlit marks and the figures keep their own ramps.
registerPalette('scene', fitPalette({ ramps: [SKYR, HEART, BLOOM, ...PEOPLE_RAMPS, ...(GIVE ? GIVE_RAMPS : []),
  ...mixRamps(PEOPLE_RAMPS.map((r) => r.slice(1)), [sunMax], { steps: 3, from: 0, to: 1, litClamp: ENV.litClamp, fill: ENV.ambient.near })], colors: LIT[WHO] }));

const rnd = (/** @type {number} */ i, s = 0) => { const v = Math.sin((i + 1) * 78.233 + (SEED + s) * 12.9898) * 43758.5453; return v - Math.floor(v); };
const UNLIT = { unlit: true };
const TRUNKS = [[44, 9], [164, 11], [206, 7], [88, 5]];                        // x, width: the mid plane's stems; the first two throw a shadow over the lawn
const GAP = [CX - 22, CX + 26];                                       // the hedge opens where the path leaves the garden
// x, foot y, blades, length, base width, spread, ramp step, seed
const FERNS = [[72, HZ + 9, 6, 13, 3, 2.1, 2, 41], [182, HZ + 8, 6, 14, 3, 2.1, 2, 42], [28, HZ + 30, 8, 26, 5, 2.4, 2, 43], [212, HZ + 33, 8, 28, 5, 2.4, 2, 44], [50, HZ + 70, 9, 42, 6, 2.6, 3, 45], [190, HZ + 72, 9, 44, 6, 2.6, 3, 46]];
const pathHalf = (/** @type {number} */ y) => 9 + (y - HZ) * 0.58;
const SHX = -KEY.sun.dir[0] / KEY.sun.dir[1] * -1.1;                   // px a ground shadow runs sideways per px toward us (the key stands upper left: shadows fall right and near)

/** does the sun reach this px? Everywhere in the garden; in the pipe only a crescent on the wall that faces the sun's travel, as deep as the lip opposite lets it */
function sunIn(/** @type {number} */ x, /** @type {number} */ y) {
  const dx = x + 0.5 - CX, dy = y + 0.5 - CY, r = Math.hypot(dx, dy);
  return r < R || r - R < 44 * ((dx * KEY.sun.dir[0] + dy * KEY.sun.dir[1]) / r) - 8;
}

/** is this ground px in shade? ONE function: the canopy's edge near the hedge, the hedge's foot, two trunks, the rock, each fern */
function inShade(/** @type {number} */ x, /** @type {number} */ y) {
  const g = y - HZ, rx = 52, ry = HZ + 22;
  if (g < 0) return false;
  if (g < 13 + 5 * Math.sin(x * 0.07 + SEED) + 3 * Math.sin(x * 0.19) && (x < GAP[0] - 6 || x > GAP[1] + 30)) return true;   // under the crowns: one long scalloped band
  for (const [tx, tw] of TRUNKS.slice(0, 2)) if (Math.abs(x - (tx + tw / 2 + g * SHX)) < tw / 2 + g * 0.09) return true;
  if (y >= ry + 2 && y < ry + 13 && x > rx - 12 + (y - ry) * 0.9 && x < rx + 36 + (y - ry) * 0.9) return true;
  for (const [fx, fy, , len] of FERNS) if (((x - fx - len * 0.3) / (len * 0.7)) ** 2 + ((y - fy + 1) / Math.max(2.5, len * 0.11)) ** 2 < 1) return true;
  return false;
}

function bake() {
  return bakeScene({ seed: SEED, view: [W, H], layers: STACK.layers, stages: [
    { name: 'far', paint(ctx) {                                       // the sky, a cloud, two hazed tree lines and a few pale stems
      const L = ctx.layers.far, sky = new Plate(W, H), top = CY - R - 2;
      sky.rect(0, top, W, HZ - top, 0); sky.rect(0, HZ - 124, W, 124, 1); sky.rect(0, HZ - 100, W, 100, 2);
      scallopLine(sky, { base: (HZ - 112) / H, amp: 0.004, rMin: 7, rMax: 13, tone: 3, seed: SEED + 11, x0: 20, x1: 92 });      // a cloud bank low behind the trees
      sky.rect(0, HZ - 104, W, 104, 2);
      sky.flush(L.brush({ z: 0.985, occ: 0 }), SKYR);
      // two tree lines of round crowns: each crown has a lit cap and a shade side, so the far plane is modelled too
      const line = (/** @type {number} */ y, /** @type {number} */ size, /** @type {number} */ body, /** @type {number} */ sd, x0 = 0, x1 = W) => {
        const tree = massRecipe({ ramp: FARG, body, edge: 'soft', size: [size * 1.5, size * 1.5], shade: 0.4, lit: 0.22, light: KEYDIR, tones: 1, lobes: 3, flat: 0.3, vary: 1 });
        const row = (/** @type {number} */ q, /** @type {number} */ dy) => { const at = []; for (let x = x0 + 4 - q * 7; x < x1; x += size * (0.5 + rnd(x, sd + q) * 0.5)) at.push({ x, y: y + dy + (rnd(x, sd + q + 1) - 0.5) * size * 0.6, k: 0.5 + rnd(x, sd + q + 2) ** 2 * 1.3 }); return at; };
        L.brush({ z: PF.z, occ: 0, mat: null }); L.rect(x0, y - 4, x1 - x0, HZ + 2 - y + 4, FARG[body]);
        stampSet(L, tree, row(5, size * 0.55), { seed: SEED + sd + 7, z: PF.z });   // the lower boughs: the line's body is round forms too
        stampSet(L, tree, row(0, 0), { seed: SEED + sd, z: PF.z });
      };
      line(HZ - 62, 30, 1, 1);
      L.brush({ z: PF.z, occ: 0, mat: null });
      for (const [x, w] of [[22, 3], [70, 4], [104, 3], [128, 2], [176, 4], [222, 3]]) { L.rect(x, top, w, HZ - top, FARG[3]); L.rect(x, top, 1, HZ - top, FARG[1]); }
      line(HZ - 26, 22, 2, 2);
      line(HZ - 6, 12, 3, 3, GAP[0] - 8, GAP[1] + 8);                 // the far bank seen through the gap
    } },
    { name: 'mid', paint(ctx) {                                       // trunks as cylinders, the crowns and the hedge as round masses: each has a lit and a shade side
      const L = ctx.layers.mid, top = CY - R - 2;
      /** a crown: a leafy ball whose bands follow its roundness @param {number} cx @param {number} cy @param {number} rx @param {number} ry @param {number} body @param {number} z @param {number} sd */
      const crown = (cx, cy, rx, ry, body, z, sd) => paintSurface(L, shapeEdge(shapeEllipse(cx, cy, rx, ry), { kind: 'scallop', amp: 2.5, cell: 9, seed: SEED + sd }),
        formRound({ of: 'sphere', box: [cx - rx, cy - ry, 2 * rx, 2 * ry], light: KEYDIR, bands: 4, tilt: [0.62, -0.4] }), { ramp: LEAF, body, occ: 0 }, { z });
      for (let i = 0; i < 7; i++) crown(14 + i * 36 + (rnd(i) - 0.5) * 12, top + 34 + (rnd(i, 1) - 0.5) * 12, 22 + rnd(i, 2) * 8, 15 + rnd(i, 2) * 5, 4, PM.z + 0.01, i);
      for (const [x, w] of TRUNKS) paintSurface(L, shapeRect(x, top, w, HZ - top + 2), formRound({ of: 'cylinder', box: [x, top, w, HZ - top + 2], light: KEYDIR, bands: 3 }),
        { ramp: BARK, body: 3, occ: 0, pattern: patternOf('streaks', { along: 'v', cell: 3 }) }, { z: PM.z });
      for (let i = 0; i < 8; i++) crown(2 + i * 33 + (rnd(i, 3) - 0.5) * 12, top + 12 + (rnd(i, 4) - 0.5) * 8, 20 + rnd(i, 5) * 7, 13 + rnd(i, 5) * 5, 3, PM.z - 0.01, 10 + i);
      const hedge = massRecipe({ ramp: LEAF, body: 4, edge: 'soft', size: [76, 44], shade: 0.36, lit: 0.26, light: KEYDIR, tones: 2, lobes: 2, flat: 0.6 });
      const row = [];
      for (let x = 6; x < W; x += 26) if (x < GAP[0] - 6 || x > GAP[1] + 6) row.push({ x: x + (rnd(x, 6) - 0.5) * 6, y: HZ + 3, k: 0.9 + rnd(x, 7) * 0.25 });
      stampSet(L, hedge, row, { seed: SEED + 22, z: PM.z - 0.02 });
    } },
    { name: 'surface', paint(ctx) {
      const P = ctx.layers.surface, ground = formPlane({ origin: [CX, CY + R + 6], pitch: 62, horizon: HZ - 20 }), bottom = CY + R + 8;
      const mown = formRidged(ground, { along: 'v', period: 40, profile: 'round', depth: 1 });   // the lawn in mown swaths: each rolls a little toward and away from the key
      /** @param {any} shape @param {any} mat @param {number} z */
      const lay = (shape, mat, z, form = ground) => paintSurface(P, shape, form, { occ: 0, seed: SEED, light: { receive: 0.6 }, ...mat }, { z, ztest: false });
      // lawn with mown streaks, the path over it with its worn middle, a slab where the path meets the pipe
      lay(shapeRect(0, HZ, W, bottom - HZ), { ramp: GRASS, body: 3, pattern: patternOf('streaks', { along: 'u', cell: 5 }) }, Z.WALL, mown);
      const path = (/** @type {number} */ y0, /** @type {number} */ y1, k = 1) => shapeEdge(shapePoly([CX + 2 - k * pathHalf(y0), y0, CX + 2 + k * pathHalf(y0), y0, CX + 2 + k * pathHalf(y1), y1, CX + 2 - k * pathHalf(y1), y1]), { kind: 'wobble', amp: 1.5, cell: 18, seed: SEED + 7 });
      lay(path(HZ, bottom), { ramp: PATH, body: 3 }, Z.WALL - 0.002);
      lay(path(HZ + 14, bottom, 0.55), { ramp: PATH, body: 4 }, Z.WALL - 0.003);
      const sy = CY + R - 18;
      lay(shapeEdge(shapePoly([CX - 40, sy + 2, CX + 34, sy, CX + 48, bottom, CX - 54, bottom]), { kind: 'chip', amp: 2, cell: 10, seed: SEED + 8 }), { ramp: STONE, body: 3, pattern: patternOf('cells', { cell: 16, cracks: 0.2 }) }, Z.WALL - 0.004);
      P.brush({ z: Z.WALL - 0.005, occ: 0 });
      for (let i = 0; i < 14; i++) {                                  // pebbles on the path, two sizes, a darker row under each
        const y = HZ + 8 + Math.round(rnd(i, 9) * 52), x = Math.round(CX + 2 + (rnd(i, 10) - 0.5) * 1.6 * pathHalf(y)), w = i % 3 ? 2 : 4;
        P.rect(x, y, w, 2, PATH[5]); P.rect(x, y + 2, w, 1, PATH[1]);
      }
      // the rock: three planes, each takes the key by its own tilt
      const rx = 52, ry = HZ + 22;
      for (const [pts, pitch, yaw, body] of /** @type {any[]} */ ([
        [[rx - 19, ry - 4, rx - 9, ry - 15, rx + 12, ry - 16, rx + 21, ry - 5], 68, 10, 3],
        [[rx - 19, ry - 4, rx + 21, ry - 5, rx + 19, ry + 8, rx - 16, ry + 8], 12, 12, 2],
        [[rx + 12, ry - 16, rx + 21, ry - 5, rx + 19, ry + 8, rx + 25, ry + 3, rx + 26, ry - 8], 20, -55, 1],
      ])) paintSurface(P, shapePoly(pts), formPlane({ pitch, yaw }), { ramp: STONE, body, occ: 0 }, { z: Z.PROP + 0.02 });
      // cast shade: the ground px a caster hides from the key take less of it (the fill and the sky's bounce stay)
      const GROUND = new Set([...GRASS, ...PATH, ...STONE]), SHADE = materialId({ receive: 0.18 });
      for (let y = HZ; y < bottom; y++) for (let x = 0; x < W; x++) if (inShade(x, y) && GROUND.has(P.colorAt(x, y)) && !(x > rx - 20 && x < rx + 27 && y > ry - 17 && y < ry + 9)) P.setMat(x, y, SHADE);
      // tufts and small flowers beside the path, in clusters
      for (let i = 0; i < 6; i++) {
        const y = HZ + 12 + Math.round(rnd(i, 30) * 50), s = i % 2 ? -1 : 1, x = Math.round(CX + 2 + s * (pathHalf(y) + 8 + rnd(i, 32) * 36));
        P.brush({ z: Z.WALL - 0.006, occ: 0, mat: { receive: inShade(x, y) ? 0.18 : 0.6 } });
        bladeFan(P, x, y, { n: 5, len: [4 + (y - HZ) * 0.05, 7 + (y - HZ) * 0.07], width: 2, spread: 1.7, droop: 0.2, ramp: GRASS, body: 2, seed: SEED + 60 + i });
        if (i % 3 !== (GREEN ? 0 : 2)) for (let k = 0; k < 3; k++) P.rect(x - 6 + k * 5 + Math.round(rnd(i, 33 + k) * 2), y + 3 + (k % 2) * 3, 2, 2, BLOOM[i % 2]);
      }
      bakeOcclusion(P, { y: HZ, h: bottom - HZ });
    } },
    { name: 'fore', paint(ctx) {                                      // the pipe: concrete whose wall faces the mouth's centre; joints sit back, tide marks one tone under; a bed of litter
      const N = ctx.layers.fore;
      const fy = CY + R - 14, k = Math.sqrt(R * R - (fy - CY) ** 2) / (fy - CY);                // the bed's edges run to the mouth's centre like the pipe's own lines
      // tide marks: arcs along the wall (radius, thickness, from, to in radians; up = −π/2), each one tone under its band
      const ARCS = [[R + 11, 2, -2.7, -1.95], [R + 20, 2, -1.25, -0.45], [R + 48, 3, -2.95, -1.5], [R + 66, 2, -1.05, 0.15], [R + 76, 2, 2.2, 3.0], [R + 118, 3, -2.25, -0.85], [R + 146, 2, -3.1, -2.3], [R + 160, 3, -0.9, -0.1]];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = x + 0.5 - CX, dy = y + 0.5 - CY, r = Math.hypot(dx, dy);
        if (r < R) continue;
        const th = Math.atan2(dy, dx), joint = (r >= R + 30 && r < R + 32) || (r >= R + 92 && r < R + 94);
        let tone = 2;
        if (r < R + 3) tone = 3;                                                                 // the lip's worn edge
        else if (joint) tone = 0;
        else if (ARCS.some(([r0, w, a, b]) => r >= r0 && r < r0 + w && th > a && th < b)) tone = 1;
        else if (dy > 0 && Math.abs(dx) < dy * k * 1.3 + 5) tone = 1;                            // damp along the bed
        N.brush({ z: joint ? 0.208 : 0.2, occ: 0, nx: (-dx / r) * 0.75, ny: (-dy / r) * 0.75, mat: null });
        N.put(x, y, PIPE[tone]);
      }
      for (let y = fy; y < H; y++) for (let x = Math.max(0, Math.ceil(CX - (y - CY) * k)); x <= Math.min(W - 1, CX + (y - CY) * k); x++) {
        if (Math.hypot(x + 0.5 - CX, y + 0.5 - CY) < R) continue;
        const band = y + Math.round(3 * Math.sin(x * 0.09 + SEED));                             // tone steps with a slow wave, so no band is one bare rectangle
        N.brush({ z: 0.195, occ: 0, nx: 0, ny: -0.8, mat: null });                               // the bed faces up, toward the mouth
        N.put(x, y, band < fy + 34 ? LITTER[3] : band < fy + 84 ? LITTER[2] : LITTER[1]);
      }
      N.brush({ z: 0.193, occ: 0, nx: 0, ny: -0.8, mat: null });
      for (let i = 0; i < 70; i++) {                                  // fallen leaves: short dashes, some in pairs
        const y = CY + R + 3 + Math.round(rnd(i, 20) ** 1.5 * 150), x = Math.round(CX + (rnd(i, 22) - 0.5) * 1.8 * Math.min(W / 2, (y - CY) * k));
        N.rect(x, y, 3 + (i % 3), 2, LITTER[4]); if (i % 2) N.rect(x + 2, y + 2, 3, 2, LITTER[4]);
      }
    } },
  ] });
}

// ---- live things: plants painted once into sprites, moved by the wind in whole px
/** @param {number} n @param {number} len @param {number} width @param {number} spread @param {number} body @param {number} sd */
function fern(n, len, width, spread, body, sd) {
  const w = Math.round(len * 2.3), h = Math.round(len * 1.25), art = createSprite(w, h, { z: Z.PROP, occ: 0 });
  art.brush({ z: Z.PROP, occ: 0 });
  bladeFan(art, w >> 1, h - 2, { n, len: [len * 0.6, len], width, spread, droop: 0.5, ramp: LEAF, body, midline: len > 20, seed: SEED + sd });
  return art;
}
/** a hanging branch: a drooping stem with leaves in pairs, darker inside, lighter toward the light @param {number} reach @param {number} lean @param {number} sd */
function bough(reach, lean, sd) {
  const w = 70, h = reach + 10, art = createSprite(w, h, { z: Z.FRONT, occ: 0 });
  art.brush({ z: Z.FRONT, occ: 0 });
  const at = (/** @type {number} */ s) => [w / 2 + lean * reach * s * s, reach * s];
  for (let s = 0; s < 1; s += 0.4 / reach) { const p = at(s); art.rect(Math.round(p[0]), Math.round(p[1]), 2, 2, BARK[1]); }
  for (let i = 0, n = Math.round(reach / 7); i <= n; i++) {
    const s = i / n, [x, y] = at(s), L = 6.5 - 2 * s, dir = Math.atan2(reach, 2 * lean * reach * s);
    for (const side of i === n ? [0] : [-1, 1]) {
      const a = dir + side * (0.95 + 0.3 * (rnd(i, sd) - 0.5)), cx = x + 1 + Math.cos(a) * L * 0.9, cy = y + 1 + Math.sin(a) * L * 0.9;
      art.ellipseRot(cx, cy, L, 2.6 - 0.6 * s, a, LEAF[side < 0 ? 3 : 2]);
      art.ellipseRot(cx - 1, cy - 1, L * 0.6, 1.2, a, LEAF[side < 0 ? 5 : 4]);
    }
  }
  return art;
}

/** @param {any} baked @param {any} events */
function createWorld(baked, events) {
  const wind = createWind({ x: S.len(8), gust: S.len(12), seed: SEED, loop: T });
  const life = createLife({ wind, events, view: [W, H], seed: SEED, loop: T, layers: STACK });
  const air = life.add(createField('wind', { amp: S.len(3) })), play = baked.buffers.surface, kits = [];
  for (const [dx, reach, lean, sd] of [[-78, 34, 0.3, 31], [-36, 52, -0.12, 32], [22, 30, 0.22, 33], [70, 46, -0.28, 34]]) {
    const art = bough(reach, lean, sd);
    kits.push(life.add(createWarp({ layer: play, name: 'surface', art, x: CX + dx - (art.w >> 1), y: Math.round(CY - Math.sqrt(R * R - dx * dx)) - 4, field: air, pin: 'top', amp: 2, gain: 1.4 })));
  }
  for (const [x, y, n, len, width, spread, body, sd] of FERNS) {
    const art = fern(n, len, width, spread, body, sd);
    kits.push(life.add(createWarp({ layer: play, name: 'surface', art, x: x - (art.w >> 1), y: y - art.h, field: air, pin: 'bottom', amp: len > 30 ? 2 : 1, gain: 1.5 })));
  }
  kits.push(life.add(createWarp({ layer: baked.buffers.mid, name: 'mid', plane: PM, x: 0, y: CY - R - 2, w: W, h: 64, field: air, pin: 'top', amp: 2, gain: 1.6 })));   // the crowns breathe in the same wind
  return { life, dispose() { for (const k of kits) k.remove(); } };
}

// ---- small movers, each a pure function of the loop time: petals fall through the mouth, two butterflies keep to their plants
/** @param {any} b @param {number} t */
function drift(b, t) {
  const u = (t % T) / T, inMouth = (/** @type {number} */ x, /** @type {number} */ y) => Math.hypot(x - CX, y - CY) < R - 4;
  b.style({ z: Z.FRONT - 0.02, mat: materialId(UNLIT) });
  for (let i = 0; i < 7; i++) {
    const y = Math.round(CY - R + ((rnd(i, 70) + u * (1 + (i % 2))) % 1) * 2 * R), x = Math.round(CX + (rnd(i, 71) - 0.5) * 1.5 * R + 5 * Math.sin((u * (2 + (i % 2)) + rnd(i, 72)) * Math.PI * 2));
    if (inMouth(x, y) && inMouth(x + 2, y + 2)) b.rect(x, y, 2, 2, BLOOM[i % 3 === 0 ? 0 : 1]);
  }
  b.style({ z: PF.z - 0.02, mat: materialId(UNLIT) });                // far behind the trunks: three birds cross the sky
  for (let i = 0; i < 3; i++) {
    const x = Math.round(((u + i * 0.07) % 1) * (W + 60)) - 30, y = CY - 74 + i * 8 + Math.round(3 * Math.sin((u * 3 + i * 0.3) * Math.PI * 2)), up = Math.floor(t / 0.25 + i) % 2;
    b.rect(x, y + up, 2, 1, FARG[3]); b.rect(x + 3, y + up, 2, 1, FARG[3]); b.rect(x + 1, y + 1 - up, 3, 1, FARG[3]);
  }
  b.style({ z: Z.ACTOR + 0.03, mat: materialId(UNLIT) });               // butterflies: behind the figure, before the plants
  [[74, HZ - 6, 0], [176, HZ - 12, 0.4]].forEach(([bx, by, ph], i) => {
    const x = Math.round(bx + 9 * Math.sin((u + ph) * Math.PI * 2)), y = Math.round(by + 4 * Math.sin((u * 2 + ph) * Math.PI * 2)), open = Math.floor(t / 0.15 + i) % 2 === 0;
    if (open) { b.rect(x - 2, y, 2, 2, BLOOM[2]); b.rect(x + 1, y, 2, 2, BLOOM[2]); } else b.rect(x, y - 1, 2, 3, BLOOM[2]);
  });
}

// ---- the film: walk in from the right, turn to us, wave, crouch, lift the camera; hearts; the page fires the flash at 5.9 s
const FIG_X = CX + 2, FIG_Y = HZ + 46, FIG_H = 96;
const HEART_PX = ['.ooo.ooo.', 'ooooooooo', 'ooooooooo', 'ooooooooo', '.ooooooo.', '..ooooo..', '...ooo...', '....o....'];
/** what the figure does at film time t (s): a pure function of t @param {number} t */
function act(t) {
  if (t < 2.4) return { x: Math.round(FIG_X + 118 * (1 - t / 2.4)), walk: t / 2.4, yaw: NaN, wave: 0, crouch: 0, cam: false, hearts: 0 };
  if (t < 2.7) return { x: FIG_X, walk: -1, yaw: VIEWS.threeQuarterLeft, wave: 0, crouch: 0, cam: false, hearts: 0 };
  if (t < 3.7) return { x: FIG_X, walk: -1, yaw: VIEWS.front, wave: 1 + Math.floor((t - 2.7) / 0.25) % 2, crouch: 0, cam: false, hearts: 0 };
  if (t < 4.5) return { x: FIG_X, walk: -1, yaw: VIEWS.front, wave: 0, crouch: Math.min(1, Math.floor((t - 3.7) / 0.12) / 3), cam: false, hearts: 0 };
  return { x: FIG_X, walk: -1, yaw: VIEWS.front, wave: 0, crouch: 1, cam: true, hearts: t < 4.7 ? 0 : Math.min(3, Math.floor((t - 4.7) / 0.3) + 1) };
}

/** @type {ReturnType<typeof createWorld>} */ let WORLD;
/** @param {any} app */
const scene = (app) => {
  let tick = 0, at = { x: FIG_X };
  const hero = ACT ? createPerson(WHO, { H: FIG_H, light: KEYDIR, shadow: false, name: 'hero' }) : null;
  const give = GIVE ? createGive({ free: createPerson(WHO, { H: FIG_H, light: KEYDIR, shadow: false, name: 'hero', camera: false }), light: KEYDIR, x: FIG_X, y: FIG_Y, H: FIG_H, heart: HEART, heartPx: HEART_PX }) : null;
  const step = (/** @type {number} */ dt) => { if (dt > 0) tick++; WORLD.life.update(dt, sc.camera); };
  const sc = {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = bake();
      app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('scene'); app.setLayers(baked);
      const dark = new Uint8Array(W * H);                              // no sun inside the pipe
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) dark[y * W + x] = sunIn(x, y) ? 0 : 255;
      app.renderer.setDarkMap(W, H, dark, { x: 0, y: 0, tile: 1 });
      WORLD = createWorld(baked, app.events); step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { if (GIVE) app.timeOverride = t + 5.6; WORLD.life.reset(); tick = 0; for (let i = 0, n = Math.round(t / STEP) + T0; i < n; i++) step(STEP); step(0); },   // act=2: the renderer's clock runs on from the film's too
    /** @param {any} r */
    render(r) {
      const t = tick * STEP;
      WORLD.life.draw(r.batch, 0, r.camera); WORLD.life.draw(r.batch, 1); WORLD.life.drawFx(r.fx); WORLD.life.lights(r);
      addAreaLight(r, { shape: 'disc', x: CX, y: CY, r: R + 6, offset: 0, samples: 12, color: MOUTH, intensity: MOUTH_I, radius: 118, gi: 0, important: true });   // daylight entering the pipe: soft samples round the lip, falling off along the wall
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: PM.z + 0.03 });   // sun in the air between the crowns: nested lengths = two flat levels; the trunks stand in front
      for (const [bx, bw] of [[34, 15], [100, 20], [162, 13]]) for (const [len, al] of [[150, 0.05], [96, 0.05]])
        r.fx.band(bx, CY - R + 34, bx + KEY.sun.dir[0] * len, CY - R + 34 + KEY.sun.dir[1] * len, bw, bw + len * 0.12, 0xfff0c8, al);
      drift(r.batch, t);
      if (!hero) return;
      const gf = give ? Math.round((t - 5.6) * 25) : 0;                // the handover's frame number
      if (give && gf >= 4) { at = { x: FIG_X }; give(r, gf); return; }
      const a = act(t), p = hero.pose;
      at = a; rest(hero);
      p.legs = a.walk >= 0 ? 'walk' : 'stand'; p.stride = a.walk >= 0 ? cycle(a.walk * 2.4, 2.4, 4) : 0; p.turn = -1; p.yaw = a.yaw; p.crouch = a.crouch * FIG_H * 0.2;
      hero.sway = a.walk >= 0 ? -1.5 : 0; p.breath = 0; p.blink = t > 3.1 && t < 3.22 ? 1 : 0;
      if (a.wave) wave(hero, a.wave === 1 ? 1 : -1);
      if (a.cam) aim(hero);
      hero.build();
      contactShadow(r.fx, a.x + 12, FIG_Y + 1, 58, Z.ACTOR + 0.005, 0, 0.22, 1, 0x1c2418, true);    // the cast part: longer, away from the key
      contactShadow(r.fx, a.x + 3, FIG_Y, 40, Z.ACTOR + 0.004, 0, 0.3, 1, 0x1c2418, true);          // the contact core
      drawPerson(r, hero, a.x, FIG_Y);
      if (a.hearts) {
        r.batch.style({ z: Z.FRONT - 0.01, mat: materialId(UNLIT) });
        [[-44, -92], [34, -104], [-6, -124]].slice(0, a.hearts).forEach(([dx, dy], i) => {
          const rise = Math.min(4, Math.floor((t - 4.7 - i * 0.3) / 0.12));
          HEART_PX.forEach((row, j) => { for (let q = 0; q < row.length; q++) if (row[q] === 'o') r.batch.rect(a.x + dx + q, FIG_Y + dy - rise + j, 1, 1, j > 0 && j < 3 && q > 0 && q < 3 ? HEART[2] : HEART[1]); });
        });
      }
    },
    inspect: () => ({ who: WHO, act: ACT, loop: T, life: { ...WORLD.life.stats } }),
    boxes: () => hero ? [{ name: 'hero', x: at.x - 22, y: FIG_Y - FIG_H, w: 44, h: FIG_H }] : [],
  };
  return sc;
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: SEED, rendererOptions: { depth: STACK.depth }, scenes: { main: scene }, initial: 'main' });
const px = /** @type {any} */ (globalThis).__px;
if (px) { px.life = () => (WORLD ? WORLD.life.stats : null); px.lights = () => []; }
app.start();
