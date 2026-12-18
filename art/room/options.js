// @ts-check
// 방에서 고를 수 있는 것과 그 색. 엔진을 쓰지 않는 값뿐이라 스튜디오(studio/)도 이 파일을 그대로 읽는다.
// 각 목록의 첫 값이 지금 청첩장의 방이다: 설정에 없거나 모르는 값은 그것으로 돌아간다.

/** a material in another colour: every step keeps its lightness (the room's lights are set for those values), the hue turns by
 * `turn` degrees, the saturation is × `sat`, the lightness + `lift` @param {number[]} ramp @param {number} turn @param {number} [sat] @param {number} [lift] */
const tint = (ramp, turn, sat = 1, lift = 0) => ramp.map((c) => {
  const r = (c >> 16) / 255, g = ((c >> 8) & 255) / 255, b = (c & 255) / 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
  const l = Math.min(1, (hi + lo) / 2 + lift), s0 = d ? d / (1 - Math.abs(hi + lo - 1)) : 0, s = Math.min(1, s0 * sat);
  const h = (((d ? (hi === r ? ((g - b) / d) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0) + turn) % 360 + 360) % 360;
  const f = (/** @type {number} */ n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return (f(0) << 16) | (f(8) << 8) | f(4);
});

const WALL = [0x4e4240, 0x8a7566, 0xbca68c, 0xe0d0b4, 0xf4ead6], PANEL = [0x26332e, 0x4a6050, 0x7a947a, 0xa6bca0, 0xccdcc4];
const CLOTH = [0x334258, 0x60728c, 0x92a8c0, 0xc0d0e0, 0xe4ecf4], RUG = [0x43201c, 0x7a3e36, 0xb46656, 0xd8967e, 0xf0c8b0];

/** 색 이름 → 그 재질의 다섯 단 (어두운 쪽부터). 벽돌 벽 · 그 아래 널판 · 커튼과 식탁보 · 러그 */
export const ROOM_COLORS = {
  wall: { cream: WALL, white: tint(WALL, 0, 0.3, 0.02), pink: tint(WALL, -22, 1.1), butter: tint(WALL, 14, 1.4), mint: tint(WALL, 115, 0.7), blue: tint(WALL, 185, 0.8), gray: tint(WALL, 0, 0.1) },
  panel: { sage: PANEL, blue: tint(PANEL, 95), lilac: tint(PANEL, 150, 0.9), rose: tint(PANEL, -125, 1.1), butter: tint(PANEL, -72, 1.3), white: tint(PANEL, -80, 0.3, 0.05), wood: [0x2a1a12, 0x533a28, 0x86644a, 0xb08c6c, 0xd4b698] },
  cloth: { blue: CLOTH, cream: tint(CLOTH, -175, 0.8), pink: tint(CLOTH, 135, 0.9), green: tint(CLOTH, -85, 0.7), yellow: tint(CLOTH, -170, 1.4), lilac: tint(CLOTH, 50, 0.9), white: tint(CLOTH, 0, 0.15, 0.03) },
  rug: { coral: RUG, blue: tint(RUG, 205, 0.7), green: tint(RUG, 120, 0.6), mustard: tint(RUG, 30, 1.1), lilac: tint(RUG, -105, 0.6), gray: tint(RUG, 0, 0.12) },
};
/** 반려동물의 털: 어두운 쪽부터 네 단 */
export const PET_COLORS = {
  white: [0x6e6660, 0xb4aa9c, 0xe6dece, 0xfaf6ec], cheese: [0x6a3a1c, 0xb46c2c, 0xe49c4c, 0xf6cc8c], gray: [0x3a3a42, 0x64646e, 0x90909a, 0xbebec6],
  brown: [0x38241a, 0x64402c, 0x94663e, 0xc0946a], black: [0x121016, 0x24222a, 0x3a3840, 0x5c5a64],
};
/** 고를 수 있는 값. hobby: 선반 위의 물건과, 그 컷에서 두 사람이 하는 일 */
export const ROOM_CHOICES = {
  hobby: ['camera', 'game', 'coffee', 'book', 'guitar'], pet: ['none', 'cat', 'dog'], petColor: Object.keys(PET_COLORS),
  wall: Object.keys(ROOM_COLORS.wall), panel: Object.keys(ROOM_COLORS.panel), cloth: Object.keys(ROOM_COLORS.cloth), rug: Object.keys(ROOM_COLORS.rug),
};
/** a room with every key set to something ROOM_CHOICES lists @param {any} [room] @returns {Record<keyof typeof ROOM_CHOICES, string>} */
export function roomOf(room) {
  const out = /** @type {any} */ ({});
  for (const [k, list] of Object.entries(ROOM_CHOICES)) out[k] = list.includes(room?.[k]) ? room[k] : list[0];
  return out;
}
