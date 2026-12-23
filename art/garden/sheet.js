// @ts-check
// 인물 시트: 윗줄 신부, 아랫줄 신랑 — 정면 · 3/4 · 걷기(옆) · 쪼그려 카메라. 평평한 종이 위, 고른 빛 하나.
import { createApp, setFrame, withUrlEnv, bakeScene, Z, rampFrom, buildPalette, registerPalette, cycle,
  createPoseSheet, createSheetCell, sheetCell, sheetEnv, actorBoxFrom, actorBoxes, createUiTheme, uiText, VIEWS } from './engine/pixelcore.js';
import { createPerson, aim, rest, drawPerson, PEOPLE_RAMPS } from './people.js';

const FRAME = { width: 480, height: 270 }, W = FRAME.width, H = FRAME.height, S = setFrame(W, H), T = 4;
const KEY = /** @type {[number, number]} */ ([-0.55, -0.83]);
const PAPER = rampFrom([0x3a3c44, 0x6c7078, 0xa4a8ae, 0xd4d6d8], 10);
registerPalette('sheet', buildPalette({ ramps: [...PEOPLE_RAMPS, PAPER] }));
const ENV = withUrlEnv({ palette: 'sheet', ...sheetEnv({ key: KEY }) });
const SHEET = createPoseSheet({ cols: 4, rows: 2, view: [W, H], pad: S.px(10), label: 12 }), C = createSheetCell();
const LABELS = ['front', 'three-quarter', 'walk', 'camera'];
const RIGS = Array.from({ length: SHEET.n }, (_, i) => createPerson(i < 4 ? 'bride' : 'groom', { light: KEY, name: undefined }));
const theme = createUiTheme({ text: PAPER[0], ink: PAPER[9] });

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
    app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('sheet'); app.setLayers(baked);
  },
  /** @param {any} r */
  render(r) {
    r.fx.style({ on: [Z.SURFACE - 0.02, Z.SURFACE + 0.03] });
    for (let i = 0; i < SHEET.n; i++) {
      sheetCell(SHEET, i, C);
      const R = RIGS[i], p = R.pose, col = i % 4;
      p.legs = 'stand'; p.stride = 0; p.crouch = 0; rest(R);
      if (col === 0) p.yaw = VIEWS.front;
      else if (col === 1) p.yaw = VIEWS.threeQuarter;
      else if (col === 2) { p.yaw = NaN; p.turn = -1; p.legs = 'walk'; p.stride = cycle(r.time, T, 4); }
      else { p.yaw = VIEWS.front; p.crouch = R.dims.H * 0.2; aim(R); }
      R.build();
      drawPerson(r, R, C.x, C.floor);
      actorBoxFrom(`${i < 4 ? 'bride' : 'groom'}:${LABELS[col]}`, R.fig, C.x, C.floor, r.time);
    }
    r.fx.style({ on: null });
  },
  /** @param {any} ui */
  drawUi(ui) { for (let i = 0; i < SHEET.n; i++) { sheetCell(SHEET, i, C); uiText(ui, `${i < 4 ? 'bride' : 'groom'} ${LABELS[i % 4]}`, C.lx, C.ly, theme); } },
  time() {},
  boxes: () => actorBoxes(),
});

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), ...FRAME, seed: 1, scenes: { main: scene }, initial: 'main' });
app.start();
