// @ts-check
// 오프닝: 콘크리트 관 안에서 내다본 정원. ?who=bride|groom 으로 인물·정원 색을 고르고, ?act=1 이면 인물이 걸어 들어와 사진을 찍는다.
// 프레임 240×520 은 휴대폰 화면에 1 art px = 2 CSS px 로 가운데를 잘라 보여 준다 (중요한 것은 가운데 180×320 안).
import { createApp, STEP, withUrlEnv, mergeEnv, setFrame, bakeScene, layerStack, Z, rampFrom, buildPalette, registerPalette, hexToLinear, mixRamps,
  createSprite, shapeRect, shapePoly, shapeEdge, formPlane, paintSurface, keyLight, Plate, scallopLine, bladeFan,
  createWind, createLife, createField, createWarp, contactShadow, materialId, cycle, VIEWS } from './engine/pixelcore.js';
import { createPerson, aim, rest, drawPerson, PEOPLE_RAMPS } from './people.js';

const Q = new URLSearchParams(globalThis.location?.search ?? '');
const WHO = Q.get('who') === 'groom' ? 'groom' : 'bride', ACT = Q.get('act') === '1';
const T = 6, W = 240, H = 520, S = setFrame(W, H), SEED = WHO === 'groom' ? 7 : 3;
const CX = 120, CY = 246, R = 124, HZ = CY + 46;                      // the mouth of the pipe (wider than a phone: its sides run off screen); the horizon row, low: we crouch in the pipe
const GREEN = WHO === 'bride';                                        // her garden is lush, his is drier and paler

// ---- palette: every surface in 2–4 flat tones
const PIPE = [0x211f1a, 0x2d2a22, 0x3b372c, 0x4b4638], LIP = 0x8e8872;
const LITTER = [0x2b241b, 0x3a3024, 0x4d3f2e, 0x63533a];
const FARG = GREEN ? [0xc6d9aa, 0xa9c58c, 0x8eb072] : [0xdde0b4, 0xc3cc94, 0xa8b678];
const MIDG = GREEN ? rampFrom([0x1c3524, 0x2c5532, 0x45763e, 0x6b9a50], 6) : rampFrom([0x2a3a22, 0x45592e, 0x6a7d40, 0x97a45e], 6);
const BARK = rampFrom([0x271d17, 0x443427, 0x67503a, 0x8c7255], 5);
const LEAF = GREEN ? rampFrom([0x143020, 0x214c2c, 0x357038, 0x53924a, 0x82b560, 0xb8d888], 8) : rampFrom([0x232e18, 0x3c4c24, 0x5e7034, 0x86964a, 0xb2bc6a, 0xd8dc96], 8);
const GRASS = GREEN ? rampFrom([0x4a6a3a, 0x6c8e4c, 0x90ae60, 0xb6ce82], 6) : rampFrom([0x667040, 0x8c9658, 0xb0b874, 0xd0d69a], 6);
const PATH = rampFrom([0x74644a, 0xa3906c, 0xc9b78f, 0xe3d6b2, 0xf3ead0], 8);
const STONE = rampFrom([0x47473f, 0x747368, 0xa3a193, 0xcdcab9, 0xe7e4d6], 7);
const SKYR = rampFrom(GREEN ? [0xdfeac0, 0xeaf0cf, 0xf3f6de] : [0xe9e4c2, 0xf1edd2, 0xf8f5e2], 4);
const HEART = [0xa8483c, 0xd9705f, 0xf2a08e], BLOOM = [0xf7f3e6, 0xf4c9bd, 0xf2dc8a];

const STACK = layerStack({ planes: [{ name: 'mid', z: 0.8 }, { name: 'far', z: 0.92 }], near: 1, haze: { color: SKYR[2], floor: { near: 0, far: 0 } } });
const [PM, PF] = STACK.planes;
const KEYDIR = /** @type {[number, number]} */ ([-0.6, -0.8]);
const ENV = withUrlEnv(STACK.apply(mergeEnv({
  palette: 'scene', loop: T,
  sky: { top: hexToLinear(SKYR[3]), bottom: hexToLinear(SKYR[0]) },
  ambient: { near: [0.15, 0.17, 0.14], far: [0.34, 0.37, 0.3] },
  sun: { color: hexToLinear(0xfff1d6), intensity: 1.02, shadowStrength: 0 },   // no computed shadows: every shadow here is a painted shape
  gi: { sky: [0.12, 0.14, 0.1], skyBelow: 0.15, emissiveGain: 2 },
  bloom: { threshold: 0.97, intensity: 0.4, radius: S.len(6), halo: 0 },
  lights: { wobble: 0, dither: 0 }, grade: { dither: 0, ditherFar: 0 },
  toe: [0.02, 0.022, 0.018, 5], actorLight: [0.16, 0.17, 0.14], litClamp: 1,
}, keyLight({ azimuth: 125, elevation: 50 }))));
const sunMax = ENV.sun.color.map((/** @type {number} */ c) => c * ENV.sun.intensity * 1.75);
registerPalette('scene', buildPalette({ ramps: [PIPE, [LIP], LITTER, FARG, MIDG, BARK, LEAF, GRASS, PATH, STONE, SKYR, HEART, BLOOM, ...PEOPLE_RAMPS,
  ...mixRamps([LEAF.slice(2, 8), GRASS, PATH.slice(2, 8), STONE.slice(1, 6), ...PEOPLE_RAMPS.map((r) => r.slice(1))], [sunMax], { fill: ENV.ambient.near, steps: 5, from: 0, to: 1, litClamp: ENV.litClamp }),
] }));

const rnd = (/** @type {number} */ i, s = 0) => { const v = Math.sin((i + 1) * 78.233 + (SEED + s) * 12.9898) * 43758.5453; return v - Math.floor(v); };
const UNLIT = { unlit: true };
const TRUNKS = [[44, 9], [146, 11], [196, 7], [88, 5]];                        // x, width: the mid plane's stems; the first two throw a shadow over the lawn
const GAP = [CX - 22, CX + 26];                                       // the hedge opens where the path leaves the garden
// x, foot y, blades, length, base width, spread, ramp step, seed
const FERNS = [[72, HZ + 9, 6, 13, 3, 2.1, 2, 41], [170, HZ + 8, 6, 14, 3, 2.1, 2, 42], [28, HZ + 30, 8, 26, 5, 2.4, 3, 43], [212, HZ + 33, 8, 28, 5, 2.4, 3, 44], [50, HZ + 70, 9, 42, 6, 2.6, 3, 45], [190, HZ + 72, 9, 44, 6, 2.6, 3, 46]];
const pathHalf = (/** @type {number} */ y) => 9 + (y - HZ) * 0.58;

function bake() {
  return bakeScene({ seed: SEED, view: [W, H], layers: STACK.layers, stages: [
    { name: 'far', paint(ctx) {                                       // two hazed tree lines and a few pale stems
      const P = new Plate(W, H);
      scallopLine(P, { base: (HZ - 84) / H, amp: 0.012, rMin: 10, rMax: 22, tone: 1, seed: SEED + 1, x0: 0, x1: W });
      for (const [x, w] of [[22, 3], [70, 4], [104, 3], [128, 2], [176, 4], [222, 3]]) P.rect(x, CY - R, w, HZ - CY + R, 2);
      scallopLine(P, { base: (HZ - 44) / H, amp: 0.01, rMin: 8, rMax: 16, tone: 2, lit: 1, litW: 2, seed: SEED + 2, x0: 0, x1: W });
      scallopLine(P, { base: (HZ - 12) / H, amp: 0.006, rMin: 5, rMax: 9, tone: 3, lit: 2, litW: 2, seed: SEED + 3, x0: GAP[0] - 8, x1: GAP[1] + 8 });   // the far bank seen through the gap
      P.rect(0, HZ + 2, W, H - HZ - 2, 0);
      P.flush(ctx.layers.far.brush({ z: PF.z, occ: 0, mat: UNLIT }), FARG);
    } },
    { name: 'mid', paint(ctx) {                                       // trunks, the canopy's underside, a hedge along the horizon with a gap for the path
      const P = new Plate(W, H), top = CY - R - 2;
      for (let i = 0; i < 8; i++) P.disc(10 + i * 32 + (rnd(i) - 0.5) * 12, top + 16 + (rnd(i, 1) - 0.5) * 16, 17 + rnd(i, 2) * 8, 3);                // canopy, lighter clusters behind
      for (const [x, w] of TRUNKS) {
        P.rect(x, top, w, HZ - top + 2, 5); P.rect(x, top, Math.max(2, Math.round(w * 0.25)), HZ - top + 2, 6);
        for (let k = 0; k < 5; k++) P.rect(x + 2 + ((k * 3) % Math.max(1, w - 6)), top + 46 + k * 22 + Math.round(rnd(k, x) * 8), 3, 2, 7);       // bark marks
      }
      for (let i = 0; i < 9; i++) P.disc(4 + i * 30 + (rnd(i, 3) - 0.5) * 12, top + 4 + (rnd(i, 4) - 0.5) * 10, 14 + rnd(i, 5) * 7, 2);                  // canopy, the dark underside in front
      for (const [x0, x1, sd] of [[0, GAP[0], 5], [GAP[1], W, 6]]) {
        scallopLine(P, { base: (HZ - 12) / H, amp: 0.006, rMin: 6, rMax: 11, tone: 2, lit: 4, litW: 2, seed: SEED + sd, x0, x1 });
        scallopLine(P, { base: (HZ - 2) / H, amp: 0.004, rMin: 5, rMax: 8, tone: 1, seed: SEED + sd + 4, x0, x1 });                                  // its shaded foot
      }
      P.rect(0, HZ + 2, W, H - HZ - 2, 0);
      P.flush(ctx.layers.mid.brush({ z: PM.z, occ: 0, mat: UNLIT }), [MIDG[0], MIDG[1], MIDG[2], MIDG[4], BARK[1], BARK[3], BARK[0]]);
    } },
    { name: 'surface', paint(ctx) {
      const P = ctx.layers.surface, ground = formPlane({ origin: [CX, CY + R + 6], pitch: 62, horizon: HZ - 20 }), bottom = CY + R + 8;
      /** @param {any} shape @param {any} mat @param {number} z */
      const lay = (shape, mat, z) => paintSurface(P, shape, ground, { occ: 0, seed: SEED, light: { receive: 0.8 }, ...mat }, { z, ztest: false });
      // lawn in two bands, the path over it in two, a slab where the path meets the pipe
      lay(shapeRect(0, HZ, W, bottom - HZ), { ramp: GRASS, body: 3 }, Z.WALL);
      lay(shapeEdge(shapeRect(0, HZ + 26, W, bottom - HZ - 26), { kind: 'wobble', amp: 2, cell: 30, seed: SEED + 6 }), { ramp: GRASS, body: 2 }, Z.WALL);
      const path = (/** @type {number} */ y0, /** @type {number} */ y1) => shapeEdge(shapePoly([CX + 2 - pathHalf(y0), y0, CX + 2 + pathHalf(y0), y0, CX + 2 + pathHalf(y1), y1, CX + 2 - pathHalf(y1), y1]), { kind: 'wobble', amp: 1.5, cell: 18, seed: SEED + 7 });
      lay(path(HZ, bottom), { ramp: PATH, body: 3 }, Z.WALL - 0.002);
      lay(path(HZ + 34, bottom), { ramp: PATH, body: 5 }, Z.WALL - 0.003);
      const sy = CY + R - 18;
      lay(shapeEdge(shapePoly([CX - 40, sy + 2, CX + 34, sy, CX + 48, bottom, CX - 54, bottom]), { kind: 'chip', amp: 2, cell: 10, seed: SEED + 8 }), { ramp: STONE, body: 4 }, Z.WALL - 0.004);
      P.brush({ z: Z.WALL - 0.005, occ: 0 });
      for (let i = 0; i < 14; i++) {                                  // pebbles on the path, two sizes, a darker row under each
        const y = HZ + 8 + Math.round(rnd(i, 9) * 52), x = Math.round(CX + 2 + (rnd(i, 10) - 0.5) * 1.6 * pathHalf(y)), w = i % 3 ? 2 : 4;
        P.rect(x, y, w, 2, PATH[6]); P.rect(x, y + 2, w, 1, PATH[2]);
      }
      // the rock: three planes, each takes the key by its own tilt
      const rx = 52, ry = HZ + 22;
      for (const [pts, pitch, yaw, body] of /** @type {any[]} */ ([
        [[rx - 19, ry - 4, rx - 9, ry - 15, rx + 12, ry - 16, rx + 21, ry - 5], 68, -10, 4],
        [[rx - 19, ry - 4, rx + 21, ry - 5, rx + 19, ry + 8, rx - 16, ry + 8], 12, -8, 3],
        [[rx + 12, ry - 16, rx + 21, ry - 5, rx + 19, ry + 8, rx + 25, ry + 3, rx + 26, ry - 8], 20, 55, 2],
      ])) paintSurface(P, shapePoly(pts), formPlane({ pitch, yaw }), { ramp: STONE, body, occ: 0 }, { z: Z.PROP + 0.02 });
      // shadows: flat shapes that take less of the key — the hedge's foot, two trunks across the lawn, the rock's and each plant's own
      const GROUND = new Set([...GRASS, ...PATH]), SHADE = materialId({ receive: 0.42 });
      const inShade = (/** @type {number} */ x, /** @type {number} */ y) => {
        const g = y - HZ;
        if (g < 0) return false;
        if (g < 5 + Math.sin(x * 0.11) && (x < GAP[0] + 4 || x > GAP[1] + 3)) return true;
        for (const [tx, tw] of TRUNKS.slice(0, 2)) if (Math.abs(x - (tx + tw / 2 + g * 0.5)) < tw / 2 + g * 0.1) return true;
        if (y >= ry + 3 && y < ry + 12 && x > rx - 14 + (y - ry) * 0.9 && x < rx + 32 + (y - ry) * 0.9) return true;
        for (const [fx, fy, , len] of FERNS) if (((x - fx - 3) / (len * 0.62)) ** 2 + ((y - fy + 1) / Math.max(2.5, len * 0.1)) ** 2 < 1) return true;
        return false;
      };
      for (let y = HZ; y < bottom; y++) for (let x = 0; x < W; x++) if (inShade(x, y) && GROUND.has(P.colorAt(x, y))) P.setMat(x, y, SHADE);
      // tufts and small flowers beside the path, in clusters
      for (let i = 0; i < 9; i++) {
        const y = HZ + 12 + Math.round(rnd(i, 30) * 50), s = i % 2 ? -1 : 1, x = Math.round(CX + 2 + s * (pathHalf(y) + 8 + rnd(i, 32) * 36));
        P.brush({ z: Z.WALL - 0.006, occ: 0, mat: { receive: inShade(x, y) ? 0.42 : 0.8 } });
        bladeFan(P, x, y, { n: 5, len: [4 + (y - HZ) * 0.05, 7 + (y - HZ) * 0.07], width: 2, spread: 1.7, droop: 0.2, ramp: GRASS, body: 2, seed: SEED + 60 + i });
        if (i % 3 !== (GREEN ? 0 : 2)) for (let k = 0; k < 3; k++) P.rect(x - 6 + k * 5 + Math.round(rnd(i, 33 + k) * 2), y + 3 + (k % 2) * 3, 2, 2, BLOOM[i % 2]);
      }
    } },
    { name: 'fore', paint(ctx) {                                      // the pipe: unlit ink in concentric bands, a lit lip, a bed of litter on its floor
      const N = ctx.layers.fore;
      N.brush({ z: 0.2, occ: 0, mat: UNLIT });
      const fy = CY + R - 14, k = Math.sqrt(R * R - (fy - CY) ** 2) / (fy - CY);                // the bed's edges run to the mouth's centre like the pipe's own lines
      // tide marks: arcs along the wall (radius, thickness, from, to in radians; up = −π/2), each one tone under its band
      const ARCS = [[R + 11, 2, -2.7, -1.95], [R + 20, 2, -1.25, -0.45], [R + 48, 3, -2.95, -1.5], [R + 66, 2, -1.05, 0.15], [R + 76, 2, 2.2, 3.0], [R + 118, 3, -2.25, -0.85], [R + 146, 2, -3.1, -2.3], [R + 160, 3, -0.9, -0.1]];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = x + 0.5 - CX, dy = y + 0.5 - CY, r = Math.hypot(dx, dy);
        if (r < R) continue;
        if (r < R + 2) { N.put(x, y, LIP); continue; }
        const th = Math.atan2(dy, dx);
        let tone = r < R + 30 ? 3 : r < R + 92 ? 2 : r < R + 180 ? 1 : 0;
        if ((r >= R + 30 && r < R + 32) || (r >= R + 92 && r < R + 94)) tone = 0;                // the joints between pipe sections
        else if (ARCS.some(([r0, w, a, b]) => r >= r0 && r < r0 + w && th > a && th < b)) tone--;
        else if (dy > 0 && Math.abs(dx) < dy * k * 1.3 + 5) tone--;                              // damp along the bed
        N.put(x, y, PIPE[Math.max(0, tone)]);
      }
      N.brush({ z: 0.195, occ: 0, mat: UNLIT });
      for (let y = fy; y < H; y++) for (let x = Math.max(0, Math.ceil(CX - (y - CY) * k)); x <= Math.min(W - 1, CX + (y - CY) * k); x++) {
        if (Math.hypot(x + 0.5 - CX, y + 0.5 - CY) < R) continue;
        const band = y + Math.round(3 * Math.sin(x * 0.09 + SEED));                             // tone steps with a slow wave, so no band is one bare rectangle
        N.put(x, y, band < fy + 40 ? LITTER[2] : band < fy + 96 ? LITTER[1] : LITTER[0]);
      }
      for (let i = 0; i < 70; i++) {                                  // fallen leaves: short dashes, some in pairs, lighter near the mouth
        const y = CY + R + 3 + Math.round(rnd(i, 20) ** 1.5 * 150), x = Math.round(CX + (rnd(i, 22) - 0.5) * 1.8 * Math.min(W / 2, (y - CY) * k));
        const c = y < fy + 44 ? LITTER[3] : y < fy + 100 ? LITTER[2] : LITTER[1];
        N.rect(x, y, 3 + (i % 3), 2, c); if (i % 2) N.rect(x + 2, y + 2, 3, 2, c);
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
      art.ellipseRot(cx, cy, L, 2.6 - 0.6 * s, a, LEAF[side < 0 ? 2 : 1]);
      art.ellipseRot(cx - 1, cy - 1, L * 0.6, 1.2, a, LEAF[side < 0 ? 4 : 3]);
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
  b.style({ z: PF.z - 0.02, mat: materialId(UNLIT) });                // far behind the trunks: three bands of mist breathe over the tree line, three birds cross the sky
  [[40, HZ - 52, 44, 0], [158, HZ - 34, 54, 0.3], [100, HZ - 70, 36, 0.6]].forEach(([mx, my, len, ph]) => {
    const x = Math.round(mx - len / 2 + 12 * Math.sin((u + ph) * Math.PI * 2));
    b.rect(x + 8, my, len - 20, 1, SKYR[0]); b.rect(x + 3, my + 1, len - 8, 1, SKYR[0]); b.rect(x, my + 2, len, 1, SKYR[0]); b.rect(x + 6, my + 3, len - 16, 1, SKYR[0]);
  });
  for (let i = 0; i < 3; i++) {
    const x = Math.round(((u + i * 0.07) % 1) * (W + 60)) - 30, y = CY - 74 + i * 8 + Math.round(3 * Math.sin((u * 3 + i * 0.3) * Math.PI * 2)), up = Math.floor(t / 0.25 + i) % 2;
    b.rect(x, y + up, 2, 1, FARG[2]); b.rect(x + 3, y + up, 2, 1, FARG[2]); b.rect(x + 1, y + 1 - up, 3, 1, FARG[2]);
  }
  b.style({ z: Z.ACTOR + 0.03, mat: materialId(UNLIT) });               // butterflies: behind the figure, before the plants
  [[74, HZ - 6, 0], [176, HZ - 12, 0.4]].forEach(([bx, by, ph], i) => {
    const x = Math.round(bx + 9 * Math.sin((u + ph) * Math.PI * 2)), y = Math.round(by + 4 * Math.sin((u * 2 + ph) * Math.PI * 2)), open = Math.floor(t / 0.15 + i) % 2 === 0;
    if (open) { b.rect(x - 2, y, 2, 2, BLOOM[2]); b.rect(x + 1, y, 2, 2, BLOOM[2]); } else b.rect(x, y - 1, 2, 3, BLOOM[2]);
  });
}

// ---- the film: walk in from the right, turn to us, wave, crouch, lift the camera; hearts; the page fires the flash at 5.9 s
const FIG_X = CX + 2, FIG_Y = HZ + 46;
const HEART_PX = ['.ooo.ooo.', 'ooooooooo', 'ooooooooo', 'ooooooooo', '.ooooooo.', '..ooooo..', '...ooo...', '....o....'];
/** what the figure does at film time t (s): a pure function of t @param {number} t */
function act(t) {
  if (t < 2.4) return { x: Math.round(FIG_X + 104 * (1 - t / 2.4)), walk: t / 2.4, yaw: NaN, wave: 0, crouch: 0, cam: false, hearts: 0 };
  if (t < 2.7) return { x: FIG_X, walk: -1, yaw: VIEWS.threeQuarterLeft, wave: 0, crouch: 0, cam: false, hearts: 0 };
  if (t < 3.7) return { x: FIG_X, walk: -1, yaw: VIEWS.front, wave: 1 + Math.floor((t - 2.7) / 0.25) % 2, crouch: 0, cam: false, hearts: 0 };
  if (t < 4.5) return { x: FIG_X, walk: -1, yaw: VIEWS.front, wave: 0, crouch: Math.min(1, Math.floor((t - 3.7) / 0.12) / 3), cam: false, hearts: 0 };
  return { x: FIG_X, walk: -1, yaw: VIEWS.front, wave: 0, crouch: 1, cam: true, hearts: t < 4.7 ? 0 : Math.min(3, Math.floor((t - 4.7) / 0.3) + 1) };
}

/** @type {ReturnType<typeof createWorld>} */ let WORLD;
/** @param {any} app */
const scene = (app) => {
  let tick = 0;
  const hero = ACT ? createPerson(WHO, { light: KEYDIR, shadow: false, name: 'hero' }) : null;
  const step = (/** @type {number} */ dt) => { if (dt > 0) tick++; WORLD.life.update(dt, sc.camera); };
  const sc = {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = bake();
      app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('scene'); app.setLayers(baked);
      WORLD = createWorld(baked, app.events); step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { WORLD.life.reset(); tick = 0; for (let i = 0, n = Math.round(t / STEP); i < n; i++) step(STEP); step(0); },
    /** @param {any} r */
    render(r) {
      const t = tick * STEP;
      WORLD.life.draw(r.batch, 0, r.camera); WORLD.life.draw(r.batch, 1); WORLD.life.drawFx(r.fx); WORLD.life.lights(r);
      drift(r.batch, t);
      if (!hero) return;
      const a = act(t), p = hero.pose, Hh = hero.dims.H;
      rest(hero);
      p.legs = a.walk >= 0 ? 'walk' : 'stand'; p.stride = a.walk >= 0 ? cycle(a.walk * 2.4, 2.4, 5) : 0; p.turn = -1; p.yaw = a.yaw; p.crouch = a.crouch * Hh * 0.2;
      if (a.wave) { p.hands[0] = Hh * 0.1; p.hands[1] = hero.dims.shV + Hh * (a.wave === 1 ? 0.2 : 0.12); p.handsZ[0] = Hh * (a.wave === 1 ? 0.3 : 0.24); }
      if (a.cam) aim(hero);
      hero.build();
      contactShadow(r.fx, a.x + 3, FIG_Y, 34, Z.ACTOR + 0.004, 0, 0.34, 1, 0x1c2418, true);   // one flat ellipse: a clean foot shadow
      drawPerson(r, hero, a.x, FIG_Y);
      if (a.hearts) {
        r.batch.style({ z: Z.FRONT - 0.01, mat: materialId(UNLIT) });
        [[-32, -64], [22, -72], [-6, -90]].slice(0, a.hearts).forEach(([dx, dy], i) => {
          const rise = Math.min(4, Math.floor((t - 4.7 - i * 0.3) / 0.12));
          HEART_PX.forEach((row, j) => { for (let q = 0; q < row.length; q++) if (row[q] === 'o') r.batch.rect(a.x + dx + q, FIG_Y + dy - rise + j, 1, 1, j > 0 && j < 3 && q > 0 && q < 3 ? HEART[2] : HEART[1]); });
        });
      }
    },
    inspect: () => ({ who: WHO, act: ACT, loop: T, life: { ...WORLD.life.stats } }),
  };
  return sc;
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: SEED, rendererOptions: { depth: STACK.depth }, scenes: { main: scene }, initial: 'main' });
const px = /** @type {any} */ (globalThis).__px;
if (px) { px.life = () => (WORLD ? WORLD.life.stats : null); px.lights = () => []; }
app.start();
