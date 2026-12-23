// @ts-check
// Quest 2 · 예식장 가는 길: 역 출구 → 가로수 길 → 예식장이 있는 건물(맨 위층). 페이지에는 배경 한 장(184×84, 1 art px = 2 CSS px)과
// 그 위를 걷는 두 사람(56×56 투명 GIF)으로 나간다. ?couple=walk|stand 는 두 사람만 키 색 위에 그린다(내보내기용).
// 배경은 전부 unlit 평면 톤이다: 하늘색이 카드 배경(--color-accent-2-200)과 같아서 그림이 카드에 녹아든다.
// 내보내기: 배경은 `?bg` 의 albedo 뷰(final 은 밝은 톤을 팔레트의 이웃 색으로 옮긴다), 두 사람은 final 뷰에서 키 색을 투명으로.
import { createApp, setFrame, withUrlEnv, bakeScene, Z, buildPalette, registerPalette, sheetEnv, VIEWS } from './engine/pixelcore.js';
import { createPerson, rest, drawPerson, PEOPLE_RAMPS } from './people.js';

const Q = new URLSearchParams(location.search), SOLO = Q.get('couple'), BG = Q.has('bg');   // ?couple=walk|stand: the two alone on the key colour · ?bg: the strip alone · neither: both, for review
const W = SOLO ? 56 : 184, H = SOLO ? 56 : 84; setFrame(W, H);
const GROUND = 60, FEET = SOLO ? 54 : 72, STRIDE = 0.8;               // GROUND: where the buildings meet the pavement · STRIDE: seconds per walk cycle (the GIF's length)
export const STOPS = [28, 70, 114, 146];                              // where the two stand, art px (app.js copies them)
const KEYC = 0xff00ff, SKY = 0xe1eecc, FAR = 0xd1e2bb, CLOUD = 0xf0fae1;
const PAVE = [0xb9b2a2, 0xd9d2c2, 0xe8e2d4], ROAD = [0x8f8f8a, 0xa4a49e, 0xf2efe6];
const STEEL = [0x3a444e, 0x596672, 0x8794a0], GLASS = [0x7a9cb2, 0x93b3c6, 0xb4cfdc, 0xd6e6ec];
const STONE = [0xb3ab9a, 0xcfc7b6, 0xe4ddce], WARM = [0xe8b860, 0xf6dc9c], REDC = [0xb23a30, 0xd9584a];
const TREE = [0x357038, 0x53924a, 0x82b560], BARK = [0x5a4030, 0x7a5a40], LINE1 = 0x2f4fa0, LINE2 = 0x3fa04a, PAPER = 0xf9f4ed;
const KEY = /** @type {[number, number]} */ ([-0.55, -0.83]);
registerPalette('road', buildPalette({ ramps: [...PEOPLE_RAMPS, [KEYC, SKY, FAR, CLOUD, LINE1, LINE2, PAPER], PAVE, ROAD, STEEL, GLASS, STONE, WARM, REDC, TREE, BARK] }));
const ENV = withUrlEnv({ palette: 'road', ...sheetEnv({ key: KEY }), bloom: { threshold: 2, intensity: 0, radius: 1 }, litClamp: 1 });   // no bloom, no clamp: either one pushes the flat sky off its exact colour

/** @param {any} P @param {number} cx @param {number} cy @param {number} r @param {number} c  a filled disc, row by row */
const disc = (P, cx, cy, r, c) => { for (let d = -r; d <= r; d++) { const w = Math.floor(Math.sqrt(r * r - d * d) + 0.35); P.rect(cx - w, cy + d, 2 * w + 1, 1, c); } };

/** @param {any} P */
function strip(P) {
  P.rect(0, 0, W, H, SKY);
  // far: the skyline, one tone off the sky, and two clouds
  for (const [x, w, h] of [[0, 14, 16], [12, 10, 24], [30, 16, 12], [60, 12, 20], [70, 18, 14], [94, 10, 26], [102, 14, 16], [176, 8, 22]]) P.rect(x, GROUND - h, w, h, FAR);
  for (const [x, y] of [[36, 10], [92, 5]]) { P.rect(x, y + 2, 22, 3, CLOUD); P.rect(x + 5, y, 10, 2, CLOUD); }
  // ground: pavement with a kerb, the road and its dashes
  P.rect(0, GROUND, W, 15, PAVE[1]); P.rect(0, GROUND, W, 1, PAVE[2]); P.rect(0, GROUND + 14, W, 1, PAVE[0]);
  for (let x = 6; x < W; x += 24) P.rect(x, GROUND + 6, 1, 1, PAVE[0]);
  P.rect(0, GROUND + 15, W, H - GROUND - 15, ROAD[1]); P.rect(0, GROUND + 15, W, 1, ROAD[0]);
  for (let x = 4; x < W; x += 16) P.rect(x, GROUND + 19, 8, 2, ROAD[2]);
  // the station exit: a glass canopy over the stairs, and its sign with the two line colours
  P.rect(10, 40, 30, 20, GLASS[2]); P.rect(10, 40, 30, 2, GLASS[3]); P.rect(24, 42, 1, 18, GLASS[1]);
  P.rect(14, 47, 22, 13, STEEL[0]); for (let k = 0; k < 4; k++) P.rect(14, 50 + k * 3, 22, 1, STEEL[1]);
  P.rect(8, 37, 34, 3, STEEL[1]); P.rect(8, 36, 34, 1, STEEL[2]); P.rect(9, 40, 2, 20, STEEL[1]); P.rect(39, 40, 2, 20, STEEL[1]);
  P.rect(46, 30, 2, 30, STEEL[1]); P.rect(40, 21, 14, 10, STEEL[0]); P.rect(41, 22, 12, 8, PAPER);
  P.rect(43, 24, 4, 4, LINE1); P.rect(48, 24, 4, 4, LINE2);
  // street trees: a trunk, a round crown in three tones, a planter
  for (const x of [58, 96]) {
    P.rect(x - 1, 46, 3, 14, BARK[1]); P.rect(x + 1, 46, 1, 14, BARK[0]);
    disc(P, x, 39, 10, TREE[1]); disc(P, x + 3, 43, 6, TREE[0]); disc(P, x - 3, 35, 5, TREE[2]);
    P.rect(x - 4, 58, 9, 2, STONE[0]);
  }
  // D-Cube City: the mall's low block and the tower; the top floor is the hall, lit warm
  P.rect(118, 44, 62, 16, STONE[1]); P.rect(118, 44, 62, 1, STONE[2]); for (let x = 121; x < 178; x += 6) P.rect(x, 47, 4, 4, GLASS[1]);
  P.rect(132, 8, 34, 52, GLASS[1]); P.rect(132, 8, 10, 52, GLASS[2]);
  for (let y = 16; y < 44; y += 4) P.rect(132, y, 34, 1, GLASS[0]);
  P.rect(132, 8, 34, 5, WARM[0]); for (let x = 134; x < 164; x += 5) P.rect(x, 9, 3, 3, WARM[1]);
  P.rect(130, 6, 38, 2, STEEL[1]); P.rect(148, 2, 1, 4, STEEL[1]); P.rect(149, 2, 4, 2, REDC[1]);
  P.rect(140, 48, 18, 12, STEEL[0]); P.rect(142, 50, 6, 10, GLASS[3]); P.rect(150, 50, 6, 10, GLASS[3]); P.rect(138, 46, 22, 2, REDC[1]); P.rect(138, 48, 22, 1, REDC[0]);
}

/** @param {any} app */
const scene = (app) => {
  const bride = createPerson('bride', { H: 46, light: KEY, shadow: false, camera: false }), groom = createPerson('groom', { H: 46, light: KEY, shadow: false, camera: false });
  return {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = bakeScene({ seed: 1, view: [W, H], size: [W, H], layers: [{ name: 'surface', z: Z.SURFACE, parallax: 1 }],
        stages: [{ name: 'strip', paint(ctx) {
          const P = ctx.layers.surface; P.brush({ z: Z.SURFACE, occ: 0, mat: { unlit: true } });
          if (SOLO) P.rect(0, 0, W, H, KEYC); else strip(P);
        } }] });
      app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('road'); app.setLayers(baked);
    },
    /** @param {any} r */
    render(r) {
      const walk = SOLO === 'walk' || (!SOLO && r.time % 4 < 2), stride = (r.time / STRIDE) % 1;
      const xs = BG ? [] : SOLO ? [W / 2] : walk ? [STOPS[1], STOPS[2]] : [STOPS[0], STOPS[3]];
      for (const x of xs) for (const [R, dx, ph] of /** @type {[any, number, number][]} */ ([[bride, -10, 0], [groom, 10, 0.5]])) {
        const p = R.pose; rest(R);
        if (walk) { p.yaw = NaN; p.turn = 1; p.legs = 'walk'; p.stride = (stride + ph) % 1; } else { p.legs = 'stand'; p.stride = 0; p.yaw = VIEWS.front; }
        R.build(); drawPerson(r, R, x + dx, FEET);
      }
    },
    time() {},
  };
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 1, scenes: { main: scene }, initial: 'main' });
app.start();
