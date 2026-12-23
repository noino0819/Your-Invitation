// @ts-check
// 두 사람 (createBiped, 키 96 px 기준). 화풍의 기준은 두 사람이 준 도트 그림 두 장: 3등신, 큰 머리, 몸에 붙은 팔, 흰자·눈썹·입이 있는 얼굴.
// 생김새는 `look` 하나로 정한다 (LOOKS: invitation.config.js 의 people.<bride|groom>.look 이 기본값 위에 덮인다). 고를 수 있는 값은 CHOICES.
// 기본값 = 이 청첩장의 두 사람:
//   bride 자리 = 가르마 탄 긴 머리 · 하늘색 골지 가디건(브이넥 안에 아이보리) · 아이보리 긴 치마 · 검은 플랫
//   groom 자리 = 볼륨 있는 짧은 머리 · 검은 뿔테 안경 · 검은 패딩 조끼와 후드 · 청바지 · 운동화
// 'bride' · 'groom' 은 자리 이름이다 (왼쪽에 서는 사람 · 오른쪽에 서는 사람): 어느 자리든 어떤 생김새든 된다.
// art/opening, art/room, art/road 의 people.js 는 이 파일의 사본이다 (스킬의 개발 서버가 폴더 밖 링크를 막는다): 여기서 고치고 복사한다.
// 스튜디오(studio/scene.html)는 사본 대신 이 파일을 쓴다.
import { createBiped, rampFrom, Z, paletteBudget, hexToOklab } from './engine/pixelcore.js';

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
/** 예복 (createPerson 의 `wed`): 드레스·면사포·셔츠의 흰색, 부케의 색 (잎 어두운 쪽, 잎, 장미 어두운 쪽, 장미, 크림) */
export const GOWN = rampFrom([0x7c8294, 0xaeb4c4, 0xd6dae4, 0xf0f2f6, 0xffffff], 6);
export const POSY = [0x3c6e2c, 0x59953e, 0xc8706c, 0xf0a8a0, 0xfaf6ea];

// ---- 고를 수 있는 색. 옷감은 가운데 색 하나(색상°, 채도, 밝기)에서 다섯 단을 낸다: 어두운 쪽은 파랑으로, 밝은 쪽은 노랑으로 조금 기운다
const hsl = (/** @type {number} */ h, /** @type {number} */ s, /** @type {number} */ l) => {
  const f = (/** @type {number} */ n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return (f(0) << 16) | (f(8) << 8) | f(4);
};
const cloth = (/** @type {number} */ h, /** @type {number} */ s, /** @type {number} */ l) => rampFrom([-0.3, -0.15, 0, 0.12, 0.23].map((d, i) => hsl((h + (i < 2 ? (h > 60 && h < 240 ? 6 : -6) * (2 - i) : (h > 60 && h < 240 ? -4 : 4) * (i - 2)) + 360) % 360, s * (d > 0 ? 1 - d : 1), Math.max(0.06, Math.min(0.97, l + d * (l > 0.8 ? 0.8 : 1))))), 6);
/** 피부: 살의 여섯 단과 그 얼굴의 표시 (속눈썹·눈썹·입·볼·흰자) */
export const SKINS = /** @type {Record<string, { skin: number[], face: number[] }>} */ ({
  light: { skin: SKIN, face: FACE },
  fair: { skin: [0x98685a, 0xe8bea6, 0xf8dac6, 0xf8dac6, 0xf8dac6, 0xfce8da], face: [0x1a1214, 0x6a4c40, 0xc06a66, 0xf0aaa0, 0xfffaf4] },
  tan: { skin: [0x74432e, 0xc48c62, 0xdcaa80, 0xdcaa80, 0xdcaa80, 0xe8be98], face: [0x1a1214, 0x4a3026, 0xa8504a, 0xcc806a, 0xfff8f0] },
  brown: { skin: [0x54301f, 0x9a6842, 0xb6845a, 0xb6845a, 0xb6845a, 0xc89a70], face: [0x140e0e, 0x2e1c14, 0x8c3c38, 0xa4604c, 0xfff8f0] },
  deep: { skin: [0x38201a, 0x6c432e, 0x885a3e, 0x885a3e, 0x885a3e, 0x9c6e50], face: [0x0e0a0a, 0x1c110e, 0x6a2a2c, 0x784434, 0xfff4e8] },
});
export const HAIRS = /** @type {Record<string, number[]>} */ ({
  black: HAIR, darkbrown: [0x1a100c, 0x30201a, 0x4a3226, 0x664838], brown: [0x2a180e, 0x4c2e1a, 0x704626, 0x946238], lightbrown: [0x4a2e18, 0x7a5028, 0xa4743c, 0xc89a58],
  blonde: [0x7a5a28, 0xb08c44, 0xd8b868, 0xf0d890], red: [0x3c140c, 0x6c2814, 0x9c4020, 0xc46434], gray: [0x3a3a40, 0x5e5e66, 0x86868e, 0xb0b0b8], pink: [0x7a3848, 0xb85c74, 0xe08ca0, 0xf4b8c4],
});
export const CLOTHS = /** @type {Record<string, number[]>} */ ({
  sky: KNIT, cream: SKIRT, black: VEST, denim: JEANS,
  white: cloth(40, 0.2, 0.9), pink: cloth(350, 0.6, 0.8), red: cloth(356, 0.62, 0.5), burgundy: cloth(345, 0.5, 0.3), mustard: cloth(42, 0.68, 0.56), camel: cloth(30, 0.38, 0.6),
  brown: cloth(24, 0.4, 0.34), sage: cloth(100, 0.2, 0.56), green: cloth(150, 0.36, 0.34), mint: cloth(165, 0.36, 0.74), navy: cloth(222, 0.46, 0.25), lavender: cloth(265, 0.4, 0.74),
  gray: cloth(220, 0.06, 0.58), charcoal: cloth(225, 0.1, 0.3),
});
export const SHOES = /** @type {Record<string, number[]>} */ ({ black: SHOE, white: [0x8a8a92, 0xb8b8be, 0xdcdce0, 0xf4f4f4], brown: [0x2a1810, 0x482c1c, 0x6a4428, 0x8c5e3a] });
/** 안경테의 색 (none = 안경 없음) */
export const RIMS = /** @type {Record<string, number>} */ ({ black: INK[0], brown: 0x5a3a24, gold: 0xa8843c, silver: 0x8a9098 });
/** 스튜디오가 보여 주는 선택지: look 의 열쇠마다 고를 수 있는 값 */
export const CHOICES = {
  body: ['a', 'b'], skin: Object.keys(SKINS), hair: ['long', 'longBangs', 'bob', 'bobBangs', 'bun', 'pony', 'short', 'part', 'crop'], hairColor: Object.keys(HAIRS), glasses: ['none', ...Object.keys(RIMS)], blush: [true, false],
  top: ['cardigan', 'vest', 'knit', 'shirt', 'hoodie', 'stripe'], topColor: Object.keys(CLOTHS), bottom: ['skirt', 'pants'], bottomColor: Object.keys(CLOTHS), shoes: Object.keys(SHOES),
  wed: ['dress', 'suit'], wedColor: ['black', 'navy', 'charcoal', 'gray', 'camel', 'white'],
};
export const DEFAULT_LOOKS = {
  bride: { body: 'a', skin: 'fair', hair: 'bobBangs', hairColor: 'brown', glasses: 'none', blush: true, top: 'knit', topColor: 'mustard', bottom: 'skirt', bottomColor: 'white', shoes: 'brown', wed: 'dress', wedColor: 'white' },
  groom: { body: 'b', skin: 'tan', hair: 'part', hairColor: 'darkbrown', glasses: 'none', blush: false, top: 'shirt', topColor: 'white', bottom: 'pants', bottomColor: 'navy', shoes: 'white', wed: 'suit', wedColor: 'navy' },
};
/** a look with every key set to something CHOICES lists: what is missing or unknown falls back to that place's default
 * @param {'bride' | 'groom'} who @param {any} [look] */
export function lookOf(who, look) {
  const out = /** @type {any} */ ({ ...DEFAULT_LOOKS[who] });
  for (const k of Object.keys(out)) if (look && /** @type {any} */ (CHOICES)[k].includes(look[k])) out[k] = look[k];
  return out;
}
const uniq = (/** @type {any[]} */ list) => list.filter((r, i) => r && list.indexOf(r) === i);
/** how light a cloth is: the relative luminance of its middle step */
const lum = (/** @type {number[]} */ r) => { const c = r[r.length >> 1], f = (/** @type {number} */ v) => ((v / 255) ** 2.2); return 0.2126 * f(c >> 16) + 0.7152 * f((c >> 8) & 255) + 0.0722 * f(c & 255); };
const CFG = /** @type {any} */ (globalThis).__invite?.people ?? {};
/** 이 청첩장의 두 사람 */
export const LOOKS = { bride: lookOf('bride', CFG.bride?.look), groom: lookOf('groom', CFG.groom?.look) };
/** the ramps a look wears @param {any} look */
export const rampsOf = (look) => ({ skin: SKINS[look.skin].skin, face: SKINS[look.skin].face, hair: HAIRS[look.hairColor], top: CLOTHS[look.topColor], bottom: CLOTHS[look.bottomColor],
  shoes: SHOES[look.shoes], suit: CLOTHS[look.wedColor], rim: look.glasses === 'none' ? null : RIMS[look.glasses],
  inner: look.top !== 'cardigan' ? null : lum(CLOTHS[look.bottomColor]) >= 0.2 ? CLOTHS[look.bottomColor] : SKIRT });   // under a cardigan: the skirt's cloth when that is pale, else cream
const RB = rampsOf(LOOKS.bride), RG = rampsOf(LOOKS.groom);
/** every ramp the two wear in their own clothes: a scene's palette takes these */
export const PEOPLE_RAMPS = uniq([RB.skin, RG.skin, RB.hair, RG.hair, RB.top, RB.bottom, RG.top, RG.bottom, INK, RB.shoes, RG.shoes, RB.face, RG.face,
  ...[RB.rim, RG.rim].filter((c) => c !== null && c !== INK[0]).map((c) => [c]), RB.inner, RG.inner]);
/** 예복의 색: PEOPLE_RAMPS 에는 넣지 않는다 (예복을 입히는 장면만 자기 팔레트에 더한다) */
export const WED_RAMPS = uniq([GOWN, ...([LOOKS.bride, LOOKS.groom].some((l) => l.wed === 'dress') ? [POSY] : []), ...[[LOOKS.bride, RB], [LOOKS.groom, RG]].filter(([l]) => l.wed === 'suit').map(([, r]) => r.suit)]).filter((r) => !PEOPLE_RAMPS.includes(r));
// what a lamp makes of them (a lit room's palette mixes these with its lamps): by how light the cloth is
const WORN = [RB.top, RB.bottom, RG.top, RG.bottom];
/** soft: all but the black cloth, under a dim lamp · bright: skin and pale cloth right under a lamp · dark: hair and black cloth · skins */
export const LIT = { soft: uniq([RB.skin, RG.skin, ...WORN.filter((r) => lum(r) >= 0.08), RB.face, RG.face]), bright: uniq([RB.skin, RG.skin, ...WORN.filter((r) => lum(r) >= 0.2), RB.face, RG.face]),
  dark: uniq([RB.hair, RG.hair, ...WORN.filter((r) => lum(r) < 0.08)]), skins: uniq([RB.skin, RG.skin]) };
/** buildPalette for a scene with the two in it. The default pair fits every scene's 256 colours; a pair in more ramps (two skins, two
 * hair colours, …) can pass it, and then the closest pairs of colours merge, the later of the two going, until it fits: tones a
 * viewer cannot tell apart after the snap. @param {any} spec buildPalette's @returns {number[]} */
export function fitPalette(spec) {
  const cols = paletteBudget(spec).colors.slice(), lab = cols.map(hexToOklab);
  while (cols.length > 256) {
    let best = Infinity, drop = -1;
    for (let j = 1; j < cols.length; j++) for (let i = 0; i < j; i++) { const d = Math.hypot(lab[i][0] - lab[j][0], lab[i][1] - lab[j][1], lab[i][2] - lab[j][2]); if (d < best) { best = d; drop = j; } }
    cols.splice(drop, 1); lab.splice(drop, 1);
  }
  return cols;
}
const OUTLINE = 0x161214;

// 머리 모양: 머리 반지름 단위의 꼭짓점 x,y (x = 바라보는 쪽 +, y = 위 +, 원점 = 머리 중심). 시점 셋: 옆 · 반측면 · 정면.
const DO = {
  // 뒤로 넘어가 어깨 뒤로 떨어지는 긴 머리 (몸 뒤에 그린다)
  mane: [
    [0.30, 1.05, -0.50, 1.12, -1.05, 0.72, -1.22, 0, -1.25, -1, -1.18, -1.7, -0.95, -2.05, -0.40, -2.05, -0.15, -1.3, 0.05, -0.3],
    [0.50, 1.05, -0.50, 1.10, -1.02, 0.72, -1.20, 0, -1.26, -1, -1.25, -1.7, -1.00, -2.05, 0.35, -2.05, 0.72, -1.7, 0.80, -0.5],
    [0.50, 1.05, -0.50, 1.05, -1.00, 0.70, -1.16, 0, -1.24, -1, -1.30, -1.7, -1.05, -2.05, 1.05, -2.05, 1.30, -1.7, 1.20, -0.5],
  ],
  // 정수리에서 가르마를 타고 얼굴 양옆을 따라 턱까지 (이마는 가르마 아래로 둥글게 열린다)
  long: [
    [-1.12, -2.0, -1.22, -0.6, -1.04, 0.72, -0.66, 1.06, -0.25, 1.18, 0.20, 1.14, 0.55, 0.96, 0.72, 0.64, 0.71, 0.60, 0.70, 0.58, 0.69, 0.57, 0.67, 0.56, 0.62, 0.55, 0.20, 0.48, -0.12, 0.05, -0.22, -0.6, -0.35, -2.0],
    [-1.12, -1.1, -1.18, -0.1, -1.02, 0.72, -0.64, 1.05, -0.10, 1.17, 0.44, 1.08, 0.84, 0.76, 1.00, 0.10, 0.98, -0.75, 0.86, -0.70, 0.82, 0.10, 0.66, 0.56, 0.36, 0.78, -0.05, 0.56, -0.34, 0.10, -0.44, -0.55, -0.50, -1.1],
    [-1.08, -1.1, -1.14, -0.1, -0.98, 0.72, -0.62, 1.05, 0, 1.07, 0.62, 1.05, 0.98, 0.72, 1.14, -0.10, 1.08, -1.10, 0.80, -1.10, 0.74, 0.05, 0.50, 0.56, 0, 0.80, -0.50, 0.56, -0.74, 0.05, -0.78, -0.55, -0.80, -1.1],
  ],
  // 두상보다 한 치수 큰 윗머리, 옆은 귀 위에서 끝나고, 앞머리는 안경 바로 위까지 내려오되 갈라진다
  short: [
    [-0.62, -0.62, -1.04, -0.20, -1.18, 0.40, -1.00, 0.95, -0.50, 1.28, 0.10, 1.34, 0.62, 1.20, 0.98, 0.88, 1.06, 0.52, 1.00, 0.26, 0.84, 0.32, 0.70, 0.22, 0.52, 0.38, 0.38, 0.20, 0.22, 0.30, 0.10, 0.05, 0.06, -0.30, -0.08, -0.28, -0.14, 0.02, -0.34, -0.06, -0.38, -0.30, -0.40, -0.55],
    [-0.96, -0.50, -1.14, -0.05, -1.17, 0.55, -0.94, 1.05, -0.46, 1.30, 0.12, 1.33, 0.64, 1.22, 1.00, 0.92, 1.10, 0.55, 1.04, 0.18, 0.96, 0.00, 0.86, 0.28, 0.70, 0.50, 0.50, 0.24, 0.28, 0.44, 0.02, 0.22, -0.24, 0.38, -0.42, 0.16, -0.46, -0.28, -0.58, -0.24, -0.62, 0.04, -0.94, 0.02],
    [-0.98, -0.30, -1.10, 0.20, -1.14, 0.70, -0.90, 1.12, -0.45, 1.30, 0.10, 1.33, 0.60, 1.24, 0.98, 0.98, 1.14, 0.55, 1.08, 0.10, 0.98, -0.30, 0.84, -0.28, 0.82, 0.30, 0.62, 0.52, 0.42, 0.26, 0.16, 0.46, -0.14, 0.22, -0.44, 0.40, -0.70, 0.20, -0.84, 0.34, -0.86, 0.00, -0.84, -0.28],
  ],
  // 단발: 가르마는 같고 턱 아래에서 안으로 말려 끝난다 · 그 뒤통수 쪽 (목덜미까지, 몸 뒤에 그린다)
  bob: [
    [-1.12, -1.2, -1.22, -0.5, -1.04, 0.72, -0.66, 1.06, -0.25, 1.18, 0.20, 1.14, 0.55, 0.96, 0.72, 0.64, 0.71, 0.60, 0.70, 0.58, 0.69, 0.57, 0.67, 0.56, 0.62, 0.55, 0.20, 0.48, -0.12, 0.05, -0.16, -0.6, -0.3, -1.2],
    [-1.10, -1.25, -1.18, -0.1, -1.02, 0.72, -0.64, 1.05, -0.10, 1.17, 0.44, 1.08, 0.84, 0.76, 1.02, 0.10, 1.0, -0.9, 0.76, -0.95, 0.78, 0.10, 0.66, 0.56, 0.36, 0.78, -0.05, 0.56, -0.34, 0.10, -0.44, -0.55, -0.52, -1.25],
    [-1.06, -1.25, -1.16, -0.1, -0.98, 0.72, -0.62, 1.05, 0, 1.07, 0.62, 1.05, 0.98, 0.72, 1.16, -0.10, 1.06, -1.25, 0.76, -1.25, 0.74, 0.05, 0.50, 0.56, 0, 0.80, -0.50, 0.56, -0.74, 0.05, -0.78, -0.55, -0.76, -1.25],
  ],
  nape: [
    [0.30, 1.05, -0.50, 1.12, -1.05, 0.72, -1.22, 0, -1.25, -0.7, -1.14, -1.22, -0.85, -1.32, -0.40, -1.28, -0.15, -1.0, 0.05, -0.3],
    [0.50, 1.05, -0.50, 1.10, -1.02, 0.72, -1.20, 0, -1.24, -0.7, -1.14, -1.24, -0.75, -1.32, 0.35, -1.3, 0.74, -1.15, 0.80, -0.5],
    [0.50, 1.05, -0.50, 1.05, -1.00, 0.70, -1.16, 0, -1.2, -0.7, -1.1, -1.25, -0.7, -1.32, 0.7, -1.32, 1.1, -1.25, 1.20, -0.5],
  ],
  // 앞머리: 이마를 덮고 눈썹 위에서 끝난다 (cap 위에 덧그린다)
  fringe: [
    [0.1, 0.55, 0.3, 1.0, 0.55, 0.98, 0.78, 0.8, 0.9, 0.5, 0.92, 0.26, 0.8, 0.2, 0.6, 0.22, 0.4, 0.3, 0.2, 0.42],
    [-0.45, 0.60, -0.2, 0.98, 0.3, 1.05, 0.75, 0.85, 0.98, 0.45, 0.97, 0.24, 0.7, 0.18, 0.35, 0.26, -0.05, 0.22, -0.38, 0.3],
    [-0.80, 0.62, -0.5, 0.95, 0, 1.0, 0.5, 0.95, 0.80, 0.62, 0.78, 0.30, 0.45, 0.22, 0, 0.26, -0.45, 0.22, -0.78, 0.30],
  ],
  // 올린 머리 · 짧게 친 머리: 이마선을 따라 뒤로 넘기고 옆은 귀 위에서 끝난다
  up: [
    [-0.9, -0.6, -1.12, -0.1, -1.04, 0.72, -0.66, 1.06, -0.25, 1.18, 0.20, 1.14, 0.55, 0.96, 0.76, 0.6, 0.74, 0.44, 0.5, 0.46, 0.2, 0.4, 0.0, 0.2, -0.12, -0.1, -0.3, -0.35, -0.5, -0.55, -0.7, -0.62],
    [-1.06, -0.45, -1.14, 0.1, -1.02, 0.72, -0.64, 1.05, -0.10, 1.17, 0.44, 1.08, 0.84, 0.76, 0.98, 0.35, 0.96, 0.0, 0.84, 0.05, 0.72, 0.44, 0.40, 0.64, -0.05, 0.54, -0.34, 0.2, -0.44, -0.2, -0.6, -0.5],
    [-0.98, -0.15, -1.04, 0.3, -0.96, 0.72, -0.62, 1.05, 0, 1.08, 0.62, 1.05, 0.96, 0.72, 1.04, 0.3, 0.98, -0.15, 0.84, -0.1, 0.78, 0.3, 0.50, 0.58, 0, 0.68, -0.50, 0.58, -0.78, 0.3, -0.84, -0.1],
  ],
  // 옆가르마: 한쪽에서 가르마를 타 앞머리를 반대쪽 눈썹 위로 쓸어 넘긴 짧은 머리
  part: [
    [-0.62, -0.62, -1.04, -0.20, -1.16, 0.40, -1.00, 0.95, -0.50, 1.26, 0.10, 1.30, 0.60, 1.16, 0.94, 0.86, 1.02, 0.52, 0.98, 0.3, 0.8, 0.26, 0.55, 0.32, 0.3, 0.34, 0.12, 0.2, 0.06, -0.30, -0.08, -0.28, -0.2, -0.1, -0.40, -0.55],
    [-0.96, -0.50, -1.14, -0.05, -1.17, 0.55, -0.94, 1.05, -0.46, 1.28, 0.12, 1.30, 0.64, 1.18, 0.98, 0.9, 1.06, 0.55, 1.0, 0.24, 0.8, 0.3, 0.5, 0.4, 0.2, 0.52, -0.1, 0.6, -0.36, 0.3, -0.46, -0.28, -0.6, -0.1, -0.94, 0.02],
    [-0.98, -0.30, -1.10, 0.20, -1.12, 0.70, -0.88, 1.10, -0.40, 1.28, 0.10, 1.30, 0.60, 1.20, 0.96, 0.96, 1.12, 0.55, 1.06, 0.10, 0.98, -0.30, 0.86, -0.28, 0.84, 0.24, 0.5, 0.3, 0.1, 0.44, -0.3, 0.62, -0.5, 0.84, -0.84, -0.28],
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

/** 머리 모양: cap = 얼굴 둘레의 모양(DO) · mane = 몸 뒤로 떨어지는 모양 · fringe = 앞머리 · tress = 어깨 앞으로 넘어오는 가닥 · ears = 귀가 보인다 ·
 * bun = 정수리 뒤의 동그란 묶음 · tail = 뒤통수에서 늘어지는 묶음 */
const STYLES = /** @type {Record<string, { cap: number[][], mane?: number[][], fringe?: number[][], tress?: boolean, ears?: boolean, bun?: boolean, tail?: boolean }>} */ ({
  long: { cap: DO.long, mane: DO.mane, tress: true },
  longBangs: { cap: DO.long, mane: DO.mane, tress: true, fringe: DO.fringe },
  bob: { cap: DO.bob, mane: DO.nape },
  bobBangs: { cap: DO.bob, mane: DO.nape, fringe: DO.fringe },
  bun: { cap: DO.up, ears: true, bun: true },
  pony: { cap: DO.up, ears: true, tail: true },
  short: { cap: DO.short, ears: true },
  part: { cap: DO.part, ears: true },
  crop: { cap: DO.up, ears: true },
});

/** @param {'bride' | 'groom'} who   the place: bride stands on the left, groom on the right
 * @param {{ H?: number, z?: number, name?: string, light?: [number, number], shadow?: any, camera?: boolean, wed?: boolean, look?: any }} [o]   camera: false = empty-handed · look: instead of LOOKS[who]
 * wed: true = 예복 (look.wed). dress = 흰 드레스(바닥까지 오는 치마)·면사포·두 손에 든 부케(두 손을 앞으로 모은 포즈에서), suit = 양복(look.wedColor)·흰 셔츠·보타이
 * `rig.cam` = 0: the camera hangs at the chest on its strap · 1: held to the eye (`aim(rig)`) · `rig.sway` = px the hair ends trail (a scene's wind or the walk)
 * `rig.grin` = 1: from the front the smile opens and shows teeth (a face small in its frame: the closed smile is 5 px of pink)
 * `rig.look`, `rig.ramps` = what it wears (rampsOf)
 * draw with `drawPerson`: it adds the face (eyes, brows, mouth, glasses) */
export function createPerson(who, o = {}) {
  const H = o.H ?? 96, wed = !!o.wed, look = o.look ? lookOf(who, o.look) : LOOKS[who], C = rampsOf(look), slim = look.body === 'a', st = STYLES[look.hair];
  // what is worn: the wedding clothes replace the top and the bottom
  const top = wed ? (look.wed === 'dress' ? 'gown' : 'suit') : look.top, skirt = wed ? look.wed === 'dress' : look.bottom === 'skirt', gown = top === 'gown', suit = top === 'suit';
  const TOP = gown ? GOWN : suit ? C.suit : C.top, BOTTOM = gown ? GOWN : suit ? C.suit : C.bottom, INNER = gown ? GOWN : C.inner;
  const open = top === 'cardigan' || gown, hood = top === 'vest' || top === 'hoodie', collar = top === 'shirt';   // open: a V neck down to an inner top · hood: one lies on the shoulders · collar: a shirt's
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
    if (open) {                                                                  // a V neck: skin down to the cream top under the cardigan
      fig.capsule(J.neckU, J.neckV - 0.03 * H, hU, hV - hr * 0.6, 0.042 * H, 0.042 * H, P.head);
      if (f > 0.3) {
        const uf = J.chestU + R.dims.sw * 0.7, v0 = J.neckV - 0.005 * H;
        fig.solid(4);
        fig.poly([uf - 1, uf + 1, uf], [v0 - 0.02 * H, v0 - 0.02 * H, v0 - 0.105 * H], 3, P.inner);
        fig.poly([uf - 0.85, uf + 0.85, uf], [v0, v0, v0 - 0.07 * H], 3, P.vneck);
      }
    }
    if (collar) {                                                                // a shirt: the neck, and from the front two collar points over a small V of skin
      fig.capsule(J.neckU, J.neckV - 0.03 * H, hU, hV - hr * 0.6, 0.042 * H, 0.042 * H, P.head);
      if (f > 0.3) {
        const uf = J.chestU + R.dims.sw * 0.7, v0 = J.neckV - 0.005 * H;
        fig.solid(4);
        fig.poly([uf - 0.7, uf + 0.7, uf], [v0, v0, v0 - 0.05 * H], 3, P.vneck);
        fig.poly([uf - 1.5, uf - 0.5, uf - 0.25, uf - 1.1], [v0 + 0.004 * H, v0 + 0.004 * H, v0 - 0.062 * H, v0 - 0.04 * H], 4, P.collar);
        fig.poly([uf + 0.5, uf + 1.5, uf + 1.1, uf + 0.25], [v0 + 0.004 * H, v0 + 0.004 * H, v0 - 0.04 * H, v0 - 0.062 * H], 4, P.collar);
      }
    }
    if (suit && f > 0.3) {                                                        // a white shirt front, and a bow tie under the chin
      const uf = J.chestU + R.dims.sw * 0.7, v0 = J.neckV - 0.005 * H;
      fig.solid(4);
      fig.poly([uf - 1.2, uf + 1.2, uf], [v0 - 0.015 * H, v0 - 0.015 * H, v0 - 0.17 * H], 3, P.shirt);
      fig.poly([uf - 0.55, uf + 0.55, uf + 0.55, uf - 0.55], [v0 - 0.025 * H, v0 - 0.025 * H, v0 - 0.062 * H, v0 - 0.062 * H], 4, P.tie);
    }
    fig.solid(0.96);
    fig.ellipse(hU, hV, hr * 0.95, hr, P.head);                                  // the skull, and fuller cheeks down to a soft chin
    fig.ellipse(hU + hr * 0.05, hV - hr * 0.38, hr * 0.82, hr * 0.64, P.head);
    if (f < 0.8 && f > -0.2) fig.capsule(hU + hr * 0.86, hV - hr * 0.34, hU + hr * 0.86 + 0.014 * H, hV - hr * 0.34 - 0.012 * H, 0.022 * H, 0.012 * H, P.head);   // a nose bump gives a turned face its direction
    if (st.ears) for (const k of [1, -1]) if (fig.depth(-hr * 0.12, k * hr * 0.9) > -hr * 0.3) { fig.z(k * hr * 0.9); fig.solid(1); fig.ellipse(hU - hr * 0.12, hV - hr * 0.22, hr * 0.2, hr * 0.25, P.head); }   // ears
    fig.z(0); fig.solid(0);
    lock(fig, P.hair, st.cap, hU, hV, hr);
    if (st.fringe) lock(fig, P.hair, st.fringe, hU, hV, hr);
    if (st.tress) { tress(fig, J, 1); if (f >= 0.85) tress(fig, J, -1); fig.z(0); }
  };
  /** @param {any} fig @param {any} J @param {string} layer */
  const add = (fig, J, layer) => {
    const P = fig.part, d = R.dims, hr = d.headR;
    const hU = J.headU, hV = J.headV;
    if (layer === 'back') {
      fig.z(0);
      if (hood) { fig.solid(1.1); fig.ellipse(J.neckU - 0.035 * H, J.neckV - 0.005 * H, 0.085 * H, 0.05 * H, P.hood); }   // the hood, down on the shoulders
      if (gown) lock(fig, P.veil, DO.veil, hU, hV, hr);
      if (st.mane) lock(fig, P.mane, st.mane, hU, hV, hr);
      if (st.bun) { fig.solid(1); fig.ellipse(hU - hr * 0.66, hV + hr * 0.92, hr * 0.46, hr * 0.42, P.mane); fig.solid(0); }                     // on the crown, toward the back
      if (st.tail) { const s = R.sway || 0; fig.solid(1); fig.ellipse(hU - hr * 0.98, hV + hr * 0.5, hr * 0.3, hr * 0.3, P.mane);              // the tie, then the tail down the back
        fig.capsule(hU - hr * 1.12, hV + hr * 0.4, hU - hr * 1.2 - s * 0.5, hV - hr * 0.6, hr * 0.36, hr * 0.34, P.mane); fig.capsule(hU - hr * 1.2 - s * 0.5, hV - hr * 0.6, hU - hr * 1.05 - s, hV - hr * 1.5, hr * 0.34, hr * 0.16, P.mane); fig.solid(0); }
      if (st.tress && fig.front < 0.85) tress(fig, J, -1);
      fig.z(0); fig.solid(0);
    }
    if (layer === 'body') { fig.z(0); fig.solid(1.54); fig.ellipse(J.chestU, J.neckV - 0.052 * H, d.sw * 0.9, 0.052 * H, P.body); fig.solid(0); }   // shoulders: one slope from the neck into both sleeves
    if (layer === 'body' && skirt) {                                            // an A-line skirt from the top's hem to the ankles; crouched, its hem spreads on the ground
      const low = J.hipV < d.hipV - 2, top = J.hipV + (low ? 0.12 : 0.08) * H, foot = low || gown ? 1 : 0.135 * H, vh = J.hipV + (low ? 0.02 : -0.04) * H, vk = foot + (vh - foot) * 0.45;   // the gown reaches the floor
      const w0 = (low ? 0.12 : 0.108) * H, w1 = (low ? 0.2 : gown ? 0.15 : 0.135) * H, w2 = (low ? 0.24 : gown ? 0.2 : 0.16) * H, w3 = (low ? 0.25 : gown ? 0.24 : 0.178) * H;
      fig.z(0); fig.solid(1.05);
      const f1 = Math.max(w3, Math.max(J.footU[0], J.footU[1]) + 0.05 * H), f0 = Math.min(-w3 * 1.04, Math.min(J.footU[0], J.footU[1]) - 0.05 * H);   // the hem opens over the feet of a stride
      fig.poly([-w0, w0, w1, (w2 + f1) / 2, f1, f0, (-w2 + f0) / 2, -w1], [top, top, vh, vk, foot, foot, vk, vh], 8, P.skirt);
      for (const [kz, ku, t] of low ? [[-0.55, 0.3, 0], [0.1, -0.4, 0], [0.62, 0.55, 0]] : [[-0.34, -0.4, 0.2], [0.36, 0.42, 0.34]]) { fig.z(kz * w3); fig.line(ku * w1, vh - (vh - foot) * t, ku * w3 * 0.9, foot + 2, P.fold); }   // two long folds, each from its own height down to the hem
      fig.z(0); fig.solid(0);
    }
    if (layer === 'front' && gown) {                                            // the bouquet where the two hands meet: leaves, then three blooms side by side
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
  // the top's own marks, by what it is: (a across, b up, the hem's height) → tone steps
  const PATTERN = /** @type {Record<string, (a: number, b: number, hemV: number) => number>} */ ({
    /** a hem band, a button line with three buttons, ribs */
    cardigan(a, b, hemV) {
      if (b < hemV + 2) return -1;
      const q = front(a), t = (b - hemV) / (0.085 * H);
      if (q > -1.6 && q < 1.6 && t > 0.3 && t < 3.3 && Math.abs(t - Math.round(t)) < 0.14) return 2;     // buttons
      if (q > -0.6 && q < 0.6) return -2;
      return (((Math.round(a) % 3) + 3) % 3) === 0 ? -1 : 0;
    },
    /** the padded vest over the hoodie: open down the front, quilted in bands */
    vest(a, b, hemV) {
      if (b < hemV + 1.5) return -1;
      const q = Math.abs(front(a));
      if (q < 2.4) return -2;
      if (q < 3.5) return 1;
      const t = (b - hemV) / (0.062 * H), fr = t - Math.floor(t);
      return fr < 0.17 ? -1 : fr > 0.6 ? 1 : 0;                       // each band: a seam, then its lit top
    },
    /** 니트: 밑단과 목둘레의 골지 띠 */
    knit: (a, b, hemV) => (b < hemV + 2.5 ? -1 : 0),
    /** 셔츠: 앞단 선과 단추 넷 */
    shirt(a, b, hemV) {
      const q = front(a), t = (b - hemV) / (0.07 * H);
      return q > -0.6 && q < 0.6 ? (t > 0.4 && t < 4.4 && Math.abs(t - Math.round(t)) < 0.16 ? -2 : -1) : 0;
    },
    /** 후드티: 밑단 띠, 앞주머니, 끈 둘 */
    hoodie(a, b, hemV) {
      if (b < hemV + 2) return -1;
      const q = front(a), t = (b - hemV) / H;
      if (t > 0.045 && t < 0.11 && Math.abs(q) < R.dims.sw * 0.5) return t > 0.1 || Math.abs(q) > R.dims.sw * 0.5 - 1 ? -1 : 0;   // the pocket: its top edge and its two sides
      if (t > 0.17 && t < 0.26 && Math.abs(Math.abs(q) - 1.6) < 0.5) return 2;                                                  // the strings
      return 0;
    },
    /** 줄무늬 티: 가로 줄 */
    stripe: (a, b, hemV) => (b < hemV + 1 ? -1 : Math.floor((b - hemV) / (0.034 * H)) % 2 ? -2 : 0),
    /** 드레스: 무늬 없이 */
    gown: (a, b, hemV) => (b < hemV + 1.5 ? -1 : 0),
    /** 양복: 여밈선과 단추 둘 */
    suit(a, b, hemV) {
      if (b < hemV + 1.5) return -1;
      const q = front(a), t = (b - hemV) / (0.07 * H);
      return q > -0.6 && q < 0.6 ? (t > 0.6 && t < 2.4 && Math.abs(t - Math.round(t)) < 0.2 ? 2 : -2) : 0;
    },
  });
  R = createBiped({
    H, head: slim ? 0.31 : 0.3, shoulder: 0.02, build: 0.73, across: slim ? 1 : 1.05, waist: slim ? 1.16 : 1.22, limb: slim ? 0.9 : 0.95,
    leg: skirt ? 0.62 : 0.86, shoe: skirt ? (slim ? 0.72 : 0.9) : slim ? 1.1 : 1.35, stance: skirt ? 1.05 : slim ? 1.25 : 1.42, armMid: 0, eyes: false, eyeZ: 0.36, eyeV: 0.14,   // under a skirt: ankles and flats
    skin: C.skin, outline: OUTLINE, top: TOP, legs: skirt ? C.skin : BOTTOM, shoes: C.shoes, hem: skirt ? 0.42 : 0.37, sleeve: gown ? 'short' : 'long',
    folds: 0, z: o.z ?? Z.ACTOR, name: o.name ?? who, light: o.light, shadow: o.shadow, drawHead, bodyPattern: PATTERN[top],
    parts: {
      ...(st.mane || st.bun || st.tail ? { mane: { ramp: C.hair, layer: 'back' } } : {}),
      ...(skirt ? { skirt: { ramp: BOTTOM, layer: 'body' }, fold: { ramp: BOTTOM, flat: true, base: 1, seam: false, layer: 'body' } } : {}),
      ...(open ? { inner: { ramp: INNER, flat: true, base: 4, seam: false, layer: 'head' }, vneck: { ramp: C.skin, flat: true, base: 3, seam: false, layer: 'head' } } : {}),
      ...(collar ? { vneck: { ramp: C.skin, flat: true, base: 3, seam: false, layer: 'head' }, collar: { ramp: TOP, flat: true, base: 4, seam: false, layer: 'head' } } : {}),
      ...(hood ? { hood: { ramp: TOP, base: 1, layer: 'back' } } : {}),
      ...(gown ? { veil: { ramp: GOWN, base: 3, layer: 'back' }, leaf: { ramp: POSY, flat: true, base: 1, seam: false, layer: 'front' }, rose: { ramp: POSY, flat: true, base: 3, seam: false, layer: 'front' }, cream: { ramp: POSY, flat: true, base: 4, seam: false, layer: 'front' } } : {}),
      ...(suit ? { shirt: { ramp: GOWN, flat: true, base: 4, seam: false, layer: 'head' }, tie: { ramp: INK, flat: true, base: 0, seam: false, layer: 'head' } } : {}),
      hair: { ramp: C.hair, layer: 'head', ...(st.mane || st.bun || st.tail ? { join: 'mane' } : {}) },
      ...(st.tress ? { tress: { ramp: C.hair, layer: 'head', join: 'hair', seam: false } } : {}),
      strap: { ramp: INK, flat: true, base: 2, seam: false, layer: 'front' }, cam: { ramp: INK, base: 1, seam: false, layer: 'front' },
      lens: { ramp: INK, base: 2, finish: 'gloss', seam: false, layer: 'front' }, glass: { ramp: JEANS, flat: true, base: 1, seam: false, layer: 'front' },
    },
    add,
  });
  const build = R.build; R.build = () => { build(); build(); };   // ponytail: the 'back' layer runs before the head is placed, so the first pass only finds the head
  R.cam = 0; R.sway = 0; R.grin = 0; R.who = who; R.look = look; R.ramps = C;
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

/** draw the built rig, then its face: eyes with a white and a catch light, brows, a nose shadow, a mouth, a blush, and the glasses of a look that has them
 * @param {any} r @param {any} R @param {number} x @param {number} y @param {number} [z] @param {string} [name] */
export function drawPerson(r, R, x, y, z, name) {
  R.draw(r, x, y, z, name);
  const fig = R.fig, f = fig.front;
  if (f < -0.2) return;
  const b = r.batch, rx = Math.round(x), ry = Math.round(y), d = R.dims, hr = d.headR, fd = fig.facing, ez = hr * 0.36;
  const gl = R.ramps.rim !== null, blush = R.look.blush, RIM = R.ramps.rim, SK = R.ramps.skin, [LASH, BROW, MOUTH, BLUSH, WHITE] = R.ramps.face;   // gl: glasses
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
    const t = ey - 4, hh = eh + 5, c = RIM;
    b.rect(x0 + 1, t, w - 2, 1, c); b.rect(x0 + 1, t + hh - 1, w - 2, 1, c); b.rect(x0, t + 1, 1, hh - 2, c); b.rect(x0 + w - 1, t + 1, 1, hh - 2, c);
  };
  if (!up) {
    if (frontal && nearOn && farOn) {                                                         // from the front: both eyes the same distance from the middle column
      const cx = (exN + exF + 1) >> 1, iw = big ? 3 : 2, g = (s > 0.8 ? 3 : 2) + (gl ? 1 : 0), xl = cx - g - iw + 1, xr = cx + g;
      for (const [ix, out] of [[xl, -1], [xr, 1]]) {
        if (shut) { b.rect(out < 0 ? ix - 1 : ix, ey, iw + 1, 1, LASH); if (!gl) continue; }                                           // (a blink takes the brows and the blush with it; the glasses stay on)
        else { b.rect(out < 0 ? ix - 1 : ix, ey - 2, iw + 1, 1, LASH); b.rect(ix, ey - 1, iw, eh, LASH); b.rect(ix, ey - 1, 1, 1, WHITE); }   // a lash line one px longer on the outer side, the iris, a catch light
        b.rect(out < 0 ? ix - 1 : ix, ey - 3 - eh, iw + 1, 1, BROW); b.rect(out < 0 ? ix - 2 : ix + iw + 1, ey - 2 - eh, 1, 1, BROW);       // a soft arch
        if (blush) b.rect(out < 0 ? ix - 2 : ix + iw - 1, ey + eh + (gl ? 1 : 0), 3, 1, BLUSH);                                           // under the rim, where there is one
        if (gl) { rim(ix - 2, iw + 4); b.rect(out < 0 ? ix - 4 : ix + iw + 2, ey - 2, 2, 1, RIM); }
      }
      if (gl) b.rect(xl + iw + 2, ey - 2, xr - xl - iw - 4, 1, RIM);                 // the bridge
    } else if (gl && nearOn && farOn) {                                                   // his three-quarter face: a rim of its own round each eye and a bridge between them, as from the front, the far lens narrower.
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
      rim(at(1, RF), RF); rim(xn, RN); b.rect(xb, ey - 2, 1, 1, RIM);                        // the bridge
      b.rect(fd > 0 ? xn - tl : xn + RN, ey - 2, tl, 1, RIM);
      if (blush) b.rect(fd > 0 ? xn : xn + RN - 3, ey + eh + 1, 3, 1, BLUSH);                                // the temple, back to the ear
    } else {
      if (farOn) { const x0 = exF - 1; eye(x0, ew - 1, fd); b.rect(x0, ey - 6, ew - 1, 1, BROW); if (gl) { rim(x0 - 1, ew + 1); b.rect(Math.min(x0 + ew, exN - (ew >> 1) - 2), ey - 2, Math.abs(exN - exF) - ew, 1, RIM); } }
      if (nearOn) {
        const x0 = exN - (ew >> 1); eye(x0, ew, fd); b.rect(x0 - (fd > 0 ? 0 : -1), ey - 6, ew - 1, 1, BROW); b.rect(fd > 0 ? x0 - 1 : x0 + ew, ey - 5, 1, 1, BROW);
        if (blush) b.rect(x0 - (fd > 0 ? 2 : -ew + 1), ey + eh + (gl ? 1 : 0), 3, 1, BLUSH);
        if (gl) { rim(x0 - 2, ew + 4); const tl = Math.round(hr * 0.55); b.rect(fd > 0 ? x0 - 2 - tl : x0 + ew + 2, ey - 2, tl, 1, RIM); }   // the temple, back to the ear
      }
    }
  }
  // nose shadow and mouth: between the eyes from the front, toward the facing side when turned
  if (nearOn) {
    const mx = farOn ? (exN + exF) >> 1 : exN + fd * Math.round(hr * 0.3), my = ey + Math.round(hr * 0.56);
    const cx = (exN + exF + 1) >> 1;
    if (!up && farOn) b.rect(frontal ? cx : mx, ey + Math.round(hr * 0.24), 1, 2, SK[1]);
    // a smile at every size: the corners of the mouth one px up (in a turned face, the corner on the cheek's side)
    if (frontal && R.grin) { b.rect(cx - 2, my - 1, 5, 1, SK[0]); b.rect(cx - 1, my - 1, 3, 1, WHITE); b.rect(cx - 1, my, 3, 1, MOUTH); }   // 활짝: teeth between the corners, the lower lip under them
    else if (frontal) { b.rect(cx - 1, my, 3, 1, MOUTH); b.rect(cx - 2, my - 1, 1, 1, MOUTH); b.rect(cx + 2, my - 1, 1, 1, MOUTH); }
    else if (farOn) { b.rect(mx - 1, my, 3, 1, MOUTH); b.rect(mx - 1 - (fd > 0 ? 1 : -3), my - 1, 1, 1, MOUTH); }
    else { b.rect(fd > 0 ? mx - 1 : mx, my, 2, 1, MOUTH); b.rect(fd > 0 ? mx - 2 : mx + 2, my - 1, 1, 1, MOUTH); }
  }
}
