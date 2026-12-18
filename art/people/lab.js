// @ts-check
// 생김새 미리보기: 한 줄에 한 사람 — 정면 · 반측면 · 걷기(옆) · 인사 · 예복. 스튜디오의 인물 미리보기이고, 머리 모양이나 옷을 새로 그릴 때 보는 시트다.
// 기본은 설정의 두 사람(LOOKS). 설정에 lab: [look, …] 이 있으면 그 생김새들을 줄마다 그린다 (bride 자리의 기본값 위에 덮인다).
import { createApp, setFrame, withUrlEnv, bakeScene, Z, rampFrom, buildPalette, registerPalette, cycle, loopBlink, loopSway,
  createPoseSheet, createSheetCell, sheetCell, sheetEnv, VIEWS } from './engine/pixelcore.js';
import { createPerson, rest, wave, drawPerson, lookOf, rampsOf, LOOKS, INK, GOWN, POSY, JEANS } from './people.js';

const LAB = /** @type {any} */ (globalThis).__invite?.lab;
const ROWS = /** @type {[('bride' | 'groom'), any][]} */ (LAB ? LAB.map((/** @type {any} */ l) => [l.place === 'groom' ? 'groom' : 'bride', lookOf(l.place === 'groom' ? 'groom' : 'bride', l)]) : [['bride', LOOKS.bride], ['groom', LOOKS.groom]]);
const COLS = 5, FIG_H = 96, W = COLS * 84, H = ROWS.length * 124, T = 4;
setFrame(W, H);
const KEY = /** @type {[number, number]} */ ([-0.55, -0.83]);
const PAPER = rampFrom([0x3a3c44, 0x6c7078, 0xa4a8ae, 0xd4d6d8], 10);
const ramps = [PAPER, INK, GOWN, POSY, JEANS];
for (const [, look] of ROWS) for (const r of Object.values(rampsOf(look))) if (r && !ramps.includes(/** @type {any} */ (r))) ramps.push(/** @type {any} */ (typeof r === 'number' ? [r] : r));
registerPalette('lab', buildPalette({ ramps }));
const ENV = withUrlEnv({ palette: 'lab', ...sheetEnv({ key: KEY }) });
const SHEET = createPoseSheet({ cols: COLS, rows: ROWS.length, view: [W, H], pad: 4, label: 0 }), C = createSheetCell();
const RIGS = ROWS.flatMap(([who, look]) => Array.from({ length: COLS }, (_, c) => createPerson(who, { H: FIG_H, light: KEY, name: undefined, look, camera: false, wed: c === 4 })));

/** @param {any} app */
const scene = (app) => ({
  camera: { x: 0, y: 0 },
  enter() {
    const baked = bakeScene({ seed: 1, view: [W, H], size: [W, H], layers: [{ name: 'surface', z: Z.SURFACE, parallax: 1 }],
      stages: [{ name: 'paper', paint(ctx) {
        const P = ctx.layers.surface;
        P.brush({ z: Z.WALL, occ: 0 }); P.rect(0, 0, W, H, PAPER[6]);
        P.brush({ z: Z.SURFACE, occ: 0 });
        for (let row = 0; row < SHEET.rows; row++) { sheetCell(SHEET, row * SHEET.cols, C); P.rect(0, C.floor, W, C.y0 + C.h - C.floor, PAPER[4]); }
      } }] });
    app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('lab'); app.setLayers(baked);
  },
  /** @param {any} r */
  render(r) {
    r.fx.style({ on: [Z.SURFACE - 0.02, Z.SURFACE + 0.03] });
    for (let i = 0; i < SHEET.n; i++) {
      sheetCell(SHEET, i, C);
      const R = RIGS[i], p = R.pose, col = i % COLS, t = r.time;
      p.legs = 'stand'; p.stride = 0; p.crouch = 0; p.turn = 1; rest(R); R.sway = 0; R.grin = 0;
      p.breath = loopSway(t, T, 2, i * 0.13); p.blink = loopBlink(t, T, 3 + i, 2);
      if (col === 0) p.yaw = VIEWS.front;
      else if (col === 1) p.yaw = VIEWS.threeQuarter;
      else if (col === 2) { p.yaw = NaN; p.turn = -1; p.legs = 'walk'; p.stride = cycle(t, T, 4); R.sway = -1.5; p.breath = 0; }
      else if (col === 3) { p.yaw = VIEWS.front; R.grin = 1; wave(R, Math.sin(t / T * Math.PI * 8) > 0 ? 1 : -1); }
      else { p.yaw = VIEWS.front; R.grin = 1; if (R.look.wed === 'dress') { const d = R.dims; for (const k of [0, 1]) { p.hands[2 * k] = 0.09 * d.H; p.hands[2 * k + 1] = d.shV - 0.21 * d.H; p.handsZ[k] = (k ? -0.3 : 0.3) * d.sw; } } }   // the bouquet in both hands
      R.build();
      drawPerson(r, R, C.x, C.floor);
    }
    r.fx.style({ on: null });
  },
  time() {},
});

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 1, scenes: { main: scene }, initial: 'main' });
app.start();
