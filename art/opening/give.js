// @ts-check
// 넘겨받기 (?act=2): 필름(?act=1)의 5.6 s 에서 이어진다. 인물이 카메라를 눈에서 내리고 일어나 한 걸음 다가와 두 손으로 내밀면,
// 관 안에서 우리 손이 올라와 받아 들고 아래로 물러난다. 시간은 25 fps 의 프레임 번호 f 로 센다 (f 0 = 필름의 5.6 s = <who>-shot.png).
// 손·팔·카메라는 figure kit 의 캡슐·타원·다각형으로 그린다 (붙여 넣은 그림 없음). 크기는 손가락 굵기 fw 로 정하고, fw 가 바뀌면 그 크기로 새로 그린다.
// 손과 팔의 밝기는 관 입구에서 든 빛을 따른다: 입구 원 안에서는 인물과 같은 톤, 관 안으로 물러날수록 한 단씩 어두워진다 (관 벽의 고리와 같은 중심).
import { createFigure, contactShadow, materialId, Z, VIEWS } from './engine/pixelcore.js';
import { SKIN, SKIRT, INK, JEANS, FACE, rest, wave, drawPerson } from './people.js';

const OUTLINE = 0x161214, RED = 0xa8483c;
/** 손의 살: 리그의 SKIN 아래로 두 단을 더했다 (관 안쪽의 그늘) · 소매: 치마의 크림색 아래로 한 단 */
const HAND_SKIN = [0x60382c, SKIN[0], 0xb47e62, SKIN[1], SKIN[2], SKIN[5]];
const SLEEVE = [0x4a4236, ...SKIRT];
export const GIVE_RAMPS = [HAND_SKIN, SLEEVE];
const GRAB = 64, CLOSE = 65;                                           // frames: the camera is on our palm (2.56 s) · our hand closes on it (2.60 s: the click). The clip is 105 frames
const POSE = { turn: 1 };
const MOUTH = [120, 246, 124];                                         // the pipe's mouth: centre, radius
/** tone steps under the daylight tone at r px from the mouth's centre @param {number} r */
const depth = (r) => (r < MOUTH[2] ? 0 : r < MOUTH[2] + 50 ? -1 : r < MOUTH[2] + 120 ? -2 : -3);

/** our right hand, palm up, on a sleeved forearm that widens toward us. Rest space: u right, v up, (0, 0) = the wrist
 * @param {[number, number]} light */
function createHand(light) {
  let band = 0, rx = 0, ry = 0;                                         // the hand's tone step, and where the wrist is in the picture (the sleeve steps px by px)
  const tone = () => band, skin = (/** @type {any} */ more) => ({ ramp: HAND_SKIN, base: 4, pattern: tone, ...more });
  const fig = createFigure({ size: [176, 304], root: [56, 62], outline: OUTLINE, light, march: 30, maxRects: 8000, selout: false,
    parts: { palm: skin(), sleeve: { ramp: SLEEVE, base: 4, pattern: (/** @type {number} */ u, /** @type {number} */ v) => depth(Math.hypot(rx + u - MOUTH[0], ry - v - MOUTH[1])) },
      cuff: { ramp: SLEEVE, base: 3, pattern: tone }, f0: skin(), f1: skin(), f2: skin(), f3: skin(), thumb: skin({ join: 'palm' }) } });
  const P = fig.part, FL = [1.9, 2.4, 2.6, 2.3], FAN = [-0.4, -0.12, 0.08, 0.35], CURL = [-0.3, 0, 0.1, -0.1];
  const palmTop = (/** @type {number} */ fw) => Math.round(3.3 * fw), camTop = (/** @type {number} */ fw) => palmTop(fw) + Math.round(1.2 * fw);
  /** a finger: a straight shaft and a blunt tip @param {number} u0 @param {number} v0 @param {number} u1 @param {number} v1 the top of the tip @param {number} fw @param {number} part */
  const finger = (u0, v0, u1, v1, fw, part) => { const r = fw / 2, c = 0.36 * fw; fig.poly([u0 - r, u0 + r, u1 + r, u1 - r], [v0, v0, v1 - c, v1 - c], 4, part); fig.ellipse(u1, v1 - c, r, c, part); };
  /** @param {number} fw finger width px @param {number} x @param {number} y the wrist in the picture
   * @param {number} what 0 = the whole hand and arm · 1 = what lies over the thing it holds: the ball of the thumb, the thumb, the closed fingertips
   * @param {number} grip 0 = open · 1 = closed on the thing it holds */
  function build(fw, x, y, what = 0, grip = 0) {
    const pt = palmTop(fw), L = 262, dx = 0.26 * L, n = Math.hypot(dx, L), ax = dx / n, ay = -L / n, nx = -ay, ny = ax;   // the forearm's axis runs down and to the right, toward our shoulder
    rx = x; ry = y; band = Math.max(-2, depth(Math.hypot(x - MOUTH[0], y - pt * 0.6 - MOUTH[1])));   // the hand takes one tone as a whole
    fig.begin(POSE);
    if (!what) {
      const c0u = 0.15 * fw, c0v = -0.7 * fw, h0 = 1.75 * fw, h1 = 40, c1u = c0u + ax * L, c1v = c0v + ay * L;
      fig.capsule(0, 0.5 * fw, c0u + ax * fw, c0v + ay * fw, 1.4 * fw, 1.4 * fw, P.palm);                                  // the wrist
      fig.poly([-1.4 * fw, -2 * fw, -2 * fw, 2 * fw, 2.1 * fw, 1.4 * fw], [0, 1.3 * fw, pt, pt, 1.5 * fw, 0], 6, P.palm);
      fig.poly([c0u - nx * h0, c0u + nx * h0, c1u + nx * h1, c1u - nx * h1], [c0v - ny * h0, c0v + ny * h0, c1v + ny * h1, c1v - ny * h1], 4, P.sleeve);
      const k = h0 + 1.2, a0 = -0.5 * fw, a1 = 0.9 * fw;                                                                  // the cuff: a band across the wrist
      fig.poly([c0u + ax * a0 - nx * k, c0u + ax * a0 + nx * k, c0u + ax * a1 + nx * (k + 1), c0u + ax * a1 - nx * (k + 1)],
        [c0v + ay * a0 - ny * k, c0v + ay * a0 + ny * k, c0v + ay * a1 + ny * (k + 1), c0v + ay * a1 - ny * (k + 1)], 4, P.cuff);
      for (let i = 0; i < 4; i++) {                                                                                      // closed, the fingers end under the thing: their tips are drawn over it
        const u = (i - 1.5) * fw;
        finger(u, pt - 1, u + (grip ? 0 : FAN[i] * fw), pt + (grip ? 1 : FL[i]) * fw, fw, P['f' + i]);
      }
    }
    fig.ellipse(1.3 * fw, 1.3 * fw, 0.95 * fw, 1.2 * fw, P.palm);                                                         // the ball of the thumb
    fig.capsule(1.75 * fw, 1.2 * fw, grip ? 1.05 * fw : 3.3 * fw, grip ? 2.6 * fw : 3.1 * fw, 0.72 * fw, 0.56 * fw, P.thumb);
    if (what && grip) for (let i = 0; i < 4; i++) { const u = (i - 1.5) * fw, v = camTop(fw) + CURL[i] * fw; finger(u, v - 0.4 * fw, u, v + 0.5 * fw, fw, P['f' + i]); fig.ellipse(u, v - 0.4 * fw, fw / 2, 0.3 * fw, P['f' + i]); }
    fig.finish();
  }
  return { fig, build, palmTop, camTop };
}

/** the camera, front on: black body, a pale top band, a red dot, a round lens with a glint (the one on the room's shelf). Rest (0, 0) = the middle of its base
 * @param {[number, number]} light */
function createCam(light) {
  let band = 0;
  const flat = (/** @type {ArrayLike<number>} */ ramp, /** @type {number} */ base, lit = true) => ({ ramp, base, flat: true, seam: false, pattern: lit ? () => band : null });
  const fig = createFigure({ size: [64, 56], root: [32, 44], outline: OUTLINE, light, selout: false,
    // the body one step over the rig's chest camera: it has to part from a black vest and from the dark of the pipe
    parts: { hump: flat(INK, 3), body: flat(INK, 2, false), foot: flat(INK, 1, false), band: flat(INK, 4), btn: flat(INK, 3), ring: flat(INK, 4), lens: flat(INK, 0, false), glass: flat(JEANS, 1, false), glint: flat(FACE, 4, false), dot: flat([RED, RED], 0, false) } });
  const P = fig.part, box = (/** @type {number} */ u0, /** @type {number} */ v0, /** @type {number} */ u1, /** @type {number} */ v1, /** @type {number} */ part) => fig.poly([u0, u1, u1, u0], [v0, v0, v1, v1], 4, part);
  /** @param {number} w the body's width px (11 = the rig's chest camera) @param {number} [tone] steps under the daylight tone @returns {number} its height */
  function build(w, tone = 0) {
    const h = Math.round(w * 0.64), b = Math.max(1, Math.round(w / 10)), x0 = -Math.floor(w / 2), x1 = x0 + w, hh = Math.max(2, Math.round(h * 0.22));
    const lr = Math.round((h - b) * 0.4), lu = x0 + Math.round(w * 0.46) + 0.5 * (w & 1), lv = (h - b) / 2;
    band = Math.max(-1, tone);                                           // one step at most: the pale band must stay a band
    fig.begin(POSE);
    box(x0 + Math.round(w * 0.3), h - 1, x0 + Math.round(w * 0.62), h + hh, P.hump);
    if (w >= 14) box(x0 + 2, h - 1, x0 + 2 + Math.max(2, Math.round(w * 0.12)), h + Math.max(1, hh - 2), P.btn);
    box(x0, 0, x1, h, P.body); box(x0, 0, x1, Math.max(1, Math.round(h * 0.14)), P.foot);
    box(x0 + 1, h - 1 - b, x1 - 1, h - 1, P.band);
    const big = lr >= 4;                                                 // a pale rim only where it can be a ring; smaller, the lens is the rig's: a dark disc and its glass
    fig.ellipse(lu, lv, lr - 0.25, lr - 0.25, big ? P.ring : P.lens); if (big) fig.ellipse(lu, lv, lr - 1.3, lr - 1.3, P.lens);
    fig.ellipse(lu, lv, Math.max(1.2, lr * 0.55), Math.max(1.2, lr * 0.55), P.glass);
    if (big) { const g = Math.max(1, Math.round(lr * 0.3)); box(lu - lr * 0.5 - g / 2, lv + lr * 0.5 - g / 2, lu - lr * 0.5 + g / 2, lv + lr * 0.5 + g / 2, P.glint); }
    if (w >= 14) { const d = Math.max(2, Math.round(w / 11)), du = x1 - 2 - d - Math.round(w * 0.06); box(du, lv + lr * 0.3, du + d, lv + lr * 0.3 + d, P.dot); }
    fig.finish();
    return h;
  }
  return { fig, build };
}

const RISE = [21, 20, 18, 18, 16, 15, 15, 13, 12, 12, 10, 9, 9, 8, 7, 6, 5, 4, 4, 3, 3, 2, 1, 1];   // px the hand comes up per frame, f 31 … 54 (232 in all)
/** where our hand is at frame f: the wrist in the picture, the finger width (its size step), and what it does
 * @param {number} f @param {number} GX @param {number} GY the wrist at the grab */
function handAt(f, GX, GY) {
  const K = 0.26;                                                       // px the arm leans right per px down
  const on = (/** @type {number} */ d, /** @type {number} */ fw) => ({ x: Math.round(GX + K * d), y: GY + Math.round(d), fw });
  if (f < 30 || f > 86) return null;
  if (f <= 54) { let d = 256; for (let i = 0; i < f - 30; i++) d -= RISE[i]; return { ...on(d, f < 37 ? 7 : f < 44 ? 6 : 5), held: false, grip: 0, under: false }; }   // up from under the bottom edge, fast then slow
  if (f <= 59) return { ...on(24, 5), held: false, grip: 0, under: false };   // open, just under the camera
  if (f <= 62) return { ...on(27, 5), held: false, grip: 0, under: false };   // a dip before the grab
  if (f === 63) return { ...on(9, 5), held: false, grip: 0, under: true };    // the open hand slides up under the camera
  if (f === 64) return { ...on(0, 5), held: true, grip: 0, under: false };    // the palm meets it where it is: the camera lies on our hand, the fingers up behind it
  if (f <= 69) return { ...on(f === CLOSE ? 0 : -2, 5), held: true, grip: 1, under: false };   // the thumb and the fingers close on it (the click), then we lift it out of the person's hands
  const q = f - 69, d = [1, 3, 6, 10, 16, 24, 34, 46, 60, 76, 94, 114, 136, 160, 186, 214, 244][q - 1];
  return { ...on(d, q < 7 ? 5 : q < 13 ? 6 : 7), held: true, grip: 1, under: false };
}

/** what the person does at frame f (f ≥ 4)
 * @param {number} f */
function personAt(f) {
  const y = f < 16 ? 0 : Math.min(10, f - 15);                          // a step toward us, 1 px a frame
  const crouch = f < 7 ? 1 : f < 10 ? 2 / 3 : f < 13 ? 1 / 3 : 0;
  const walk = f >= 16 && f < 28 ? (f - 16) / 12 : -1;
  const cam = f < 24 ? 11 : f < 27 ? 17 : f < GRAB ? 24 : 0;            // the camera in the person's hands: at the chest, then pushed toward us in two held sizes
  const hold = f < 24 ? 1 : f < 27 ? 2 : f < 67 ? 3 : 0;                // hands: at the chest, half out, held out, let go
  const wv = f < 72 ? 0 : f >= 96 ? 1 : Math.floor((f - 72) / 6) % 2 ? -1 : 1;
  return { y, crouch, walk, cam, hold, wave: wv, blink: (f >= 40 && f < 43) || (f >= 78 && f < 81) ? 1 : 0 };   // the caller drops the blink for the groom: the rig takes his glasses off in one
}

/** @param {{ free: any, light: [number, number], x: number, y: number, H: number, heart: number[], heartPx: string[] }} o   free = the person's rig, empty-handed: the camera is drawn here */
export function createGive(o) {
  const hand = createHand(o.light), cam = createCam(o.light), UNLIT = materialId({ unlit: true });
  // unlit, like the figure and the hearts of the film: the tones are the ramps' own
  const S_NEAR = { z: 0.186, occ: 0, emis: 0, outline: null, shade: 'flat', mat: UNLIT }, S_CAM = { z: Z.ACTOR - 0.008, occ: 0, emis: 0, outline: null, shade: 'flat', mat: UNLIT };
  // the wrist at the grab: our camera then lies exactly where the person holds theirs out (the same drawing changes hands in place)
  const CW = 24, CH = Math.round(CW * 0.64), GX = o.x + Math.round(0.9 * 5), GY = o.y + 10 - Math.round(o.free.dims.shV - 0.13 * o.H) + 8 + hand.camTop(5) - CH;
  /** @param {any} r @param {number} f frame number, ≥ 4 */
  return function draw(r, f) {
    const a = personAt(f), R = o.free, p = R.pose, d = R.dims, fy = o.y + a.y, H = o.H, b = r.batch;
    rest(R);
    p.legs = a.walk >= 0 ? 'walk' : 'stand'; p.stride = a.walk >= 0 ? a.walk : 0; p.turn = -1; p.yaw = VIEWS.front; p.crouch = a.crouch * H * 0.2; p.breath = 0; p.blink = R.who === 'groom' ? 0 : a.blink; R.sway = 0;
    const drop = Math.min(p.crouch, d.hipV - d.shoe - 1);
    let cv = 0;
    if (a.hold) {
      const hz = a.hold === 1 ? 0.085 * H : a.hold === 2 ? 0.115 * H : 0.15 * H;
      cv = d.shV - (a.hold === 1 ? (f < 6 ? 0.07 : 0.15) : a.hold === 2 ? 0.14 : 0.13) * H - drop;   // f 4, 5: on its way down from the eye
      p.hands[0] = p.hands[2] = (a.hold === 1 ? 0.1 : a.hold === 2 ? 0.16 : 0.22) * H; p.hands[1] = p.hands[3] = cv; p.handsZ[0] = hz; p.handsZ[1] = -hz;
    }
    if (a.wave) wave(R, a.wave);
    R.build();
    contactShadow(r.fx, o.x + 12, fy + 1, 58, Z.ACTOR + 0.005, 0, 0.22, 1, 0x1c2418, true);
    contactShadow(r.fx, o.x + 3, fy, 40, Z.ACTOR + 0.004, 0, 0.3, 1, 0x1c2418, true);
    b.style({ mat: UNLIT }); drawPerson(r, R, o.x, fy);
    // hearts: the film's own rise goes on (5.6 s − 4.7 s = 0.9), then each pops, one after the other: a small one for three frames
    b.style({ z: Z.FRONT - 0.01, mat: UNLIT });
    [[-44, -92], [34, -104], [-6, -124]].forEach(([hx, hy], i) => {
      const k = f - 4 - i * 3, rise = Math.min(4, Math.floor((0.9 + f / 25 - i * 0.3) / 0.12));
      if (k < 0) o.heartPx.forEach((row, j) => { for (let q = 0; q < row.length; q++) if (row[q] === 'o') b.rect(o.x + hx + q, o.y + hy - rise + j, 1, 1, j > 0 && j < 3 && q > 0 && q < 3 ? o.heart[2] : o.heart[1]); });
      else if (k < 3) ['.o.o.', 'ooooo', '.ooo.', '..o..'].forEach((row, j) => { for (let q = 0; q < 5; q++) if (row[q] === 'o') b.rect(o.x + hx + 2 + q, o.y + hy - rise + 2 + j, 1, 1, o.heart[1]); });
    });
    const h = handAt(f, GX, GY), cy = fy - Math.round(cv) + (a.cam === 11 ? 4 : a.cam === 17 ? 5 : 8);   // the base of the camera the person holds
    const theirs = (/** @type {any} */ style) => { cam.build(a.cam); b.style(style); cam.fig.draw(b, o.x, cy); };
    if (a.cam && !(h && h.under)) theirs(S_CAM);
    if (!h) return;
    // our hand; then what lies on it; then the ball of the thumb, the thumb and the closed fingertips over that
    hand.build(h.fw, h.x, h.y, 0, h.grip); b.style(S_NEAR); hand.fig.draw(b, h.x, h.y);
    if (h.under) theirs(S_NEAR);
    if (!h.held) return;
    const cw = Math.round(4.8 * h.fw), ch = cam.build(cw, depth(Math.hypot(h.x - MOUTH[0], h.y - hand.camTop(h.fw) - MOUTH[1])));
    b.style(S_NEAR); cam.fig.draw(b, h.x - Math.round(0.9 * h.fw), h.y - hand.camTop(h.fw) + ch);
    hand.build(h.fw, h.x, h.y, 1, h.grip); b.style(S_NEAR); hand.fig.draw(b, h.x, h.y);
  };
}
