// @ts-check
// 두 사람: 사진 속 차림을 옮긴 인물 리그 (createBiped). 신부 = 긴 머리 · 허리까지 오는 하늘색 니트 · 아이보리 A라인 긴 치마, 신랑 = 짧은 머리 · 안경 · 올리브 셔츠 · 카키 바지 · 백팩.
// 둘 다 목에 건 작은 카메라. art/home 의 people.js 는 이 파일의 사본이다 (개발 서버가 폴더 밖 링크를 막는다): 여기서 고치고 복사한다.
import { createBiped, rampFrom, Z } from './engine/pixelcore.js';

export const SKIN = rampFrom([0x5a3a2c, 0x8d5f49, 0xba8869, 0xe0b592, 0xe8c09e, 0xe8c09e], 6);   // the two top steps nearly meet the face tone: a flat face, no shine patch
export const HAIR = rampFrom([0x0e0c10, 0x1f1b22, 0x363039, 0x524a54], 4);
export const KNIT = rampFrom([0x2a3a48, 0x4a6478, 0x7896aa, 0xa6c0d0, 0xd2e4ec], 6);
export const SKIRT = rampFrom([0x6e6250, 0xa89a80, 0xd6cab0, 0xf0e8d6, 0xfffaf0], 6);
export const OLIVE = rampFrom([0x2c2a1a, 0x4e482e, 0x736a46, 0x9a9064, 0xc0b68a], 6);
export const KHAKI = rampFrom([0x4a4232, 0x766a50, 0xa39472, 0xc8ba98, 0xe4d8ba], 6);
export const INK = rampFrom([0x101012, 0x26262a, 0x4a4a50, 0x7c7c84, 0xc4c8d0], 6);
export const SHOE = rampFrom([0x2a2a2e, 0x55555a, 0x8a8a90, 0xbcbcc2], 4);
export const PEOPLE_RAMPS = [SKIN, HAIR, KNIT, SKIRT, OLIVE, KHAKI, INK, SHOE];
const OUTLINE = 0x161214;

// 머리 모양 (사진 기준): 신부 = 가르마 탄 긴 생머리, 앞머리 없음 · 신랑 = 눈썹까지 내려오는 앞머리, 윗볼륨 있는 짧은 머리.
// 머리 반지름 단위의 꼭짓점 x,y (x = 바라보는 쪽 +, y = 위 +, 원점 = 머리 중심). 시점 셋: 옆 · 반측면 · 정면.
const DO = {
  // 뒤로 넘어가 어깨 뒤로 떨어지는 긴 머리 (몸 뒤에 그린다)
  mane: [
    [0.30, 1.05, -0.50, 1.12, -1.05, 0.72, -1.22, 0, -1.25, -1, -1.18, -1.7, -0.95, -2.05, -0.40, -2.05, -0.15, -1.3, 0.05, -0.3],
    [0.50, 1.05, -0.50, 1.10, -1.02, 0.72, -1.20, 0, -1.26, -1, -1.25, -1.7, -1.00, -2.05, 0.35, -2.05, 0.72, -1.7, 0.80, -0.5],
    [0.50, 1.05, -0.50, 1.05, -1.00, 0.70, -1.16, 0, -1.24, -1, -1.30, -1.7, -1.05, -2.05, 1.05, -2.05, 1.30, -1.7, 1.20, -0.5],
  ],
  // 정수리에서 가르마를 타고 얼굴 양옆을 따라 턱까지 (이마는 가르마 아래로 둥글게 열린다)
  bride: [
    [-1.15, -1.1, -1.20, -0.1, -1.04, 0.72, -0.66, 1.06, -0.25, 1.18, 0.20, 1.14, 0.55, 0.96, 0.72, 0.64, 0.71, 0.60, 0.70, 0.58, 0.69, 0.57, 0.67, 0.56, 0.62, 0.55, 0.34, 0.42, 0.08, 0.02, 0, -0.55, -0.10, -1.1],
    [-1.12, -1.1, -1.18, -0.1, -1.02, 0.72, -0.64, 1.05, -0.10, 1.17, 0.44, 1.08, 0.84, 0.76, 1.00, 0.10, 0.98, -0.75, 0.86, -0.70, 0.82, 0.10, 0.66, 0.56, 0.36, 0.78, -0.05, 0.56, -0.34, 0.10, -0.44, -0.55, -0.50, -1.1],
    [-1.08, -1.1, -1.14, -0.1, -0.98, 0.72, -0.62, 1.05, 0, 1.12, 0.62, 1.05, 0.98, 0.72, 1.14, -0.10, 1.08, -1.10, 0.80, -1.10, 0.74, 0.05, 0.50, 0.56, 0, 0.80, -0.50, 0.56, -0.74, 0.05, -0.78, -0.55, -0.80, -1.1],
  ],
  // 두상보다 한 치수 큰 윗머리, 옆은 귀 위에서 끝나고, 앞머리는 안경 바로 위까지 내려오되 한 군데가 갈라진다
  groom: [
    [-1.00, -0.40, -1.16, 0.15, -1.05, 0.80, -0.62, 1.18, -0.20, 1.27, 0.34, 1.22, 0.78, 1.02, 1.04, 0.60, 1.03, 0.40, 0.96, 0.34, 0.86, 0.36, 0.74, 0.34, 0.64, 0.40, 0.48, 0.36, 0.15, 0.30, 0.04, 0.10, -0.06, -0.35],
    [-1.06, -0.20, -1.10, 0.30, -1.06, 0.80, -0.60, 1.17, -0.08, 1.25, 0.48, 1.19, 0.92, 0.88, 0.99, 0.52, 0.97, 0.40, 0.93, 0.38, 0.86, 0.40, 0.68, 0.34, 0.50, 0.56, 0.30, 0.36, -0.10, 0.26, -0.46, 0.34, -0.54, -0.25],
    [-0.98, -0.05, -1.06, 0.35, -1.04, 0.82, -0.58, 1.18, 0, 1.23, 0.58, 1.18, 1.00, 0.86, 1.06, 0.35, 0.98, -0.05, 0.86, 0, 0.80, 0.40, 0.48, 0.34, 0.28, 0.58, 0.06, 0.36, -0.45, 0.26, -0.80, 0.36, -0.86, 0],
  ],
};
const US = new Float64Array(20), VS = new Float64Array(20);
/** one hair shape in the view the figure is in: the keys blended by fig.front, the same width at every yaw
 * @param {any} fig @param {number} part @param {number[][]} keys @param {number} hU @param {number} hV @param {number} hr */
function lock(fig, part, keys, hU, hV, hr) {
  const f = Math.max(0, fig.front), lo = f < 0.707, w = lo ? f / 0.707 : (f - 0.707) / 0.293, a = keys[lo ? 0 : 1], b = keys[lo ? 1 : 2], n = a.length >> 1;   // ponytail: a back view gets the profile shape (no scene shows a back)
  let m = 0;
  for (let i = 0; i < n; i++) { US[i] = a[2 * i] + (b[2 * i] - a[2 * i]) * w; VS[i] = hV + (a[2 * i + 1] + (b[2 * i + 1] - a[2 * i + 1]) * w) * hr; m += US[i] / n; }
  // solid(1) keeps a polygon's width through a turn but its centre still moves with the turn: shift it so every corner lands where it is listed
  const off = m * (1 / Math.max(Math.abs(fig.turn), 0.02) - 1);
  for (let i = 0; i < n; i++) US[i] = hU + (US[i] + off) * hr;
  fig.z(0); fig.solid(1); fig.poly(US, VS, n, part); fig.solid(0);
}

/** @param {'bride' | 'groom'} who @param {{ H?: number, z?: number, name?: string, light?: [number, number], shadow?: any, camera?: boolean }} [o]   camera: false = empty-handed (small figures: a strap is mud under 50 px)
 * `rig.cam` = 0: the camera hangs at the chest on its strap · 1: held to the eye (`aim(rig)`); draw with `drawPerson` (it adds the glasses) */
export function createPerson(who, o = {}) {
  const H = o.H ?? 64, bride = who === 'bride';
  /** @type {any} */ let R;
  /** @param {any} fig @param {any} J @param {string} layer */
  const add = (fig, J, layer) => {
    const P = fig.part, d = R.dims, hr = d.headR;
    const hU = J.headU, hV = J.headV;
    if (layer === 'back') {
      fig.z(0);
      if (bride) lock(fig, P.mane, DO.mane, hU, hV, hr);
      if (!bride && fig.front < 0.6) { fig.solid(0.9); fig.ellipse(J.chestU - 0.14 * H, J.chestV - 0.06 * H, 0.06 * H, 0.12 * H, P.pack); }   // the pack, gone from the front
      fig.solid(0);
    }
    if (layer === 'body' && bride) {                                            // an A-line skirt from the waist where the knit ends; crouched, its hem spreads on the ground
      const low = J.hipV < d.hipV - 2, top = J.hipV + (low ? 0.16 : 0.13) * H, foot = low ? 1 : 0.075 * H, vh = J.hipV + (low ? 0.05 : -0.02) * H, vk = foot + (vh - foot) * 0.45;
      const w0 = (low ? 0.09 : 0.055) * H, w1 = (low ? 0.17 : 0.1) * H, w2 = (low ? 0.2 : 0.125) * H, w3 = (low ? 0.2 : 0.14) * H;   // crouched: a dome over the knees
      fig.z(0); fig.solid(1.3);
      fig.poly([-w0, w0, w1, w2, w3, -w3 * 1.04, -w2, -w1], [top, top, vh, vk, foot, foot, vk, vh], 8, P.skirt);
      if (low) for (const k of [-0.55, 0.1, 0.62]) { fig.z(k * w3); fig.line(k * w0 * 0.6, vh + 1, 0, foot + 2, P.fold); }   // gathered cloth: three creases from the lap to the hem
      fig.z(0);
      fig.solid(0);
    }
    if (layer === 'head') lock(fig, P.hair, bride ? DO.bride : DO.groom, hU, hV, hr);
    if (layer === 'front' && o.camera !== false) {                                                    // the camera: a small body and its lens, on a strap round the neck or up at the eye
      const up = R.cam > 0, cu = up ? J.headU + hr * 0.95 : J.chestU + d.sw * 0.85, cv = up ? J.headV - hr * 0.06 : J.chestV - 0.08 * H, bu = 0.03 * H, bv = 0.04 * H;
      if (!up && fig.front > -0.2) for (const k of [1, -1]) fig.capsuleZ(J.neckU, J.neckV - 0.01 * H, k * 0.055 * H, cu - bu * 0.3, cv + bv, k * 0.02 * H, 0.5, 0.5, P.strap);   // a V from the sides of the neck
      fig.z(0); fig.solid(2); fig.poly([cu - bu, cu + bu, cu + bu, cu - bu], [cv + bv, cv + bv, cv - bv, cv - bv], 4, P.cam);
      fig.solid(1.05); fig.ellipse(cu + 0.05 * H, cv - 0.004 * H, 0.03 * H, 0.03 * H, P.lens); fig.solid(0);
    }
  };
  R = createBiped({
    H, head: bride ? 0.29 : 0.28, build: bride ? 0.82 : 0.95, waist: bride ? 0.6 : 0.88, limb: bride ? 0.82 : 0.92, farArm: 0, skin: SKIN, face: { white: false }, ...(bride ? { brow: HAIR[1] } : {}), outline: OUTLINE,
    top: bride ? KNIT : OLIVE, legs: bride ? SKIRT : KHAKI, shoes: bride ? INK : SHOE, hem: bride ? 0.47 : 0.38, sleeve: bride ? 'long' : 'short',
    folds: 0, z: o.z ?? Z.ACTOR, name: o.name ?? who, light: o.light, shadow: o.shadow,
    parts: {
      ...(bride ? { mane: { ramp: HAIR, layer: 'back' }, skirt: { ramp: SKIRT, layer: 'body' }, fold: { ramp: SKIRT, flat: true, base: 1, layer: 'body' }, hair: { ramp: HAIR, layer: 'head', join: 'mane' } } : { pack: { ramp: INK, layer: 'back' }, hair: { ramp: HAIR, layer: 'head' } }),
      strap: { ramp: INK, flat: true, base: 3, seam: false, layer: 'front' }, cam: { ramp: INK, seam: false, layer: 'front' }, lens: { ramp: INK, base: 1, finish: 'gloss', seam: false, layer: 'front' },   // no seam: a dark edge round 1 px straps turns the chest to mud
    },
    add,
  });
  const build = R.build; R.build = () => { build(); build(); };   // ponytail: the 'back' layer runs before the head is placed, so the first pass only finds the head
  R.cam = 0; R.who = who;
  return R;
}

/** both hands on the camera at the eye (call before build, after setting pose.crouch) @param {any} R */
export function aim(R) {
  const d = R.dims, p = R.pose, drop = Math.min(p.crouch, d.hipV - d.shoe - 1), hv = d.shV + 0.05 * d.H + d.headR * 0.8 - drop;
  R.cam = 1; p.hands[0] = p.hands[2] = d.headR * 0.9; p.hands[1] = p.hands[3] = hv; p.handsZ[0] = 0.13 * d.H; p.handsZ[1] = -0.13 * d.H;
}
/** the camera back at the chest, the arms hang @param {any} R */
export function rest(R) { R.cam = 0; R.pose.hands.fill(NaN); R.pose.handsZ.fill(NaN); }

/** draw the built rig and, on the groom, his round glasses (rims over the eye marks) @param {any} r @param {any} R @param {number} x @param {number} y @param {number} [z] @param {string} [name] */
export function drawPerson(r, R, x, y, z, name) {
  R.draw(r, x, y, z, name);
  if (R.who !== 'groom' || R.cam > 0) return;
  const b = r.batch, rx = Math.round(x), ry = Math.round(y), small = R.dims.H < 50, c = small ? INK[2] : INK[1], f = R.fig.facing, up = small ? 1 : 2, dn = small ? 2 : 3;
  b.style(R.styles.eye);
  for (const e of [R.eye, R.eyeFar]) if (e.on) {
    const ex = rx + e.x, ey = ry + e.y;
    b.rect(ex - 1, ey - up, 3, 1, c); b.rect(ex - 1, ey + dn, 3, 1, c); b.rect(ex - 2, ey - up + 1, 1, up + dn - 1, c); b.rect(ex + 2, ey - up + 1, 1, up + dn - 1, c);
  }
  if (R.eye.on && R.eyeFar.on) { const a = Math.min(R.eye.x, R.eyeFar.x) + 3, w = Math.abs(R.eye.x - R.eyeFar.x) - 5; if (w > 0) b.rect(rx + a, ry + R.eye.y, w, 1, c); }
  else if (R.eye.on) b.rect(rx + R.eye.x - (f > 0 ? 6 : -3), ry + R.eye.y, 4, 1, c);      // the temple, back to the ear
}
