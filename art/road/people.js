// @ts-check
// 두 사람 (createBiped, 키 96 px 기준). 화풍의 기준은 두 사람이 준 도트 그림 두 장: 3등신, 큰 머리, 몸에 붙은 팔, 흰자·눈썹·입이 있는 얼굴.
// 신부 = 가르마 탄 긴 머리 · 하늘색 골지 가디건(브이넥 안에 아이보리) · 아이보리 긴 치마 · 검은 플랫
// 신랑 = 볼륨 있는 짧은 머리 · 검은 뿔테 안경 · 검은 패딩 조끼와 후드 · 청바지 · 운동화
// art/garden, art/home 의 people.js 는 이 파일의 사본이다 (개발 서버가 폴더 밖 링크를 막는다): 여기서 고치고 복사한다.
import { createBiped, rampFrom, Z } from './engine/pixelcore.js';

export const SKIN = [0x8a5440, 0xdca884, 0xf0c4a0, 0xf0c4a0, 0xf0c4a0, 0xf6d2b4];   // mid = lit = the face's own tone: a flat face with one soft shade step, no shine patch
export const HAIR = [0x0e0b0c, 0x1d1718, 0x2e2526, 0x483c3c];
export const KNIT = rampFrom([0x2c3848, 0x4c6078, 0x6c84a0, 0x8ea4bc, 0xb4c4d6], 6);
export const SKIRT = rampFrom([0x6e6250, 0xa89a80, 0xd0c6ae, 0xece4d2, 0xfaf6ea], 6);
export const VEST = [0x0a0a0e, 0x17171c, 0x26262d, 0x3a3a43, 0x565660, 0x7a7a84];
export const JEANS = rampFrom([0x162238, 0x2a4264, 0x3e5c88, 0x5a7aa6, 0x86a0c0], 6);
export const INK = rampFrom([0x101012, 0x26262a, 0x4a4a50, 0x7c7c84, 0xc4c8d0], 6);
export const SHOE = [0x0c0c10, 0x1a1a20, 0x2a2a32, 0x44444e];   // black sneakers and flats
/** the face's own marks: lash and pupil, brow, mouth, blush, the white of the eye */
export const FACE = [0x1a1214, 0x5c4034, 0xb4605a, 0xe8a08e, 0xfff8f0];
export const PEOPLE_RAMPS = [SKIN, HAIR, KNIT, SKIRT, VEST, JEANS, INK, SHOE, FACE];
/** 예복 (createPerson 의 `wed`): 드레스·면사포·셔츠의 흰색, 부케의 색 (잎 어두운 쪽, 잎, 장미 어두운 쪽, 장미, 크림) */
export const GOWN = rampFrom([0x7c8294, 0xaeb4c4, 0xd6dae4, 0xf0f2f6, 0xffffff], 6);
export const POSY = [0x3c6e2c, 0x59953e, 0xc8706c, 0xf0a8a0, 0xfaf6ea];
export const WED_RAMPS = [GOWN, POSY];   // PEOPLE_RAMPS 에는 넣지 않는다: 예복을 입히는 장면만 자기 팔레트에 더한다
const OUTLINE = 0x161214;
const LASH = FACE[0], BROW = FACE[1], MOUTH = FACE[2], BLUSH = FACE[3], WHITE = FACE[4];

// 머리 모양: 머리 반지름 단위의 꼭짓점 x,y (x = 바라보는 쪽 +, y = 위 +, 원점 = 머리 중심). 시점 셋: 옆 · 반측면 · 정면.
const DO = {
  // 뒤로 넘어가 어깨 뒤로 떨어지는 긴 머리 (몸 뒤에 그린다)
  mane: [
    [0.30, 1.05, -0.50, 1.12, -1.05, 0.72, -1.22, 0, -1.25, -1, -1.18, -1.7, -0.95, -2.05, -0.40, -2.05, -0.15, -1.3, 0.05, -0.3],
    [0.50, 1.05, -0.50, 1.10, -1.02, 0.72, -1.20, 0, -1.26, -1, -1.25, -1.7, -1.00, -2.05, 0.35, -2.05, 0.72, -1.7, 0.80, -0.5],
    [0.50, 1.05, -0.50, 1.05, -1.00, 0.70, -1.16, 0, -1.24, -1, -1.30, -1.7, -1.05, -2.05, 1.05, -2.05, 1.30, -1.7, 1.20, -0.5],
  ],
  // 정수리에서 가르마를 타고 얼굴 양옆을 따라 턱까지 (이마는 가르마 아래로 둥글게 열린다)
  bride: [
    [-1.12, -2.0, -1.22, -0.6, -1.04, 0.72, -0.66, 1.06, -0.25, 1.18, 0.20, 1.14, 0.55, 0.96, 0.72, 0.64, 0.71, 0.60, 0.70, 0.58, 0.69, 0.57, 0.67, 0.56, 0.62, 0.55, 0.20, 0.48, -0.12, 0.05, -0.22, -0.6, -0.35, -2.0],
    [-1.12, -1.1, -1.18, -0.1, -1.02, 0.72, -0.64, 1.05, -0.10, 1.17, 0.44, 1.08, 0.84, 0.76, 1.00, 0.10, 0.98, -0.75, 0.86, -0.70, 0.82, 0.10, 0.66, 0.56, 0.36, 0.78, -0.05, 0.56, -0.34, 0.10, -0.44, -0.55, -0.50, -1.1],
    [-1.08, -1.1, -1.14, -0.1, -0.98, 0.72, -0.62, 1.05, 0, 1.07, 0.62, 1.05, 0.98, 0.72, 1.14, -0.10, 1.08, -1.10, 0.80, -1.10, 0.74, 0.05, 0.50, 0.56, 0, 0.80, -0.50, 0.56, -0.74, 0.05, -0.78, -0.55, -0.80, -1.1],
  ],
  // 두상보다 한 치수 큰 윗머리, 옆은 귀 위에서 끝나고, 앞머리는 안경 바로 위까지 내려오되 갈라진다
  groom: [
    [-0.62, -0.62, -1.04, -0.20, -1.18, 0.40, -1.00, 0.95, -0.50, 1.28, 0.10, 1.34, 0.62, 1.20, 0.98, 0.88, 1.06, 0.52, 1.00, 0.26, 0.84, 0.32, 0.70, 0.22, 0.52, 0.38, 0.38, 0.20, 0.22, 0.30, 0.10, 0.05, 0.06, -0.30, -0.08, -0.28, -0.14, 0.02, -0.34, -0.06, -0.38, -0.30, -0.40, -0.55],
    [-0.96, -0.50, -1.14, -0.05, -1.17, 0.55, -0.94, 1.05, -0.46, 1.30, 0.12, 1.33, 0.64, 1.22, 1.00, 0.92, 1.10, 0.55, 1.04, 0.18, 0.96, 0.00, 0.86, 0.28, 0.70, 0.50, 0.50, 0.24, 0.28, 0.44, 0.02, 0.22, -0.24, 0.38, -0.42, 0.16, -0.46, -0.28, -0.58, -0.24, -0.62, 0.04, -0.94, 0.02],
    [-0.98, -0.30, -1.10, 0.20, -1.14, 0.70, -0.90, 1.12, -0.45, 1.30, 0.10, 1.33, 0.60, 1.24, 0.98, 0.98, 1.14, 0.55, 1.08, 0.10, 0.98, -0.30, 0.84, -0.28, 0.82, 0.30, 0.62, 0.52, 0.42, 0.26, 0.16, 0.46, -0.14, 0.22, -0.44, 0.40, -0.70, 0.20, -0.84, 0.34, -0.86, 0.00, -0.84, -0.28],
  ],
  // 면사포: 정수리에서 등 뒤로 허리 아래까지 흘러내린다 (몸 뒤에 그린다). 정면에서는 바깥쪽 어깨 너머로만 머리보다 넓고
  // (신부가 왼쪽에 서므로 신랑 쪽은 머리카락 뒤에 숨는다), 돌아서면 뒤통수 뒤로만 떨어져 얼굴 앞을 가리지 않는다
  veil: [
    [0.15, 1.2, -0.45, 1.22, -1.2, 0.9, -1.55, 0.1, -1.72, -1.2, -1.75, -2.4, -1.6, -3.2, -1.1, -3.5, -0.55, -3.1, -0.5, -1.6, -0.45, -0.2, -0.2, 0.9],
    [0.3, 1.2, -0.45, 1.2, -1.2, 0.87, -1.52, 0.05, -1.67, -1.2, -1.66, -2.4, -1.45, -3.2, -0.8, -3.5, 0.2, -3.05, 0.3, -1.55, 0.35, -0.1, 0.5, 0.87],
    [0.45, 1.2, -0.45, 1.2, -1.2, 0.85, -1.5, 0, -1.62, -1.2, -1.58, -2.4, -1.3, -3.2, -0.5, -3.5, 1.0, -3.0, 1.15, -1.5, 1.2, 0, 1.2, 0.85],
  ],
};
const US = new Float64Array(32), VS = new Float64Array(32);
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

/** @param {'bride' | 'groom'} who @param {{ H?: number, z?: number, name?: string, light?: [number, number], shadow?: any, camera?: boolean, wed?: boolean }} [o]   camera: false = empty-handed
 * wed: true = 예복. 신부 = 흰 드레스(바닥까지 오는 치마)·면사포·두 손에 든 부케(두 손을 앞으로 모은 포즈에서), 신랑 = 검은 양복·흰 셔츠·보타이
 * `rig.cam` = 0: the camera hangs at the chest on its strap · 1: held to the eye (`aim(rig)`) · `rig.sway` = px the hair ends trail (a scene's wind or the walk)
 * `rig.grin` = 1: from the front the smile opens and shows teeth (a face small in its frame: the closed smile is 5 px of pink)
 * draw with `drawPerson`: it adds the face (eyes, brows, mouth, glasses) */
export function createPerson(who, o = {}) {
  const H = o.H ?? 96, bride = who === 'bride', wed = !!o.wed;
  /** @type {any} */ let R;
  /** a long lock from the temple down over the shoulder @param {any} fig @param {any} J @param {number} k +1 near, −1 far */
  const tress = (fig, J, k) => {
    const hr = J.headR, s = R.sway || 0;
    fig.capsuleZ(J.headU - hr * 0.25, J.headV + hr * 0.25, k * hr * 0.86, J.headU - hr * 0.2 - s * 0.4, J.headV - hr * 1.1, k * hr * 0.98, hr * 0.36, hr * 0.33, fig.part.tress);   // from behind the cheek: the face stays clear in profile
    fig.capsuleZ(J.headU - hr * 0.2 - s * 0.4, J.headV - hr * 1.1, k * hr * 0.98, J.headU - hr * 0.12 - s, J.headV - hr * 1.85, k * hr * 0.9, hr * 0.33, hr * 0.2, fig.part.tress);
  };
  /** @param {any} fig @param {any} J */
  const drawHead = (fig, J) => {
    const P = fig.part, hr = J.headR, hU = J.headU, hV = J.headV, f = fig.front;
    fig.z(0);
    if (bride) {                                                                 // a V neck: skin down to the cream top under the cardigan
      fig.capsule(J.neckU, J.neckV - 0.03 * H, hU, hV - hr * 0.6, 0.042 * H, 0.042 * H, P.head);
      if (f > 0.3) {
        const uf = J.chestU + R.dims.sw * 0.7, v0 = J.neckV - 0.005 * H;
        fig.solid(4);
        fig.poly([uf - 1, uf + 1, uf], [v0 - 0.02 * H, v0 - 0.02 * H, v0 - 0.105 * H], 3, P.inner);
        fig.poly([uf - 0.85, uf + 0.85, uf], [v0, v0, v0 - 0.07 * H], 3, P.vneck);
      }
    }
    if (!bride && wed && f > 0.3) {                                               // a white shirt front, and a bow tie under the chin
      const uf = J.chestU + R.dims.sw * 0.7, v0 = J.neckV - 0.005 * H;
      fig.solid(4);
      fig.poly([uf - 1.2, uf + 1.2, uf], [v0 - 0.015 * H, v0 - 0.015 * H, v0 - 0.17 * H], 3, P.shirt);
      fig.poly([uf - 0.55, uf + 0.55, uf + 0.55, uf - 0.55], [v0 - 0.025 * H, v0 - 0.025 * H, v0 - 0.062 * H, v0 - 0.062 * H], 4, P.tie);
    }
    fig.solid(0.96);
    fig.ellipse(hU, hV, hr * 0.95, hr, P.head);                                  // the skull, and fuller cheeks down to a soft chin
    fig.ellipse(hU + hr * 0.05, hV - hr * 0.38, hr * 0.82, hr * 0.64, P.head);
    if (f < 0.8 && f > -0.2) fig.capsule(hU + hr * 0.86, hV - hr * 0.34, hU + hr * 0.86 + 0.014 * H, hV - hr * 0.34 - 0.012 * H, 0.022 * H, 0.012 * H, P.head);   // a nose bump gives a turned face its direction
    if (!bride) for (const k of [1, -1]) if (fig.depth(-hr * 0.12, k * hr * 0.9) > -hr * 0.3) { fig.z(k * hr * 0.9); fig.solid(1); fig.ellipse(hU - hr * 0.12, hV - hr * 0.22, hr * 0.2, hr * 0.25, P.head); }   // ears
    fig.z(0); fig.solid(0);
    lock(fig, P.hair, bride ? DO.bride : DO.groom, hU, hV, hr);
    if (bride) { tress(fig, J, 1); if (f >= 0.85) tress(fig, J, -1); fig.z(0); }
  };
  /** @param {any} fig @param {any} J @param {string} layer */
  const add = (fig, J, layer) => {
    const P = fig.part, d = R.dims, hr = d.headR;
    const hU = J.headU, hV = J.headV;
    if (layer === 'back') {
      fig.z(0);
      if (bride) { if (wed) lock(fig, P.veil, DO.veil, hU, hV, hr); lock(fig, P.mane, DO.mane, hU, hV, hr); if (fig.front < 0.85) tress(fig, J, -1); }
      else if (!wed) { fig.solid(1.1); fig.ellipse(J.neckU - 0.035 * H, J.neckV - 0.005 * H, 0.085 * H, 0.05 * H, P.hood); }   // the hood, down on the shoulders
      fig.z(0); fig.solid(0);
    }
    if (layer === 'body') { fig.z(0); fig.solid(1.54); fig.ellipse(J.chestU, J.neckV - 0.052 * H, d.sw * 0.9, 0.052 * H, P.body); fig.solid(0); }   // shoulders: one slope from the neck into both sleeves
    if (layer === 'body' && bride) {                                            // an A-line skirt from the cardigan's hem to the ankles; crouched, its hem spreads on the ground
      const low = J.hipV < d.hipV - 2, top = J.hipV + (low ? 0.12 : 0.08) * H, foot = low || wed ? 1 : 0.135 * H, vh = J.hipV + (low ? 0.02 : -0.04) * H, vk = foot + (vh - foot) * 0.45;   // the gown reaches the floor
      const w0 = (low ? 0.12 : 0.108) * H, w1 = (low ? 0.2 : wed ? 0.15 : 0.135) * H, w2 = (low ? 0.24 : wed ? 0.2 : 0.16) * H, w3 = (low ? 0.25 : wed ? 0.24 : 0.178) * H;
      fig.z(0); fig.solid(1.05);
      const f1 = Math.max(w3, Math.max(J.footU[0], J.footU[1]) + 0.05 * H), f0 = Math.min(-w3 * 1.04, Math.min(J.footU[0], J.footU[1]) - 0.05 * H);   // the hem opens over the feet of a stride
      fig.poly([-w0, w0, w1, (w2 + f1) / 2, f1, f0, (-w2 + f0) / 2, -w1], [top, top, vh, vk, foot, foot, vk, vh], 8, P.skirt);
      for (const [kz, ku, t] of low ? [[-0.55, 0.3, 0], [0.1, -0.4, 0], [0.62, 0.55, 0]] : [[-0.34, -0.4, 0.2], [0.36, 0.42, 0.34]]) { fig.z(kz * w3); fig.line(ku * w1, vh - (vh - foot) * t, ku * w3 * 0.9, foot + 2, P.fold); }   // two long folds, each from its own height down to the hem
      fig.z(0); fig.solid(0);
    }
    if (layer === 'front' && wed && bride) {                                    // the bouquet where the two hands meet: leaves, then three blooms side by side
      const bu = (J.handU[0] + J.handU[1]) / 2, bv = (J.handV[0] + J.handV[1]) / 2 + 0.025 * H;
      fig.z(0); fig.solid(1); fig.ellipse(bu, bv - 0.01 * H, 0.075 * H, 0.06 * H, P.leaf);
      for (const [kz, dv, part] of /** @type {[number, number, number][]} */ ([[-0.04, 0.012, P.rose], [0.04, 0.012, P.rose], [0, 0.03, P.cream]])) { fig.z(kz * H); fig.ellipse(bu, bv + dv * H, 0.032 * H, 0.032 * H, part); }
      fig.z(0); fig.solid(0);
    }
    if (layer === 'front' && o.camera !== false) {                                                    // the camera: a small body and its lens, on a strap round the neck or up at the eye
      const up = R.cam > 0, cu = up ? J.headU + hr * 0.95 : J.chestU + d.sw * 0.9, cv = up ? J.headV - hr * 0.1 : J.chestV - 0.1 * H, bu = 0.028 * H, bv = 0.038 * H;
      if (!up && fig.front > -0.2) for (const k of [1, -1]) fig.capsuleZ(J.neckU, J.neckV - 0.01 * H, k * 0.05 * H, cu - bu * 0.3, cv + bv, k * 0.02 * H, 0.55, 0.55, P.strap);   // a V from the sides of the neck
      fig.z(0); fig.solid(2); fig.poly([cu - bu, cu + bu, cu + bu, cu - bu], [cv + bv, cv + bv, cv - bv, cv - bv], 4, P.cam);
      fig.poly([cu - bu * 0.5, cu + bu * 0.5, cu + bu * 0.5, cu - bu * 0.5], [cv + bv * 1.5, cv + bv * 1.5, cv + bv, cv + bv], 4, P.cam);   // the viewfinder hump
      fig.solid(1.05); fig.ellipse(cu + 0.045 * H, cv - 0.004 * H, 0.03 * H, 0.03 * H, P.lens); fig.ellipse(cu + 0.05 * H, cv - 0.004 * H, 0.014 * H, 0.014 * H, P.glass); fig.solid(0);
    }
  };
  /** where the front opening runs: down the middle from the front, on the chest's front edge in profile @param {number} a */
  const front = (a) => { const f = Math.max(0, R.fig.front), sw = R.dims.sw; return a - (sw * 0.74 * (1 - f) - sw * 0.075 * f); };
  /** the cardigan: a hem band, a button line with three buttons, ribs @param {number} a @param {number} b @param {number} hemV */
  const knit = (a, b, hemV) => {
    if (b < hemV + 2) return -1;
    const q = front(a), t = (b - hemV) / (0.085 * H);
    if (q > -1.6 && q < 1.6 && t > 0.3 && t < 3.3 && Math.abs(t - Math.round(t)) < 0.14) return 2;     // buttons
    if (q > -0.6 && q < 0.6) return -2;
    return (((Math.round(a) % 3) + 3) % 3) === 0 ? -1 : 0;
  };
  /** the padded vest over the hoodie: open down the front, quilted in bands @param {number} a @param {number} b @param {number} hemV */
  const vest = (a, b, hemV) => {
    if (b < hemV + 1.5) return -1;
    const q = Math.abs(front(a));
    if (q < 2.4) return -2;
    if (q < 3.5) return 1;
    const t = (b - hemV) / (0.062 * H), fr = t - Math.floor(t);
    return fr < 0.17 ? -1 : fr > 0.6 ? 1 : 0;                       // each band: a seam, then its lit top
  };
  /** 예복의 앞판: 드레스는 무늬 없이, 양복은 여밈선과 단추 둘 @param {number} a @param {number} b @param {number} hemV */
  const formal = (a, b, hemV) => {
    if (b < hemV + 1.5) return -1;
    if (bride) return 0;
    const q = front(a), t = (b - hemV) / (0.07 * H);
    return q > -0.6 && q < 0.6 ? (t > 0.6 && t < 2.4 && Math.abs(t - Math.round(t)) < 0.2 ? 2 : -2) : 0;
  };
  R = createBiped({
    H, head: bride ? 0.31 : 0.3, shoulder: 0.02, build: 0.73, across: bride ? 1 : 1.05, waist: bride ? 1.16 : 1.22, limb: bride ? 0.9 : 0.95, leg: bride ? 0.62 : 0.86, shoe: bride ? 0.72 : 1.35, stance: bride ? 1.05 : 1.42, armMid: 0, eyes: false, eyeZ: 0.36, eyeV: 0.14,
    skin: SKIN, outline: OUTLINE, top: bride ? (wed ? GOWN : KNIT) : VEST, legs: bride ? SKIN : wed ? VEST : JEANS, shoes: SHOE, hem: bride ? 0.42 : 0.37, sleeve: bride && wed ? 'short' : 'long',
    folds: 0, z: o.z ?? Z.ACTOR, name: o.name ?? who, light: o.light, shadow: o.shadow, drawHead, bodyPattern: wed ? formal : bride ? knit : vest,
    parts: {
      ...(bride ? { mane: { ramp: HAIR, layer: 'back' }, skirt: { ramp: wed ? GOWN : SKIRT, layer: 'body' }, fold: { ramp: wed ? GOWN : SKIRT, flat: true, base: 1, seam: false, layer: 'body' },
        inner: { ramp: wed ? GOWN : SKIRT, flat: true, base: 4, seam: false, layer: 'head' }, vneck: { ramp: SKIN, flat: true, base: 3, seam: false, layer: 'head' } } : wed ? {} : { hood: { ramp: VEST, base: 1, layer: 'back' } }),
      ...(!wed ? {} : bride ? { veil: { ramp: GOWN, base: 3, layer: 'back' }, leaf: { ramp: POSY, flat: true, base: 1, seam: false, layer: 'front' }, rose: { ramp: POSY, flat: true, base: 3, seam: false, layer: 'front' }, cream: { ramp: POSY, flat: true, base: 4, seam: false, layer: 'front' } }
        : { shirt: { ramp: GOWN, flat: true, base: 4, seam: false, layer: 'head' }, tie: { ramp: INK, flat: true, base: 0, seam: false, layer: 'head' } }),
      hair: { ramp: HAIR, layer: 'head', ...(bride ? { join: 'mane' } : {}) },
      ...(bride ? { tress: { ramp: HAIR, layer: 'head', join: 'hair', seam: false } } : {}),
      strap: { ramp: INK, flat: true, base: 2, seam: false, layer: 'front' }, cam: { ramp: INK, base: 1, seam: false, layer: 'front' },
      lens: { ramp: INK, base: 2, finish: 'gloss', seam: false, layer: 'front' }, glass: { ramp: JEANS, flat: true, base: 1, seam: false, layer: 'front' },
    },
    add,
  });
  const build = R.build; R.build = () => { build(); build(); };   // ponytail: the 'back' layer runs before the head is placed, so the first pass only finds the head
  R.cam = 0; R.sway = 0; R.grin = 0; R.who = who;
  return R;
}

/** both hands on the camera at the eye (call before build, after setting pose.crouch) @param {any} R */
export function aim(R) {
  const d = R.dims, p = R.pose, drop = Math.min(p.crouch, d.hipV - d.shoe - 1), hv = d.shV + 0.05 * d.H + d.headR * 0.8 - drop;
  R.cam = 1; p.hands[0] = p.hands[2] = d.headR * 0.9; p.hands[1] = p.hands[3] = hv; p.handsZ[0] = 0.13 * d.H; p.handsZ[1] = -0.13 * d.H;
}
/** the camera back at the chest, the arms hang @param {any} R */
export function rest(R) { R.cam = 0; R.pose.hands.fill(NaN); R.pose.handsZ.fill(NaN); }
/** the near hand up beside the head, open to the viewer; k = −1..1 swings it @param {any} R @param {number} [k] */
export function wave(R, k = 0) {
  const d = R.dims, p = R.pose;
  p.hands[0] = d.H * (0.03 + 0.03 * k); p.hands[1] = d.shV + 0.2 * d.H; p.handsZ[0] = R.J.sz * (1.7 + 0.25 * k);
}

/** draw the built rig, then its face: eyes with a white and a catch light, brows, a nose shadow, a mouth, a blush, and the groom's glasses
 * @param {any} r @param {any} R @param {number} x @param {number} y @param {number} [z] @param {string} [name] */
export function drawPerson(r, R, x, y, z, name) {
  R.draw(r, x, y, z, name);
  const fig = R.fig, f = fig.front;
  if (f < -0.2) return;
  const b = r.batch, rx = Math.round(x), ry = Math.round(y), d = R.dims, hr = d.headR, bride = R.who === 'bride', fd = fig.facing, ez = hr * 0.36;
  const s = hr / 13, big = s > 0.85, ew = big ? 4 : 3, eh = big ? 3 : 2;                     // the eye: ew wide, a lash row and eh rows under it
  const nearOn = fig.depth(hr * 0.6, ez) > 0.05 * hr, farOn = f > 0.2 && fig.depth(hr * 0.6, -ez) > 0.05 * hr && R.eyeFar.x !== R.eye.x;
  const frontal = f >= 0.9, shut = !!R.pose.blink, up = R.cam > 0;
  b.style(R.styles.eye);
  const ey = ry + R.eye.y, exN = rx + R.eye.x, exF = rx + R.eyeFar.x;
  /** one eye, its box's left column at x0; dir = which way the iris sits (+1 right) @param {number} x0 @param {number} w @param {number} dir */
  const eye = (x0, w, dir) => {
    if (shut) { b.rect(x0, ey, w, 1, LASH); return; }
    const iw = Math.min(3, w - 1), ix = dir >= 1 ? x0 + w - iw : dir <= -1 ? x0 : x0 + ((w - iw) >> 1);   // the iris toward `dir`; |dir| < 1: in the middle (−0.5: the lash runs right)
    b.rect(dir < 0 ? ix : ix - 1, ey - 2, iw + 1, 1, LASH);                                    // the lash line, one px past the iris
    b.rect(ix, ey - 1, iw, eh, LASH);
    b.rect(ix, ey - 1, 1, 1, WHITE);                                                          // catch light, top left
  };
  /** a spectacle rim round an eye box @param {number} x0 @param {number} w */
  const rim = (x0, w) => {
    const t = ey - 4, hh = eh + 5, c = INK[0];
    b.rect(x0 + 1, t, w - 2, 1, c); b.rect(x0 + 1, t + hh - 1, w - 2, 1, c); b.rect(x0, t + 1, 1, hh - 2, c); b.rect(x0 + w - 1, t + 1, 1, hh - 2, c);
  };
  if (!up) {
    if (frontal && nearOn && farOn) {                                                         // from the front: both eyes the same distance from the middle column
      const cx = (exN + exF + 1) >> 1, iw = big ? 3 : 2, g = (s > 0.8 ? 3 : 2) + (bride ? 0 : 1), xl = cx - g - iw + 1, xr = cx + g;
      for (const [ix, out] of [[xl, -1], [xr, 1]]) {
        if (shut) { b.rect(out < 0 ? ix - 1 : ix, ey, iw + 1, 1, LASH); continue; }
        b.rect(out < 0 ? ix - 1 : ix, ey - 2, iw + 1, 1, LASH); b.rect(ix, ey - 1, iw, eh, LASH); b.rect(ix, ey - 1, 1, 1, WHITE);   // a lash line one px longer on the outer side, the iris, a catch light
        b.rect(out < 0 ? ix - 1 : ix, ey - 3 - eh, iw + 1, 1, BROW); b.rect(out < 0 ? ix - 2 : ix + iw + 1, ey - 2 - eh, 1, 1, BROW);       // a soft arch
        if (bride) b.rect(out < 0 ? ix - 2 : ix + iw - 1, ey + eh, 3, 1, BLUSH);
        else { rim(ix - 2, iw + 4); b.rect(out < 0 ? ix - 4 : ix + iw + 2, ey - 2, 2, 1, INK[0]); }
      }
      if (!bride) b.rect(xl + iw + 2, ey - 2, xr - xl - iw - 4, 1, INK[0]);                 // the bridge
    } else if (!bride && nearOn && farOn) {                                                   // his three-quarter face: a rim of its own round each eye and a bridge between them, as from the front, the far lens narrower.
      // (Two rims on one shared wall under one unbroken lash line pulled the eyes together into a scowl.) Columns are counted from the bridge, + toward the far eye.
      const nw = ew - 1, fw = nw - 1, RN = nw + 4, RF = fw + 3, xb = ((exN + exF + 1) >> 1) + fd;   // iris and rim widths, near and far · the bridge, 1 px to the far side: the far rim ends on the cheek's contour
      const at = (/** @type {number} */ q, /** @type {number} */ w) => fd > 0 ? xb + q : xb - q - w + 1;   // the left column of the w columns q … q + w − 1
      for (const [ix, w, out] of [[at(3, fw), fw, fd], [at(-2 - nw, nw), nw, -fd]]) {         // far, near · out = its outer side
        if (shut) b.rect(ix, ey, w, 1, LASH);
        else { b.rect(out < 0 ? ix - 1 : ix, ey - 2, w + 1, 1, LASH); b.rect(ix, ey - 1, w, eh, LASH); if (w > 1) b.rect(ix, ey - 1, 1, 1, WHITE); }
        b.rect(out < 0 ? ix - 1 : ix, ey - 3 - eh, w + 1, 1, BROW);
      }
      const xn = at(-RN, RN), tl = Math.round(hr * 0.55);
      b.rect(fd > 0 ? xn : xn + RN - 1, ey - 2 - eh, 1, 1, BROW);                               // the near brow's outer end drops
      rim(at(1, RF), RF); rim(xn, RN); b.rect(xb, ey - 2, 1, 1, INK[0]);                        // the bridge
      b.rect(fd > 0 ? xn - tl : xn + RN, ey - 2, tl, 1, INK[0]);                                // the temple, back to the ear
    } else {
      if (farOn) { const x0 = exF - 1; eye(x0, ew - 1, fd); b.rect(x0, ey - 6, ew - 1, 1, BROW); if (!bride) { rim(x0 - 1, ew + 1); b.rect(Math.min(x0 + ew, exN - (ew >> 1) - 2), ey - 2, Math.abs(exN - exF) - ew, 1, INK[0]); } }
      if (nearOn) {
        const x0 = exN - (ew >> 1); eye(x0, ew, fd); b.rect(x0 - (fd > 0 ? 0 : -1), ey - 6, ew - 1, 1, BROW); b.rect(fd > 0 ? x0 - 1 : x0 + ew, ey - 5, 1, 1, BROW);
        if (bride) b.rect(x0 - (fd > 0 ? 2 : -ew + 1), ey + eh, 3, 1, BLUSH);
        else { rim(x0 - 2, ew + 4); const tl = Math.round(hr * 0.55); b.rect(fd > 0 ? x0 - 2 - tl : x0 + ew + 2, ey - 2, tl, 1, INK[0]); }   // the temple, back to the ear
      }
    }
  }
  // nose shadow and mouth: between the eyes from the front, toward the facing side when turned
  if (nearOn) {
    const mx = farOn ? (exN + exF) >> 1 : exN + fd * Math.round(hr * 0.3), my = ey + Math.round(hr * 0.56);
    const cx = (exN + exF + 1) >> 1;
    if (!up && farOn) b.rect(frontal ? cx : mx, ey + Math.round(hr * 0.24), 1, 2, SKIN[1]);
    // a smile at every size: the corners of the mouth one px up (in a turned face, the corner on the cheek's side)
    if (frontal && R.grin) { b.rect(cx - 2, my - 1, 5, 1, SKIN[0]); b.rect(cx - 1, my - 1, 3, 1, WHITE); b.rect(cx - 1, my, 3, 1, MOUTH); }   // 활짝: teeth between the corners, the lower lip under them
    else if (frontal) { b.rect(cx - 1, my, 3, 1, MOUTH); b.rect(cx - 2, my - 1, 1, 1, MOUTH); b.rect(cx + 2, my - 1, 1, 1, MOUTH); }
    else if (farOn) { b.rect(mx - 1, my, 3, 1, MOUTH); b.rect(mx - 1 - (fd > 0 ? 1 : -3), my - 1, 1, 1, MOUTH); }
    else { b.rect(fd > 0 ? mx - 1 : mx, my, 2, 1, MOUTH); b.rect(fd > 0 ? mx - 2 : mx + 2, my - 1, 1, 1, MOUTH); }
  }
}
