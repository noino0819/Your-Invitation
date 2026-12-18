// @ts-check
// Quest 1 · 두 사람의 방 (184×184, 6 s 루프): 해질녘 창, 따뜻한 등 둘, 바닥에 놓인 창 모양 저녁빛.
// 평면: sky (하늘 띠) · out (정원과 우체통) · surface (방) · fore (앞 화분 잎). 빛은 모두 계산한다:
//   key = 창으로 든 푸른 저녁빛, 어둠 지도(gobo)가 창 모양 조각에만 통과시킨다 · 등 2 개는 point light · 접촉 음영은 bakeOcclusion.
import { createApp, STEP, withUrlEnv, mergeEnv, setFrame, bakeScene, layerStack, Z, rampFrom, buildPalette, registerPalette, hexToLinear, mixRamps,
  keyLight, createSprite, createWind, createLife, createField, createWarp, contactShadow, VIEWS, loopSway, loopBlink,
  paintSurface, shapeRect, shapeEllipse, shapePoly, shapeOp, formFlat, formPlane, formRound, formRidged, formBevel, patternOf,
  bakeOcclusion, addAreaLight, OCC_CAST, makeStyle } from './engine/pixelcore.js';
import { createPerson, rest, wave, aim, drawPerson, PEOPLE_RAMPS, INK, JEANS, LIT, fitPalette } from './people.js';
import { ROOM_COLORS, PET_COLORS, roomOf } from './options.js';

// what this invitation chose for its room (invitation.config.js → room) and its day; with nothing set, the room as it was first painted
const CFG = /** @type {any} */ (globalThis).__invite ?? {}, ROOM = roomOf(CFG.room), HOBBY = ROOM.hobby;
const [YEAR, MONTH, DAY] = String(CFG.date ?? '2027-05-29').match(/\d+/g)?.map(Number) ?? [2027, 5, 29];

const T = 6, W = 184, H = 184, S = setFrame(W, H), SEED = 7, FL = 118;   // FL: the row where the wall meets the floor
const KEYDIR = /** @type {[number, number]} */ ([-0.77, -0.64]);          // toward the key (the window light comes from the upper left)
const FEET = 170, BRIDE_X = 85, GROOM_X = 113, FIG_H = 76;
const GLASS = [63, 15, 62, 66];                                           // the window's opening
const SHOT = ['calendar', 'camera', 'letter', 'plate', 'mailbox', 'envelope'].find((id) => id === new URLSearchParams(location.search).get('shot')) ?? null;   // ?shot=<frame id>: the two doing that object's thing (createStage); none = the room as it was
const PATCH = { y0: 126, y1: 148, x0: 122, shear: 0.6, w: 44 };                 // where its light lands on the floor

// ---- ramps, dark → light: bodies sit mid-ramp, the light does the rest
const C = /** @type {Record<string, Record<string, number[]>>} */ (ROOM_COLORS);
const WALL = rampFrom(C.wall[ROOM.wall], 8);
const SAGE = rampFrom(C.panel[ROOM.panel], 7);                           // the boards under the wall (sage, as first painted)
const FLOOR = rampFrom([0x33231c, 0x5a4030, 0x8a6648, 0xb58a62, 0xd8b288], 8);
const WOOD = rampFrom([0x20150f, 0x3e2c22, 0x6a4c36, 0x94704e, 0xba946c], 7);
const CLOTH = rampFrom(C.cloth[ROOM.cloth], 7);
const WHITE = rampFrom([0x5c5a5a, 0x96928a, 0xcac4b6, 0xece6d8, 0xfbf8f0], 7);
const RED = rampFrom([0x47130f, 0x7a241e, 0xb23a30, 0xd9584a, 0xf08a78], 6);
const LEAF = rampFrom([0x12301e, 0x214c2c, 0x357038, 0x53924a, 0x82b560], 6);
const RUG = rampFrom(C.rug[ROOM.rug], 6);
const PET = ROOM.pet === 'none' ? null : /** @type {Record<string, number[]>} */ (PET_COLORS)[ROOM.petColor];
const SHADE = [0x8a5424, 0xd09444, 0xf6cc78, 0xffe8b0, 0xfff8e0];         // the lamps' shades and bulbs
const DUSK = [0x2a2a5a, 0x45457e, 0x6e5e9c, 0xa67aa6, 0xdc9a92, 0xf4c08e]; // the sky, top → horizon
const GARDEN = [0x161c34, 0x222e4e, 0x334466, 0x4c6084, 0x7088a8];
const FORE = [0x0c1613, 0x172820, 0x26402e];
const GLOW = [0xdcae7c, 0xe8bc86, 0xf2cc94, 0xfadca6];                   // the wall right under a lamp: between its lit ramp and the shade
// the sage boards under the pendant, the desk lamp and the window's bounce at once: no one lamp ramp lies on that path, and two ramps
// side by side make the snap alternate between them (a fan of slivers). These are the tones the lit boards really take (body, joint
// and rail, read off the prelut view and clustered), so each board face holds a few clean bands.
const SAGE_LIT_0 = [[0x626c5d, 0x767250, 0x877e53, 0x7d8670, 0x90895f, 0xa09662, 0x979875, 0x8fa696], [0x464838, 0x48544b, 0x55553e, 0x636145, 0x5c6453, 0x707357], [0x948863, 0xa19770, 0xbba56d, 0xcdb676, 0xa0b8b0, 0xe1c879]];
/** tones measured on the first room's material, for this room's: a lit tone is the material × the light, so each moves by the ratio of the two
 * bodies (in linear light) @param {number[]} tones @param {number} was that material's body then @param {number} now and now */
const relit = (tones, was, now) => {
  if (was === now) return tones;
  const a = hexToLinear(was), b = hexToLinear(now), enc = (/** @type {number} */ v) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));
  return tones.map((t) => { const l = hexToLinear(t), k = [0, 1, 2].map((i) => enc(l[i] * b[i] / Math.max(a[i], 1e-4))); return (k[0] << 16) | (k[1] << 8) | k[2]; });
};
const SAGE_0 = rampFrom(C.panel.sage, 7);
const SAGE_LIT = SAGE_LIT_0.map((g, i) => relit(g, SAGE_0[[3, 2, 4][i]], SAGE[[3, 2, 4][i]]));   // (the glow right under a lamp stays the lamp's own colour on any wall: moved with the wall it rings the lamp in the wall's hue)
const SILL_LIT = [0xe2b38d, 0xe2c0ae, 0xdfd8df];                              // the sill, fitted the same way: warm from the pendant at its left end, the dusk's lilac along the rest
const SCENE = [WALL, SAGE, FLOOR, WOOD, CLOTH, WHITE, RED, LEAF, RUG];

const STACK = layerStack({ planes: [{ name: 'out', z: 0.8 }], near: 1, sky: true, fog: false, quiet: true });
const LAMP_WARM = hexToLinear(0xffb46c), COOL = [0.5, 0.66, 1], LAMP_I = 0.34;
const ENV = withUrlEnv(STACK.apply(mergeEnv({
  palette: 'room', loop: T,
  ambient: { near: [0.115, 0.11, 0.145], far: [0.3, 0.3, 0.36] },
  sun: { color: hexToLinear(0xa8c2ff), intensity: 1.5 },
  gi: { sky: [0, 0, 0], emissiveGain: 1.2 },
  dark: 0.96, darkAmbient: 0.04, darkFar: 0,                            // the key reaches the room only where the dark map lets it
  lights: { wobble: 0, dither: 0, breath: 0, penumbra: 0.2, shadowMin: 0.45, soak: 40 },
  bloom: { threshold: 0.92, intensity: 0.7, radius: 6, halo: 0 },
  grade: { dither: 0, ditherFar: 0 },
  toe: [0.012, 0.011, 0.014, 5], actorLight: [0.22, 0.21, 0.2], litClamp: 0.8,
}, keyLight({ azimuth: 140, elevation: 42, caster: 5 }))));
const LIGHTS = [
  { name: 'pendant', x: 45, y: 77, color: LAMP_WARM, intensity: LAMP_I, radius: 88, kind: 'point', important: true, emis: 110 },
  { name: 'desk', x: 174, y: 84, color: LAMP_WARM, intensity: 0.36, radius: 58, kind: 'point', emis: 110 },
];
{
  const o = { fill: ENV.ambient.near, from: 0, to: 1, litClamp: ENV.litClamp };
  const lamp = LAMP_WARM.map((/** @type {number} */ c) => c * LAMP_I * 3), sun = ENV.sun.color.map((/** @type {number} */ c) => c * ENV.sun.intensity * 1.75);
  const dim = lamp.map((/** @type {number} */ c) => c * 0.45), actor = ENV.ambient.near.map((/** @type {number} */ c, /** @type {number} */ i) => c + ENV.actorLight[i]);
  registerPalette('room', fitPalette({ ramps: [WHITE, RED, SHADE,   // of the room's own ramps only the two the garden shows unlit: a lit material never shows its base tones, and they sit between the lit ramps as stray snap targets
    GLOW, ...SAGE_LIT, SILL_LIT, DUSK, GARDEN, FORE, ...PEOPLE_RAMPS, ...(PET ? [PET] : []),
    // each material under a lamp: the tones it really paints (body ± 1 or 2), most steps where a pool lies on a big face
    ...mixRamps([WALL.slice(2, 6)], [lamp], { ...o, steps: 8 }),
    ...mixRamps([FLOOR.slice(3, 8), WOOD.slice(1, 5)], [lamp], { ...o, steps: 6 }),
    ...mixRamps([CLOTH, WHITE, RED, LEAF, RUG].map((r) => r.slice(1)), [lamp], { ...o, steps: 5 }),
    ...mixRamps([WHITE.slice(3, 6)], [lamp.map((/** @type {number} */ c) => c * 1.3)], { ...o, steps: 7 }),                 // paper right beside the pendant
    ...mixRamps([...LIT.soft.map((r) => r.slice(1)), ...(PET ? [PET] : [])], [dim], { ...o, fill: actor, steps: 5 }),   // the two of them: the room's fill plus actorLight
    ...mixRamps([FLOOR.slice(3, 8)], [sun], { ...o, steps: 5 }),
    ...mixRamps([WALL.slice(2, 6), WHITE.slice(2, 6)], [COOL.map((c) => c * 0.6)], { ...o, steps: 4 }),
    // ?shot: the two stand and sit right under the lamps and at the window, where the room's own picture never has them
    ...(SHOT ? [...mixRamps(LIT.bright.map((r) => r.slice(1)), [lamp], { ...o, fill: actor, steps: 5 }),
      ...mixRamps(LIT.dark, [lamp], { ...o, steps: 4 }), ...mixRamps(LIT.skins.map((r) => r.slice(1)), [COOL.map((c) => c * 0.6)], { ...o, fill: actor, steps: 4 })] : []),
  ] }));
}

const UNLIT = { unlit: true }, MATTE = { receive: 1 };
/** how much of the window's light reaches a floor px: the opening sheared along the ray, minus the shadow of its cross */
const sunAt = (/** @type {number} */ x, /** @type {number} */ y) => {
  if (y < PATCH.y0 || y >= PATCH.y1) return 0;
  const u = x - (y - PATCH.y0) * PATCH.shear - PATCH.x0;
  return u >= 0 && u < PATCH.w && !(u >= 21 && u < 24) && !(y >= 136 && y < 138) ? 1 : 0;
};

// tap targets of the page, art px [x, y, w, h]
export const HOT = { camera: [141, 34, 25, 21], calendar: [15, 18, 29, 43], plate: [2, 106, 61, 58], letter: [143, 55, 20, 25], mailbox: [97, 50, 30, 33], envelope: [141, 82, 27, 17], couple: [67, 87, 67, 91] };

function bake() {
  const [gx, gy, gw, gh] = GLASS;
  return bakeScene({ seed: SEED, view: [W, H], size: [W, H], layers: STACK.layers, stages: [
    { name: 'sky', paint(ctx) {                                         // six flat bands, deep blue down to peach, a few stars
      const P = ctx.layers.sky; P.brush({ z: 1, occ: 0, mat: UNLIT });
      for (let i = 0; i < 6; i++) P.rect(gx - 2, gy - 2 + i * 7, gw + 4, i < 5 ? 7 : 40, DUSK[i]);   // 7 px a band: the warm ones stand above the hills
      for (const [x, y] of [[70, 19], [84, 17], [104, 22], [117, 18], [98, 26]]) P.rect(x, y, 1, 1, DUSK[5]);
    } },
    { name: 'out', paint(ctx) {                                         // the garden: a tree, a hedge, the red mailbox on its post
      const P = ctx.layers.out, z = 0.8, shade = { light: KEYDIR, steps: 1 }, m = (/** @type {number[]} */ ramp, /** @type {number} */ body) => ({ ramp, body, light: UNLIT, occ: 0 });
      paintSurface(P, shapePoly([62, 50, 72, 46, 84, 48, 96, 44, 108, 47, 118, 43, 126, 46, 126, 60, 62, 60]), formFlat(), m(GARDEN, 4), { z: z + 0.03 });   // far hills, one hazy tone
      paintSurface(P, shapeRect(73, 44, 4, 36), formRound({ of: 'cylinder', box: [73, 44, 4, 36], light: KEYDIR }), m(GARDEN, 1), { z, shade });
      paintSurface(P, shapeRect(119, 48, 3, 20), formRound({ of: 'cylinder', box: [119, 48, 3, 20], light: KEYDIR }), m(GARDEN, 1), { z, shade });
      for (const [cx, cy, rx, ry] of [[76, 35, 15, 13], [68, 46, 9, 8], [87, 44, 9, 8], [120, 38, 11, 10], [127, 47, 8, 7]]) paintSurface(P, shapeEllipse(cx, cy, rx, ry), formRound({ of: 'sphere', box: [cx - rx, cy - ry, rx * 2, ry * 2], light: KEYDIR, bands: 3 }), m(GARDEN, 1), { z, shade });
      const house = shapePoly([82, 50, 90, 43, 98, 50, 98, 64, 82, 64]);
      paintSurface(P, house, formFlat(), m(GARDEN, 2), { z: z + 0.01 }); P.brush({ z, occ: 0, mat: UNLIT }); P.poly([[80, 51], [90, 42], [100, 51]], GARDEN[1]); P.rect(88, 53, 3, 3, SHADE[2]);
      const hedge = shapePoly([62, 55, 70, 51, 80, 54, 90, 52, 101, 55, 112, 52, 120, 55, 126, 52, 126, 82, 62, 82]);
      paintSurface(P, hedge, formRound({ of: 'cylinderX', box: [62, 49, 64, 36], light: KEYDIR, bands: 3 }), m(GARDEN, 2), { z: z - 0.01, shade });
      // mailbox: a post, a box with a rounded lid, a dark slot, a pale flag
      paintSurface(P, shapeRect(108, 70, 5, 12), formRound({ of: 'cylinder', box: [108, 70, 5, 12], light: KEYDIR }), m(GARDEN, 4), { z: z - 0.02, shade });
      paintSurface(P, shapeRect(100, 60, 21, 11), formBevel(shapeRect(100, 60, 21, 11), { width: 1 }), m(RED, 2), { z: z - 0.03, shade });
      paintSurface(P, shapeOp(shapeEllipse(110.5, 61, 10.5, 7), shapeRect(100, 53, 21, 8), 'and'), formRound({ of: 'cylinderX', box: [100, 54, 21, 14], light: KEYDIR, bands: 3 }), m(RED, 3), { z: z - 0.03, shade });
      P.brush({ z: z - 0.04, occ: 0, mat: UNLIT });
      P.rect(104, 63, 13, 2, RED[0]); P.rect(121, 55, 1, 9, WHITE[2]); P.rect(122, 55, 3, 4, WHITE[4]);
    } },
    { name: 'surface', paint(ctx) {
      const P = ctx.layers.surface;
      /** @param {any} shape @param {any} form @param {number[]} ramp @param {number} body @param {number} z @param {any} [more] */
      const surf = (shape, form, ramp, body, z, more) => paintSurface(P, shape, form, { ramp, body, occ: 0, vary: 0, light: MATTE, ...more }, { z });
      const slab = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number[]} */ ramp, /** @type {number} */ body, /** @type {number} */ z, /** @type {any} */ more) => { const s = shapeRect(x, y, w, h); surf(s, formBevel(s, { width: 1, profile: 'bevel' }), ramp, body, z, more); };
      // the back wall: painted brick with a hole for the window; below it sage boards, a rail and a skirting
      surf(shapeOp(shapeRect(0, 0, W, 86), shapeRect(gx, gy, gw, gh), 'sub'), formFlat({ origin: [0, 0] }), WALL, 3, Z.WALL, { pattern: patternOf('courses', { cell: [15, 7], jitter: 0.12, tall: 0 }), vary: 0.12 });
      surf(shapeRect(0, 86, W, 27), formFlat({ origin: [0, 86] }), SAGE, 3, Z.WALL, { pattern: patternOf('boards', { along: 'v', cell: 9, jitter: 0 }), vary: 0 });
      slab(0, 84, W, 3, SAGE, 4, Z.WALL - 0.004); slab(0, 112, W, 6, SAGE, 2, Z.WALL - 0.004);
      slab(0, 0, W, 6, WOOD, 2, Z.WALL - 0.006);                                               // a beam under the ceiling
      // the floor: oak boards running across, seen in depth; a two-tone rug on it
      const ground = formPlane({ origin: [W / 2, H], pitch: 62, horizon: 44 });
      surf(shapeRect(0, FL, W, H - FL), ground, FLOOR, 5, Z.WALL - 0.002, { pattern: patternOf('boards', { along: 'u', cell: 22, jitter: 0.3 }), vary: 0.08 });
      surf(shapeEllipse(106, 164, 46, 11), ground, RUG, 2, Z.WALL - 0.012); surf(shapeEllipse(106, 164, 40, 8.5), ground, RUG, 3, Z.WALL - 0.022);
      // the window: frame, cross and sill in front of the opening; the rod its curtains hang from
      const fz = Z.WALL - 0.012;
      slab(gx - 3, gy - 3, gw + 6, 3, WHITE, 3, fz); slab(gx - 3, gy, 3, gh, WHITE, 3, fz); slab(gx + gw, gy, 3, gh, WHITE, 3, fz);
      slab(gx + 30, gy, 2, gh, WHITE, 3, fz); slab(gx, gy + 31, gw, 2, WHITE, 3, fz);
      slab(gx - 6, gy + gh, gw + 12, 4, WHITE, 4, fz - 0.012); slab(gx - 4, gy + gh + 4, gw + 8, 1, WHITE, 1, fz);
      slab(47, 8, 94, 2, WOOD, 2, fz); slab(45, 7, 3, 4, WOOD, 1, fz); slab(140, 7, 3, 4, WOOD, 1, fz);
      // calendar: the month of the day, the day marked (as first painted: May 2027, the 29th)
      const cz = Z.WALL - 0.02;
      slab(18, 23, 23, 35, WHITE, 3, cz); P.brush({ z: cz - 0.012, occ: 0, mat: MATTE });   // x 18…: narrow phones cut up to 18 art px off each side
      P.rect(18, 23, 23, 7, RED[2]); P.rect(23, 21, 2, 4, INK[1]); P.rect(34, 21, 2, 4, INK[1]);
      for (let d = 1, i = new Date(YEAR, MONTH - 1, 1).getDay(), n = new Date(YEAR, MONTH, 0).getDate(); d <= n; d++, i++) {
        const c = i % 7, x = 20 + c * 3, y = 33 + ((i / 7) | 0) * 4;
        if (d === DAY) { P.rect(x - 2, y - 1, 5, 4, RED[3]); P.rect(x - 1, y, 2, 2, WHITE[6]); } else P.rect(x, y, 2, 2, c === 0 ? RED[3] : WHITE[1]);
      }
      // the shelf: what the two do together (the camera, as first painted), three books
      const pz = Z.PROP + 0.03;
      slab(142, 52, 40, 3, WOOD, 4, pz); P.brush({ z: pz, occ: 0, mat: MATTE }); P.rect(146, 55, 2, 4, WOOD[1]); P.rect(176, 55, 2, 4, WOOD[1]);
      if (SHOT !== 'camera') {                                                              // in that shot it is in their hands
      if (HOBBY === 'camera') {
      slab(144, 41, 19, 11, INK, 1, pz - 0.012); P.brush({ z: pz - 0.024, occ: 0, mat: MATTE });
      P.rect(144, 40, 19, 2, INK[4]); P.rect(149, 37, 7, 3, INK[2]); P.rect(159, 44, 2, 2, RED[3]); P.rect(145, 38, 3, 2, INK[3]);
      P.disc(153, 47, 4, INK[4]); P.disc(153, 47, 3, INK[0]); P.rect(151, 45, 2, 2, JEANS[4]);
      } else if (HOBBY === 'game') {                                                          // a console standing, two pads leaning on it
        slab(145, 39, 6, 13, WHITE, 4, pz - 0.012); P.brush({ z: pz - 0.024, occ: 0, mat: MATTE }); P.rect(147, 41, 2, 1, JEANS[4]); P.rect(147, 49, 2, 1, WHITE[1]);
        for (const [x, y, c] of [[152, 46, RED[3]], [156, 44, JEANS[3]]]) { P.rect(x, y, 8, 6, INK[1]); P.rect(x, y, 8, 1, INK[3]); P.rect(x + 1, y + 2, 2, 2, INK[4]); P.rect(x + 5, y + 2, 2, 2, c); }
      } else if (HOBBY === 'coffee') {                                                        // a kettle with its handle and spout, two cups
        slab(145, 42, 9, 10, WHITE, 3, pz - 0.012); P.brush({ z: pz - 0.024, occ: 0, mat: MATTE });
        P.rect(147, 40, 5, 2, WHITE[5]); P.rect(149, 39, 1, 1, INK[1]); P.rect(154, 45, 2, 1, WHITE[4]); P.rect(155, 43, 1, 2, WHITE[4]); P.rect(143, 44, 2, 1, INK[1]); P.rect(143, 44, 1, 5, INK[1]); P.rect(143, 48, 2, 1, INK[1]);
        for (const [x, c] of [[157, RED[3]], [161, CLOTH[4]]]) { P.rect(x, 48, 3, 4, c); P.rect(x, 48, 3, 1, WOOD[1]); }
      } else if (HOBBY === 'book') {                                                          // a pile lying flat, one more open on top
        slab(145, 49, 16, 3, RED, 2, pz - 0.012); slab(146, 46, 15, 3, CLOTH, 3, pz - 0.012); slab(145, 43, 14, 3, SAGE, 4, pz - 0.012); P.brush({ z: pz - 0.024, occ: 0, mat: MATTE });
        P.rect(145, 50, 1, 1, WHITE[5]); P.rect(146, 47, 1, 1, WHITE[5]); P.rect(147, 40, 12, 3, WHITE[5]); P.rect(152, 40, 1, 3, WHITE[2]); P.rect(148, 41, 3, 1, WHITE[2]); P.rect(154, 41, 4, 1, WHITE[2]);
      } else {                                                                                // guitar: a small one standing against the wall
        P.brush({ z: pz - 0.012, occ: 0, mat: MATTE }); P.rect(152, 27, 3, 14, WOOD[1]); P.rect(151, 24, 5, 4, WOOD[2]); P.rect(153, 28, 1, 20, WHITE[4]);
        P.ellipse(153.5, 41.5, 4.5, 3.5, WOOD[4]); P.ellipse(153.5, 47, 6.5, 5, WOOD[4]); P.disc(153.5, 44.5, 1.5, INK[0]); P.rect(151, 49, 5, 1, WOOD[1]);
      }
      }
      slab(165, 43, 4, 9, CLOTH, 2, pz - 0.012); slab(169, 45, 3, 7, RED, 2, pz - 0.012); slab(172, 42, 4, 10, SAGE, 4, pz - 0.012);
      // the letter, pinned
      slab(146, 58, 14, 19, WHITE, 5, cz); P.brush({ z: cz - 0.012, occ: 0, mat: MATTE });
      P.rect(148, 62, 9, 1, WHITE[1]); P.rect(148, 65, 10, 1, WHITE[1]); P.rect(148, 68, 7, 1, WHITE[1]);
      P.rect(148, 71, 9, 1, WHITE[1]); P.rect(152, 74, 6, 1, RED[3]);
      P.rect(152, 57, 2, 2, RED[2]);
      // the desk: a top, a drawer front, a leg; on it the envelope and the lamp
      const dz = Z.PROP + 0.01;
      slab(140, 100, 44, 23, WOOD, 2, dz, { occ: OCC_CAST }); slab(144, 103, 36, 11, WOOD, 3, dz - 0.012, { occ: OCC_CAST }); slab(138, 97, 46, 3, WOOD, 4, dz - 0.024);
      P.brush({ z: dz - 0.024, occ: OCC_CAST, mat: MATTE }); P.rect(160, 107, 4, 2, SHADE[1]); P.brush({ occ: 0 }); P.rect(141, 123, 3, 6, WOOD[1]); P.rect(180, 123, 3, 6, WOOD[1]);
      if (SHOT !== 'envelope') {                                                            // in that shot they hold it
      slab(144, 84, 21, 13, WHITE, 4, dz - 0.036); P.brush({ z: dz - 0.048, occ: 0, mat: MATTE });
      P.poly([[145, 85], [163, 85], [154, 92]], WHITE[2]);
      P.rect(152, 90, 2, 1, RED[2]); P.rect(155, 90, 2, 1, RED[2]); P.rect(152, 91, 5, 1, RED[2]); P.rect(153, 92, 3, 1, RED[2]); P.rect(154, 93, 1, 1, RED[2]);
      }
      P.brush({ z: dz - 0.048, occ: 0, mat: MATTE });
      P.rect(170, 95, 9, 2, WOOD[1]); P.rect(174, 80, 1, 15, WOOD[1]);
      paintSurface(P, shapePoly([170, 72, 178, 72, 181, 80, 167, 80]), formRound({ of: 'cylinder', box: [167, 72, 14, 8], light: KEYDIR }), { ramp: SHADE, body: 2, emis: 110, occ: 0 }, { z: dz - 0.048 });
      // the pendant over the table: a cord, a shade, its bulb
            paintSurface(P, shapePoly([41, 62, 50, 62, 55, 72, 36, 72]), formRound({ of: 'cylinder', box: [36, 62, 19, 10], light: KEYDIR }), { ramp: SHADE, body: 2, emis: 110, occ: 0 }, { z: Z.PROP - 0.02 });
      P.brush({ z: Z.PROP - 0.022, occ: 0, emis: 130 }); P.rect(43, 72, 5, 2, SHADE[4]); P.brush({ emis: 0 });
      // the table: a cloth falling in pleats from a round top; two plates and a small vase
      const tz = Z.PROP, SOLID = { occ: OCC_CAST };            // marks over the table take its occ: an occ-0 mark is a slot a lamp shines through
      P.brush({ z: tz + 0.01, occ: 0, mat: MATTE }); P.rect(10, 152, 3, 10, WOOD[1]); P.rect(51, 152, 3, 10, WOOD[1]);
      const skirt = shapeOp(shapePoly([4, 130, 60, 130, 58, 155, 6, 155]), shapeEllipse(32, 130, 28, 7), 'or');
      surf(skirt, formRidged(formRound({ of: 'cylinder', box: [4, 123, 56, 32], light: KEYDIR }), { along: 'v', period: 9, profile: 'round' }), CLOTH, 2, tz, { occ: OCC_CAST });
      surf(shapeEllipse(32, 130, 28, 7), formPlane({ origin: [32, 130], pitch: 70 }), CLOTH, 4, tz - 0.03, SOLID);
      for (const [x, y] of [[20, 130], [44, 131]]) {
        surf(shapeEllipse(x, y, 9, 3.5), formPlane({ origin: [x, y], pitch: 70 }), WHITE, 3, tz - 0.042, SOLID); surf(shapeEllipse(x, y - 0.5, 7, 2.5), formPlane({ origin: [x, y], pitch: 70 }), WHITE, 5, tz - 0.054, SOLID);
        P.brush({ z: tz - 0.066, occ: OCC_CAST, mat: MATTE }); P.rect(x - 4, y - 1, 3, 2, RED[3]); P.rect(x - 1, y - 2, 4, 2, SHADE[2]); P.rect(x + 1, y, 3, 1, LEAF[3]);
      }
      surf(shapeRect(30, 120, 4, 7), formRound({ of: 'cylinder', box: [30, 120, 4, 7], light: KEYDIR }), WHITE, 4, tz - 0.054);
      P.brush({ z: tz - 0.066, occ: 0, mat: MATTE }); P.rect(32, 114, 1, 6, LEAF[2]); P.rect(29, 112, 3, 3, RED[3]); P.rect(33, 110, 3, 3, RED[4]); P.rect(31, 108, 2, 2, RED[3]); P.rect(28, 117, 3, 2, LEAF[3]);
      bakeOcclusion(P, { reach: 2, contact: 0.7, crevice: 0, levels: 1 });
      P.brush({ z: Z.PROP - 0.02, occ: 0, mat: UNLIT }); P.rect(45, 6, 1, 56, INK[0]);         // the cord, after the contact shade and in one unlit tone: a 1 px line that every light band and shade step would cut into single px
    } },
    { name: 'fore', paint(ctx) {                                        // big leaves from a pot below the frame: unlit ink, two tones a leaf
      const P = ctx.layers.fore, z = STACK.layers.find((/** @type {any} */ l) => l.name === 'fore')?.z ?? 0.2;
      P.brush({ z, occ: 0, mat: UNLIT });
      for (const [cx, cy, rx, ry, a] of [[1, 145, 17, 6, -1.22], [8, 158, 22, 8, -1.2], [24, 170, 24, 9, -0.6], [44, 181, 22, 8, -0.1], [3, 178, 17, 8, -0.35], [184, 151, 17, 6, -1.95], [178, 167, 21, 8, -2.0], [160, 180, 22, 7.5, -2.9], [66, 185, 20, 7, -0.45], [130, 186, 19, 7, -2.7]]) {
        P.ellipseRot(cx, cy, rx, ry, a, FORE[1]);
        P.ellipseRot(cx + Math.sin(a) * ry * 0.45, cy - Math.cos(a) * ry * 0.45, rx * 0.86, ry * 0.42, a, FORE[2]);
      }
      for (const [x, len, ph] of [[156, 24, 0], [167, 36, 1], [178, 27, 0]]) {                  // a trailing plant hung above the frame
        P.rect(x, 0, 1, len, FORE[0]);
        for (let y = 5 + ph * 3, k = ph; y < len + 2; y += 6, k++) { const sx = k % 2 ? 1 : -1; P.ellipse(x + sx * 4, y, 4, 2.5, FORE[1]); P.rect(x + sx * 4 - 2, y - 2, 4, 1, FORE[2]); }
      }
    } },
  ] });
}

/** @param {any} baked @param {any} events */
function createWorld(baked, events) {
  const wind = createWind({ x: S.len(8), gust: S.len(10), seed: SEED, loop: T });
  const life = createLife({ wind, events, view: [W, H], seed: SEED, loop: T, layers: STACK });
  const air = life.add(createField('wind', { amp: S.len(3) }));
  life.add(createWarp({ layer: baked.buffers.out, name: 'out', plane: STACK.planes[0], x: 60, y: 20, w: 36, h: 34, field: air, pin: 'bottom', amp: 2, gain: 2.4 }));   // the trees' crowns
  life.add(createWarp({ layer: baked.buffers.out, name: 'out', plane: STACK.planes[0], x: 106, y: 26, w: 22, h: 28, field: air, pin: 'bottom', amp: 2, gain: 2.4 }));
  life.add(createWarp({ layer: baked.buffers.out, name: 'out', plane: STACK.planes[0], x: 62, y: 48, w: 36, h: 12, field: air, pin: 'bottom', amp: 1, gain: 2 }));   // the hedge's top, left of the mailbox
  life.add(createWarp({ layer: baked.buffers.fore, name: 'fore', x: 0, y: 124, w: 90, h: 60, field: air, pin: 'bottom', amp: 2 }));
  life.add(createWarp({ layer: baked.buffers.fore, name: 'fore', x: 110, y: 128, w: 74, h: 56, field: air, pin: 'bottom', amp: 2 }));
  for (const [x, w, period, seed] of [[48, 14, 7, 0], [126, 13, 6.5, 3]])                                // the two drapes, pinned on the rod
    life.add(createWarp({ layer: baked.buffers.surface, name: 'surface', art: drape(w, 79, period, seed), x, y: 10, field: air, pin: 'top', amp: 2, gain: 1.4 }));
  life.add(createWarp({ layer: baked.buffers.fore, name: 'fore', x: 146, y: 0, w: 38, h: 40, field: air, pin: 'top', amp: 2 }));
  return { life };
}

/** a drape: pleats as ridges for the light, a hem that steps with the folds @param {number} w @param {number} h @param {number} period @param {number} seed */
function drape(w, h, period, seed) {
  const art = createSprite(w, h, { z: Z.PROP + 0.04, occ: 0 }), hem = [];
  for (let x = 0; x <= w; x++) hem.push(x, h - 1 - (Math.floor((x + seed) / period) % 2) * 2);
  const shape = shapePoly([0, 0, ...hem, w, 0]);
  paintSurface(art, shape, formRidged(formFlat({ origin: [seed, 0] }), { along: 'v', period, profile: 'round' }), { ramp: CLOTH, body: 2, occ: 0, vary: 0, light: MATTE }, { z: Z.PROP + 0.04 });
  return art;
}


// ---- ?shot=<id>: one loop per frame of the page, the two doing that object's thing. The page's print is cut from t = 0,
// so every loop starts on its photo moment. Poses are the rig's own (people.js is not touched); what they hold is painted
// from rects in the room's ramps at the hand joints.
const S_HELD = makeStyle({ z: Z.ACTOR - 0.008, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });   // held things: in front of the figure, still in the actor band
const ZB = Z.PROP + 0.022;                                                  // behind the table (its legs are at PROP + 0.01), in front of the drapes (PROP + 0.04)
const S_BACK = makeStyle({ z: ZB - 0.008, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
const S_UNDER = makeStyle({ z: Z.ACTOR + 0.004, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });   // lying on furniture, behind the figure
const S_GLINT = makeStyle({ z: Z.ACTOR - 0.012, occ: 0, emis: 255, emisGI: 0, outline: null, shade: 'flat' });
const FRONT_L = VIEWS.front + 0.001;   // the front view mirrored: the rig's top-drawn hand (0) on the screen's right
/** 1 while t is in [a, b) (b may run past the loop's end), 0.5 for the three frames before and after it, else 0 */
const hold = (/** @type {number} */ t, /** @type {number} */ a, /** @type {number} */ b) => { const u = (((t - a) % T) + T) % T, len = b - a; return u < len - 1e-6 ? 1 : u >= T - 0.12 - 1e-6 || u < len + 0.12 - 1e-6 ? 0.5 : 0; };
const mix = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ k) => a + (b - a) * k;

/** @param {any} bride @param {any} groom */
function createStage(bride, groom) {
  const A = [0, 0];
  /** reset one of them into a view; breath and blinks run in every shot @param {any} R @param {number} t @param {number} yaw */
  const pose = (R, t, yaw) => {
    const p = R.pose, b = R === bride; rest(R);
    p.legs = 'stand'; p.yaw = yaw; p.turn = Math.cos(yaw) < 0 ? -1 : 1; p.bow = 0; p.nod = 0; p.look = 0; p.lean = 0; p.crouch = 0; p.feet.fill(NaN);
    const q = Math.abs(Math.cos(yaw)), u = R.J.hz * 0.42;
    if (q > 0.3 && q < 0.9) { p.feet[0] = -u; p.feet[1] = 0; p.feet[2] = u; p.feet[3] = 0; }   // three-quarter: the rig's two feet land on one column; half a step apart they stand as wide as from the front
    p.breath = loopSway(t, T, 2, b ? 0 : 0.5); p.blink = !b && Math.sin(yaw) >= 0.9 ? 0 : loopBlink(t, T, b ? 3 : 5, 2); R.sway = b ? loopSway(t, T, 1, 0.2) : 0;   // from the front the rig draws his shut eyes without the spectacle rims: there he does not blink
    return p;
  };
  /** a hand target: u forward and z across in px, v in px above the shoulder line @param {any} R @param {number} i @param {number} u @param {number} v @param {number} z */
  const hand = (R, i, u, v, z) => { R.pose.hands[2 * i] = u; R.pose.hands[2 * i + 1] = R.dims.shV + v; R.pose.handsZ[i] = z; };
  /** build and draw at the feet (x, y), a contact shade under them @param {any} r @param {any} R @param {number} x @param {number} y @param {number} [z] @param {boolean} [shade] */
  const put = (r, R, x, y, z = Z.ACTOR, shade = true) => { R.build(); if (shade) contactShadow(r.fx, x, y, 30, z + 0.004, 0, 0.4, 2, 0x140e0c, true); drawPerson(r, R, x, y, z); };
  /** where hand i is on screen after put() @param {any} R @param {number} i @param {number} x @param {number} y @returns {[number, number]} */
  const grip = (R, i, x, y) => { const J = R.J, z = R.pose.handsZ[i]; R.fig.z(z === z ? z : i ? -J.sz : J.sz); R.at(J.handU[i], J.handV[i], A); R.fig.z(0); return [x + Math.round(A[0]), y + Math.round(A[1])]; };
  /** the gift envelope, its top-left at (x, y): 17 × 11, a flap, a red heart seal @param {any} b @param {number} x @param {number} y */
  const envelope = (b, x, y) => {
    b.rect(x, y, 17, 11, WHITE[4]); b.rect(x, y + 10, 17, 1, WHITE[2]); b.tri(x + 1, y + 1, x + 16, y + 1, x + 8.5, y + 7, WHITE[2]);
    b.rect(x + 6, y + 4, 2, 1, RED[2]); b.rect(x + 9, y + 4, 2, 1, RED[2]); b.rect(x + 6, y + 5, 5, 2, RED[2]); b.rect(x + 7, y + 7, 3, 1, RED[2]);
  };
  /** a sheet of letter paper, 9 × 11, three written lines @param {any} b @param {number} x @param {number} y @param {number} [lines] */
  const sheet = (b, x, y, lines = 3) => { b.rect(x, y, 9, 11, WHITE[5]); for (let i = 0; i < lines; i++) b.rect(x + 2, y + 2 + i * 3, i === 2 ? 3 : 5, 1, WHITE[1]); };

  return /** @type {Record<string, (r: any, t: number) => void>} */ ({
    // the envelope in both their hands, facing us; twice they bow their thanks
    envelope(r, t) {
      const k = Math.max(hold(t, 1.44, 2.4), hold(t, 3.84, 4.8)), ey = FEET - 47;
      for (const [R, x, yaw, i, z] of /** @type {[any, number, number, number, number][]} */ ([[bride, 87, FRONT_L, 0, -5], [groom, 112, VIEWS.front, 0, 6]])) {
        const p = pose(R, t, yaw); p.bow = 0.5 * k; p.nod = 0.2 * k; if (k === 1 && R === bride) p.blink = 1;
        hand(R, i, 6, -14, z); put(r, R, x, FEET);
      }
      r.batch.style(S_HELD); envelope(r.batch, 91, ey);
    },
    // he has the camera at his eye, she waves into it; the lens glints at each shutter, and he ducks once for another angle
    camera(r, t) {
      const d = groom.dims, w = hold(t, 4.92, 8.4), duck = hold(t, 2.64, 3.84);
      {
        const p = pose(bride, t, VIEWS.front);
        if (w === 1) wave(bride, Math.floor(t / 0.3) % 2 ? -1 : 1); else if (w) { p.hands[0] = FIG_H * 0.06; p.hands[1] = bride.dims.shV - 0.04 * FIG_H; p.handsZ[0] = bride.dims.sw * 1.9; }
        put(r, bride, 68, FEET);
      }
      {
        const p = pose(groom, t, VIEWS.sideLeft);
        p.feet[0] = 0.13 * FIG_H; p.feet[1] = 0; p.feet[2] = -0.1 * FIG_H; p.feet[3] = 0;                   // a braced stride: in profile the rig's standing knees read as a squat
        p.crouch = 4 * duck; aim(groom); put(r, groom, 124, FEET);
        if ((t >= 1.2 && t < 1.28) || (t >= 4.2 && t < 4.28)) { groom.at(groom.J.headU + d.headR * 0.95 + 0.05 * FIG_H, groom.J.headV - d.headR * 0.1, A); r.batch.style(S_GLINT); r.batch.rect(124 + Math.round(A[0]) - 1, FEET + Math.round(A[1]) - 1, 2, 2, 0xffffff); }
      }
    },
    // a pad each in both hands, thumbs going; she wins a round and throws an arm up while he hangs his head, then the other way round
    game(r, t) {
      const win = [hold(t, 1.2, 2.4), hold(t, 3.6, 4.8)], mash = Math.floor(t / 0.12) % 2;
      for (const [R, x, yaw, i] of /** @type {[any, number, number, number][]} */ ([[bride, 84, VIEWS.front, 0], [groom, 115, FRONT_L, 1]])) {   // each one's hand 0 on the outside: that arm goes up
        const p = pose(R, t, yaw), up = win[i], lost = win[1 - i]; p.nod = 0.22 * lost; if (lost === 1) p.blink = 1;
        hand(R, 0, 7, -9 - (mash ^ i), 4); hand(R, 1, 7, -9 - (1 - (mash ^ i)), -4);
        if (up === 1) wave(R, Math.floor(t / 0.3) % 2 ? -1 : 1);
        put(r, R, x, FEET);
        const a = grip(R, 0, x, FEET), c = grip(R, 1, x, FEET), gx = (up === 1 ? c[0] : (a[0] + c[0]) >> 1) - 5, gy = (up === 1 ? c[1] : Math.min(a[1], c[1])) - 3;
        r.batch.style(S_HELD); r.batch.rect(gx, gy, 11, 6, INK[1]); r.batch.rect(gx, gy, 11, 1, INK[3]); r.batch.rect(gx + 2, gy + 2, 2, 2, INK[4]); r.batch.rect(gx + 7, gy + 2, 2, 2, i ? JEANS[3] : RED[3]);
      }
    },
    // a cup each: they touch them together, then drink in turn
    coffee(r, t) {
      const sip = [hold(t, 1.44, 2.4), hold(t, 3.84, 4.8)], toast = hold(t, 0, 0.84) + hold(t, 3.0, 3.36);
      for (const [R, x, yaw, i, z] of /** @type {[any, number, number, number, number][]} */ ([[bride, 86, FRONT_L, 0, 1], [groom, 113, VIEWS.front, 1, -1]])) {   // each one's hand 0 is the inner one; z = which way the cup's handle points
        const k = sip[i], p = pose(R, t, yaw); p.nod = -0.1 * k; if (k === 1) p.blink = 1;
        hand(R, 0, 6, mix(mix(-9, -4, toast), 1, k), mix(mix(7, 11, toast), 3, k)); put(r, R, x, FEET);
        const [hx, hy] = grip(R, 0, x, FEET), mx = hx - 3 + z;
        r.batch.style(S_HELD); r.batch.rect(mx, hy - 5, 6, 7, i ? CLOTH[4] : RED[3]); r.batch.rect(mx, hy - 5, 6, 1, WHITE[5]); r.batch.rect(mx + 1, hy - 5, 4, 1, WOOD[1]);
        if (!k && !toast) r.batch.rect(mx + 2 + Math.floor(t / 0.48 + i) % 2, hy - 8 - Math.floor(t / 0.48 + i) % 2, 1, 2, WHITE[4]);   // steam
      }
    },
    // each with an open book; heads down, a page turned now and then, and once he leans over to see what she is reading
    book(r, t) {
      const peek = hold(t, 2.64, 3.84), turn = Math.floor(t / 1.5) % 2;
      for (const [R, x, yaw, i] of /** @type {[any, number, number, number][]} */ ([[bride, 84, FRONT_L, 0], [groom, 114, VIEWS.front, 1]])) {
        const p = pose(R, t, i ? mix(VIEWS.front, VIEWS.threeQuarterLeft, peek === 1 ? 1 : 0) : yaw); p.nod = i && peek ? 0.05 : 0.2; p.lean = i ? 0.05 * peek : 0;
        hand(R, 0, 8, -11, 5); hand(R, 1, 8, -11, -5); put(r, R, x, FEET);
        const a = grip(R, 0, x, FEET), c = grip(R, 1, x, FEET), bx = ((a[0] + c[0]) >> 1) - 7, by = Math.min(a[1], c[1]) - 8;
        r.batch.style(S_HELD); r.batch.rect(bx, by, 15, 10, i ? CLOTH[2] : RED[2]); r.batch.rect(bx + 1, by, 13, 9, WHITE[5]); r.batch.rect(bx + 7, by, 1, 9, WHITE[2]);
        for (let l = 0; l < 3; l++) { r.batch.rect(bx + 2, by + 2 + l * 2, 4, 1, WHITE[2]); r.batch.rect(bx + 9, by + 2 + l * 2, l === 2 && (turn ^ i) ? 2 : 4, 1, WHITE[2]); }
      }
    },
    // he plays, she claps along beside him
    guitar(r, t) {
      const beat = Math.floor(t / 0.3) % 2, joy = hold(t, 1.2, 2.4) + hold(t, 3.6, 4.8);
      {
        const x = 82, p = pose(bride, t, VIEWS.threeQuarter); p.nod = beat ? 0.06 : 0;
        hand(bride, 0, 8, mix(-9, -6, beat), joy ? 2 : 4); hand(bride, 1, 8, mix(-9, -6, beat), joy ? -2 : -4); put(r, bride, x, FEET);
      }
      {
        const x = 116, p = pose(groom, t, VIEWS.front); p.nod = 0.12; p.lean = 0.02 * (beat ? 1 : -1);
        hand(groom, 0, 5, -5, 16); hand(groom, 1, 7, -15 + beat * 2, -3); put(r, groom, x, FEET);
        const a = grip(groom, 0, x, FEET), c = grip(groom, 1, x, FEET), bx = c[0] - 1, by = c[1] + 1 - beat * 2;
        r.batch.style(S_HELD);
        r.batch.line(bx - 4, by - 2, a[0], a[1] - 1, 3, WOOD[1]); r.batch.rect(a[0] - 3, a[1] - 4, 4, 5, WOOD[2]);                    // the neck, up to his other hand; the head past it
        r.batch.ellipse(bx - 4, by - 2, 5, 4.5, 0, WOOD[4]); r.batch.ellipse(bx + 2, by + 1, 7.5, 6.5, 0, WOOD[4]); r.batch.circle(bx - 1, by - 1, 2, INK[0]);
        r.batch.line(bx + 4, by + 2, a[0], a[1] - 1, 1, WHITE[4]); r.batch.rect(bx + 3, by + 1, 2, 4, WOOD[1]);                        // a string, the bridge
        r.batch.rect(c[0] - 1, c[1] - 1, 3, 3, groom.ramps.skin[2]);                                                                  // his strumming hand, over the body
      }
    },
    // behind the table, a spoon each held up in a fist; they take a bite in turn
    plate(r, t) {
      const Y = 156, bite = [hold(t, 1.2, 2.04), hold(t, 3.6, 4.44)];
      for (const [R, x, i] of /** @type {[any, number, number][]} */ ([[bride, 21, 0], [groom, 48, 1]])) {
        const k = bite[i], p = pose(R, t, FRONT_L); p.legs = 'none'; p.nod = 0.12 * k;
        hand(R, 0, 6, mix(-13, -5, k), mix(5, 2, k)); put(r, R, x, Y, ZB, false);                                        // the fist at the table's edge in front of the chest (the vase stands at x 28…36), up to the chin for a bite
        const [hx, hy] = grip(R, 0, x, Y); r.batch.style(S_BACK);
        r.batch.rect(hx - 1, hy - 9, 2, 9, WHITE[4]); r.batch.rect(hx - 2, hy - 13, 4, 5, WHITE[6]); r.batch.rect(hx - 1, hy - 12, 2, 2, WHITE[3]);         // the spoon, upright in the fist
      }
    },
    // she is at the desk, her pen going on a sheet; he holds his finished one to his chest and peeks at hers
    letter(r, t) {
      const peek = hold(t, 2.64, 3.84), wr = peek ? 0 : [0, 1, 2, 3, 1][Math.floor(t / 0.12) % 5];
      {
        const x = 127, y = 133, p = pose(bride, t, VIEWS.threeQuarter); p.bow = 0.06; p.nod = peek === 1 ? -0.08 : 0.03;   // a small lean only: bowed further, her chin sinks into the V of her collar
        r.batch.style(S_UNDER); r.batch.quad(138, 92, 153, 92, 151, 99, 136, 99, CLOTH[6]); r.batch.rect(140, 94, 9, 1, CLOTH[2]); r.batch.rect(139, 96, 7, 1, CLOTH[2]);                                      // her sheet on the desk
        hand(bride, 0, 17 + wr, -10, -4); put(r, bride, x, y);
        const [hx, hy] = grip(bride, 0, x, y); r.batch.style(S_HELD); r.batch.line(hx + 3, hy + 3, hx - 1, hy - 7, 2, INK[1]);
      }
      {
        const x = 97, y = 141, p = pose(groom, t, VIEWS.threeQuarter); p.nod = peek ? 0 : 0.18; p.lean = 0.05 * peek;
        hand(groom, 0, 9, -12, 5); hand(groom, 1, 9, -12, -5); put(r, groom, x, y);
        const a = grip(groom, 0, x, y), c = grip(groom, 1, x, y); r.batch.style(S_HELD); sheet(r.batch, ((a[0] + c[0]) >> 1) - 4, Math.min(a[1], c[1]) - 10);
      }
    },
    // he faces us with an arm straight up at the marked day, she claps her hands together at it
    calendar(r, t) {
      const tap = [0, 0, 2, 0, 2, 0, 0, 0, 0, 0][Math.floor(t / 0.3) % 10], joy = hold(t, 1.2, 1.68) + hold(t, 2.16, 2.64) + hold(t, 4.2, 4.68);
      {
        const x = 76, y = 124; pose(groom, t, VIEWS.front);
        hand(groom, 0, 3, 21 + tap, 25 + tap); put(r, groom, x, y);                                              // out of reach, so the arm is straight; the fist stops right of the lamp's cord (x 45) and above its shade
      }
      {
        const x = 103, y = 124, p = pose(bride, t, VIEWS.threeQuarterLeft); p.nod = joy === 1 ? 0.1 : 0;
        hand(bride, 0, 8, mix(-8, -5, joy), 4); hand(bride, 1, 8, mix(-8, -5, joy), -4); put(r, bride, x, y);
      }
    },
    // inside, either side of the window, turned to the mailbox: she points at it, he has their reply ready in both hands
    mailbox(r, t) {
      const jab = [0, 0, 2, 0, 2, 0, 0, 0, 0, 0][Math.floor(t / 0.3) % 10], down = hold(t, 3.0, 4.2);
      {
        const x = 78, y = 136; pose(bride, t, VIEWS.threeQuarter);
        hand(bride, 1, 14 + jab, 6, NaN); put(r, bride, x, y);
        const [hx, hy] = grip(bride, 1, x, y); r.batch.style(S_HELD); r.batch.rect(hx + 3, hy - 5, 3, 2, bride.ramps.skin[2]);    // a finger toward the mailbox
      }
      {
        const x = 150, y = 136, p = pose(groom, t, VIEWS.threeQuarterLeft); p.nod = 0.2 * down;
        hand(groom, 0, 9, -13, 5); hand(groom, 1, 9, -13, -5); put(r, groom, x, y);
        const a = grip(groom, 0, x, y), c = grip(groom, 1, x, y); r.batch.style(S_HELD); envelope(r.batch, ((a[0] + c[0]) >> 1) - 8, Math.min(a[1], c[1]) - 10);
      }
    },
  });
}

// ---- the pet: sits on the floor right of the rug in every picture, a spot none of the shots stands on. One px map a kind
// (o outline · d shade · b coat · l pale · e eye · n nose · t tongue or inner ear), drawn row by row in runs.
const PETS = /** @type {Record<string, { rows: string[], tail: string[][], ear?: number }>} */ ({
  cat: { rows: [
    '.oo.......oo...',
    'obto.....otbo..',
    'obbboooooobbo..',
    'obbbbbbbbbbbo..',
    'obbebbbbbebbo..',
    'obbebbnbbebbo..',
    'olbbbbbbbbblo..',
    '.ollbbbbbllo...',
    '..obbbbbbbo....',
    '.obbbblbbbbo...',
    '.obbbllllbbbo..',
    'obbbllllllbbo..',
    'obbbllllllbbo..',
    'obdbblllbbdbo..',
    'obdbbobobbdbo..',
    '.ooooo.ooooo...',
  ], tail: [['............ooo', '...........obbo', '..........obbo.'], ['...............', '............oo.', '..........obbbo']] },   // rows 12…14, two beats
  dog: { rows: [
    '..ooooooooo....',
    '.odbbbbbbbdo...',
    'oddbbbbbbbddo..',
    'oddbbbbbbbddo..',
    'oddebbbbbeddo..',
    'oddebbbbbeddo..',
    'oddbblnllbddo..',
    '.oobllllllboo..',
    '..obbltllbbo...',
    '.obbbbtbbbbo...',
    '.obbbllllbbbo..',
    'obbbllllllbbo..',
    'obbbllllllbbo..',
    'obdbblllbbdbo..',
    'obdbbobobbdbo..',
    '.ooooo.ooooo...',
  ], tail: [['............oo.', '...........obbo', '...........obo.'], ['...........oo..', '...........obo.', '...........obo.']] },
});
const PET_X = 146, PET_Y = 161, S_PET = makeStyle({ z: Z.ACTOR - 0.004, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
/** @param {any} r @param {number} t */
function drawPet(r, t) {
  if (!PET) return;
  const kind = PETS[ROOM.pet], wag = Math.floor(t / (ROOM.pet === 'dog' ? 0.24 : 0.96)) % 2, shut = loopBlink(t, T, 11, 2);
  const key = /** @type {Record<string, number>} */ ({ o: PET[0], d: PET[1], b: PET[2], l: PET[3], e: shut ? PET[1] : INK[0], n: ROOM.petColor === 'black' ? PET[3] : INK[1], t: RED[4] });
  const rows = kind.rows.map((row, y) => { const tl = kind.tail[wag][y - 12]; return tl ? [...row].map((ch, x) => tl[x] !== '.' ? tl[x] : ch).join('') : row; });
  contactShadow(r.fx, PET_X + 6, PET_Y, 18, Z.ACTOR, 0, 0.4, 2, 0x140e0c, true);
  r.batch.style(S_PET);
  rows.forEach((row, y) => { for (let x = 0, x0 = 0; x <= row.length; x++) if (x === row.length || row[x] !== row[x0]) { if (row[x0] !== '.') r.batch.rect(PET_X + x0, PET_Y - rows.length + y, x - x0, 1, key[row[x0]]); x0 = x; } });
}

/** @type {ReturnType<typeof createWorld>} */ let WORLD;
/** @param {any} app */
const scene = (app) => {
  const bride = createPerson('bride', { H: FIG_H, light: KEYDIR, shadow: false, name: 'bride', camera: false });
  const groom = createPerson('groom', { H: FIG_H, light: KEYDIR, shadow: false, name: 'groom', camera: !['plate', 'letter', 'envelope', 'mailbox'].includes(SHOT ?? '') && !(SHOT === 'camera' && HOBBY !== 'camera') });   // no strap camera where his hands are busy at the chest
  const stage = SHOT ? createStage(bride, groom)[SHOT === 'camera' ? HOBBY : SHOT] : null;   // the 'camera' cut is the cut of what they do together
  const step = (/** @type {number} */ dt) => WORLD.life.update(dt, sc.camera);
  const sc = {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = bake();
      app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('room'); app.setLayers(baked);
      const map = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) map[y * W + x] = sunAt(x, y) ? 0 : 255;
      app.renderer.setDarkMap(W, H, map, { x: 0, y: 0, tile: 1 });
      WORLD = createWorld(baked, app.events); step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { WORLD.life.reset(); for (let i = 0, n = Math.round(t / STEP); i < n; i++) step(STEP); step(0); },
    /** @param {any} r */
    render(r) {
      const t = ((r.time % T) + T) % T;
      WORLD.life.draw(r.batch, 0, r.camera); WORLD.life.draw(r.batch, 1); WORLD.life.drawFx(r.fx); WORLD.life.lights(r);
      // the lamps breathe: four levels up and down, one second each, so every pool edge moves in a held step
      const swell = 1 + 0.012 * [0, 1, 2, 3, 2, 1][Math.floor(t) % 6];
      for (const l of LIGHTS) r.addLight({ ...l, intensity: l.intensity * swell });
      addAreaLight(r, { shape: 'rect', x: GLASS[0] + 14, y: GLASS[1], w: GLASS[2] - 14, h: GLASS[3], edges: 'b', offset: 3, color: COOL, intensity: 0.17, radius: 36 });   // the window's bounce: kept off the pendant's side, where the two lights would run between two ramps
      // contact shade on the floor: under the table and under each of them
      contactShadow(r.fx, 32, 160, 54, Z.PROP + 0.02, 0, 0.4, 2, 0x140e0c, true);
      drawPet(r, t);
      if (stage) return stage(r, t);
      // the bride faces us and waves once; the groom, half turned to her, lifts the camera off his chest and looks down at it
      {
        const p = bride.pose; rest(bride);
        p.legs = 'stand'; p.yaw = VIEWS.front; p.turn = 1; p.breath = loopSway(t, T, 2, 0); p.blink = loopBlink(t, T, 3, 2);
        if (t >= 1.2 && t < 3.0) wave(bride, Math.floor((t - 1.2) / 0.3) % 2 ? -1 : 1);
        else if ((t >= 1.08 && t < 1.2) || (t >= 3.0 && t < 3.12)) { p.hands[0] = FIG_H * 0.06; p.hands[1] = bride.dims.shV - 0.04 * FIG_H; p.handsZ[0] = bride.J.sz * 1.5; }   // three frames on the way up and down
        bride.sway = loopSway(t, T, 1, 0.2);                                                     // her hair ends follow the same air
        bride.build();
        contactShadow(r.fx, BRIDE_X, FEET, 30, Z.ACTOR + 0.004, 0, 0.4, 2, 0x140e0c, true);
        drawPerson(r, bride, BRIDE_X, FEET);
      }
      {
        const p = groom.pose, d = groom.dims, J = groom.J; rest(groom);
        p.legs = 'stand'; p.yaw = VIEWS.threeQuarterLeft; p.turn = -1; p.breath = loopSway(t, T, 2, 0.5); p.blink = loopBlink(t, T, 5, 2);
        const hold = t >= 3.3 && t < 5.4, half = (t >= 3.18 && t < 3.3) || (t >= 5.4 && t < 5.52);                // three frames with the hands half way
        p.nod = hold ? 0.22 : 0;
        if ((hold || half) && J && Number.isFinite(J.chestV)) { p.hands[0] = p.hands[2] = J.chestU + d.sw * (hold ? 0.9 : 0.8); p.hands[1] = p.hands[3] = J.chestV - (hold ? 0.1 : 0.2) * FIG_H; p.handsZ[0] = 0.08 * FIG_H; p.handsZ[1] = -0.08 * FIG_H; }
        groom.build();
        contactShadow(r.fx, GROOM_X, FEET, 30, Z.ACTOR + 0.004, 0, 0.4, 2, 0x140e0c, true);
        drawPerson(r, groom, GROOM_X, FEET);
      }
    },
    inspect: () => ({ loop: T, hot: HOT, warnings: [...STACK.warnings, ...WORLD.life.warnings], life: { ...WORLD.life.stats } }),
    boxes: () => [
      ...(SHOT ? [] : [{ name: 'bride', x: BRIDE_X - 15, y: FEET - FIG_H, w: 30, h: FIG_H }, { name: 'groom', x: GROOM_X - 14, y: FEET - FIG_H, w: 28, h: FIG_H }]),   // a shot places them itself: the rigs report their own boxes
      ...Object.entries(HOT).filter(([k]) => k !== 'couple' && k !== SHOT).map(([name, [x, y, w, h]]) => ({ name, x, y, w, h })),
    ],
  };
  return sc;
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: SEED, rendererOptions: { depth: STACK.depth }, scenes: { main: scene }, initial: 'main' });
const px = /** @type {any} */ (globalThis).__px;
if (px) { px.life = () => (WORLD ? WORLD.life.stats : null); px.lights = () => LIGHTS; }
app.start();
