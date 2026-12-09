// @ts-check
// The couple alone on a key colour, for export (export.py turns the key into alpha): ?couple=walk the walk loop
// (one stride, 0.8 s = 20 frames at 25 fps, facing right), ?couple=shadow the flat shadow that lies under their feet
// (two marker tones: export.py gives them the street's shadow colour and two alphas), ?couple=<stop> the pose held at that stop
// (POSES), else the standing pair.
// Same key direction as the street.
import { createApp, setFrame, withUrlEnv, bakeScene, Z, buildPalette, registerPalette, sheetEnv, VIEWS, makeStyle } from './engine/pixelcore.js';
import { createPerson, rest, drawPerson, PEOPLE_RAMPS, WED_RAMPS } from './people.js';

const MODE = new URLSearchParams(location.search).get('couple'), WALK = MODE === 'walk', SHADOW = MODE === 'shadow', WED = MODE === 'wed';
const W = 72, H = 68; setFrame(W, H);
const FEET = 66, STRIDE = 0.8, GAP = 10, KEYC = 0xff00ff, RIM = 0x00ffff, CORE = 0x0000ff;   // RIM, CORE: the shadow's two markers
const S_FLAT = makeStyle({ z: Z.FRONT, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: { unlit: true } });                  // FEET: the floor row · GAP: each stands this far from the middle
const KEY = /** @type {[number, number]} */ ([-0.55, -0.83]);
registerPalette('couple', buildPalette({ ramps: [...PEOPLE_RAMPS, ...(WED ? WED_RAMPS : []), [KEYC, RIM, CORE]] }));   // the wedding whites only where they are worn: the other sprites keep their palette
const ENV = withUrlEnv({ palette: 'couple', ...sheetEnv({ key: KEY }), bloom: { threshold: 2, intensity: 0, radius: 1 }, litClamp: 1 });

// The pose the pair holds for the photo at a stop: ?couple=station | mall | lift | hall | wed (none of them = standing, arms down).
// Front views only: the three-quarter head is the rig's weakest view at this size. A hand target is [u, v, z]: u toward the
// camera (× H), v up from the shoulder line (× H), z sideways (× the shoulder half-width, + = this one's outer side). h0 = the outer hand, h1 = the inner.
/** @type {Record<string, { bride: any, groom: any }>} */
const POSES = {
  station: { bride: { h0: [0.04, 0.24, 2.0] }, groom: { h0: [0.04, 0.24, 2.0] } },   // both wave: we are here
  mall: { bride: { h0: [0.04, 0.24, 2.0] }, groom: { h1: [0.03, -0.2, -1.6] } },     // he takes her hand, she waves (her own inner hand would be hidden behind him)
  lift: { bride: { h0: [0.02, 0.4, 1.7] }, groom: { h0: [0.02, 0.38, 2.6] } },       // he points up at the 41st floor, her arm goes up with it
  hall: { bride: { h1: [0.03, -0.2, -1.6] }, groom: { h1: [0.03, -0.2, -1.6] } },    // hand in hand
  wed: { bride: { h0: [0.09, -0.21, 0.3], h1: [0.09, -0.21, -0.3] }, groom: {} },    // in wedding clothes (?couple=wed): she holds the bouquet in both hands
};
/** @param {any} R @param {boolean} isBride */
const pose = (R, isBride) => {
  const d = R.dims, p = R.pose, P = (POSES[MODE || ''] || {})[isBride ? 'bride' : 'groom'] || {};
  for (const [k, outer] of /** @type {[string, boolean][]} */ ([['h0', true], ['h1', false]])) {
    if (!P[k]) continue;
    const i = outer === isBride ? 0 : 1, [u, v, z] = P[k];   // the rig's hand 0 is on its +z side: the bride's outer, the groom's inner
    p.hands[2 * i] = u * d.H; p.hands[2 * i + 1] = d.shV + v * d.H; p.handsZ[i] = (isBride ? 1 : -1) * z * d.sw;
  }
};

/** @param {any} app */
const scene = (app) => {
  const mk = (/** @type {'bride' | 'groom'} */ who) => createPerson(who, { H: 60, light: KEY, shadow: false, camera: false, wed: WED });
  const bride = mk('bride'), groom = mk('groom');
  bride.build(); groom.build();
  return {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = bakeScene({ seed: 1, view: [W, H], size: [W, H], layers: [{ name: 'surface', z: Z.SURFACE, parallax: 1 }],
        stages: [{ name: 'key', paint(ctx) { const P = ctx.layers.surface; P.brush({ z: Z.SURFACE, occ: 0, mat: { unlit: true } }); P.rect(0, 0, W, H, KEYC); } }] });
      app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('couple'); app.setLayers(baked);
    },
    /** @param {any} r */
    render(r) {
      if (SHADOW) {   // an ellipse as wide as the pair, pushed 3 px along the key's throw (right, down): rim, then core
        r.batch.style(S_FLAT);
        for (const [rx, ry, c] of /** @type {[number, number, number][]} */ ([[25, 3.5, RIM], [21, 2.2, CORE]]))
          for (let d = -Math.floor(ry); d <= Math.floor(ry); d++) { const w = Math.floor(rx * Math.sqrt(1 - (d * d) / (ry * ry)) + 0.5); r.batch.rect(W / 2 + 3 - w, FEET - 2 + d, 2 * w, 1, c); }
        return;
      }
      const stride = (r.time / STRIDE) % 1;
      for (const [R, dx, ph] of /** @type {[any, number, number][]} */ ([[bride, -GAP, 0], [groom, GAP, 0.5]])) {
        const p = R.pose; rest(R);
        if (WALK) { p.yaw = NaN; p.turn = 1; p.legs = 'walk'; p.stride = (stride + ph) % 1; R.sway = 1.5; }
        else { p.legs = 'stand'; p.stride = 0; p.yaw = VIEWS.front; R.sway = 0; pose(R, R === bride); }
        R.build(); drawPerson(r, R, W / 2 + dx, FEET);
      }
    },
    time() {},
  };
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 1, scenes: { main: scene }, initial: 'main' });
app.start();
