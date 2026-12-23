// @ts-check
// The couple alone on a key colour, for export (export.py turns the key into alpha): ?couple=walk the walk loop
// (one stride, 0.8 s = 20 frames at 25 fps, facing right), ?couple=shadow the flat shadow that lies under their feet
// (two marker tones: export.py gives them the street's shadow colour and two alphas), ?couple=<stop> the pose held at that stop
// (POSES; wed and gaze = in wedding clothes), else the standing pair.
// Same key direction as the street.
import { createApp, setFrame, withUrlEnv, bakeScene, Z, buildPalette, registerPalette, sheetEnv, VIEWS, makeStyle } from './engine/pixelcore.js';
import { createPerson, rest, drawPerson, PEOPLE_RAMPS, WED_RAMPS } from './people.js';

const MODE = new URLSearchParams(location.search).get('couple'), WALK = MODE === 'walk', SHADOW = MODE === 'shadow', GAZE = MODE === 'gaze', WED = MODE === 'wed' || GAZE;
const W = 72, H = 68; setFrame(W, H);
const FEET = 66, STRIDE = 0.8, GAP = 10, KEYC = 0xff00ff, RIM = 0x00ffff, CORE = 0x0000ff;   // RIM, CORE: the shadow's two markers
const S_FLAT = makeStyle({ z: Z.FRONT, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: { unlit: true } });                  // FEET: the floor row · GAP: each stands this far from the middle
const KEY = /** @type {[number, number]} */ ([-0.55, -0.83]);
registerPalette('couple', buildPalette({ ramps: [...PEOPLE_RAMPS, ...(WED ? WED_RAMPS : []), [KEYC, RIM, CORE]] }));   // the wedding whites only where they are worn: the other sprites keep their palette
const ENV = withUrlEnv({ palette: 'couple', ...sheetEnv({ key: KEY }), bloom: { threshold: 2, intensity: 0, radius: 1 }, litClamp: 1 });

// The pose the pair holds for the photo at a stop: ?couple=station | mall | lift | hall | wed | gaze (none of them = standing, arms down).
// Front views (but gaze): the three-quarter head is the rig's weakest view at this size. A hand target is [u, v, z]: u toward the
// camera (× H), v up from the shoulder line (× H), z sideways (× the shoulder half-width, + = this one's outer side). h0 = the outer hand, h1 = the inner.
// Beside the hands: crouch = the hips drop (× H, the hand targets come down with them) · nod = chin down in radians (− = looking up) ·
// point = an index finger on the raised outer fist. The three stops differ in level and outline: arms flung up, down on the heels, one arm pointing.
/** @type {Record<string, { bride: any, groom: any }>} */
const POSES = {
  station: { bride: { h0: [0.02, 0.34, 2.4], h1: [0.02, 0.36, -1.3] }, groom: { h0: [0.02, 0.34, 2.4], h1: [0.02, 0.36, -1.3] } },   // 만세: every arm up, we are here
  mall: { bride: { crouch: 0.2, h0: [0.1, 0.03, 0.8] }, groom: { crouch: 0.2, h1: [0.1, 0.03, -0.8], h0: [0.1, -0.17, 0.9] } },                                 // both down on their heels among the flowers, chin on a fist
  lift: { bride: { h0: [0.06, -0.1, -0.9], h1: [0.06, -0.14, -1.5], nod: -0.25 }, groom: { h0: [0.02, 0.31, 2.05], point: 1, nod: -0.25 } },   // he points straight up at the 41st floor, she holds his arm; both look up
  hall: { bride: { h1: [0.03, -0.2, -1.6] }, groom: { h1: [0.03, -0.2, -1.6] } },    // hand in hand
  wed: { bride: { h0: [0.09, -0.21, 0.3], h1: [0.09, -0.21, -0.3] }, groom: {} },    // in wedding clothes (?couple=wed): she holds the bouquet in both hands
  gaze: { bride: { h0: [0.09, -0.21, 0.3], h1: [0.09, -0.21, -0.3] }, groom: {} },   // the same two a moment later (?couple=gaze): turned to each other
};
// ?couple=gaze, the one pose that is not a front view: TURN = radians from the profile toward the viewer (0.4: the walk's clean
// profile head, with her nose, his shirt front and the smile's corner showing; from 0.6 the shaded cheek muddies her face),
// APART = px each stands further out so the two noses do not meet, and the feet together (a stand's stagger reads as a step in profile).
const TURN = 0.4, APART = GAZE ? 2 : 0;
/** @param {any} R @param {boolean} isBride */
const pose = (R, isBride) => {
  const d = R.dims, p = R.pose, P = WED ? (R.look.wed === 'dress' ? POSES.wed.bride : {}) : (POSES[MODE || ''] || {})[isBride ? 'bride' : 'groom'] || {};   // in wedding clothes: whoever wears the dress holds the bouquet in both hands
  p.crouch = (P.crouch || 0) * d.H; p.nod = P.nod || 0;                 // crouch: the hips drop (× H) · nod: chin down (rad, − = up)
  const drop = Math.min(p.crouch, d.hipV - d.shoe - 1);                 // the shoulders come down with the hips, and the hand targets with them
  for (const [k, outer] of /** @type {[string, boolean][]} */ ([['h0', true], ['h1', false]])) {
    if (!P[k]) continue;
    const i = outer === isBride ? 0 : 1, [u, v, z] = P[k];   // the rig's hand 0 is on its +z side: the bride's outer, the groom's inner
    p.hands[2 * i] = u * d.H; p.hands[2 * i + 1] = d.shV + v * d.H - drop; p.handsZ[i] = (isBride ? 1 : -1) * z * d.sw;
  }
};
const A = [0, 0];
/** `point`: the outer hand's index finger, straight up over its fist (drawn after the figure, in its own tones) @param {any} r @param {any} R @param {boolean} isBride @param {number} x */
const finger = (r, R, isBride, x) => {
  if (!((POSES[MODE || ''] || {})[isBride ? 'bride' : 'groom'] || {}).point) return;
  const i = isBride ? 0 : 1, J = R.J, b = r.batch;
  R.fig.z(R.pose.handsZ[i]); R.at(J.handU[i], J.handV[i], A); R.fig.z(0);
  const hx = x + Math.round(A[0]), hy = FEET + Math.round(A[1]);
  b.style(R.styles.eye); b.rect(hx - 3, hy - 5, 3, 4, R.ramps.skin[0]); b.rect(hx - 1, hy - 4, 1, 3, R.ramps.face[0]); b.rect(hx - 2, hy - 4, 1, 4, R.ramps.skin[2]);   // on the fist's thumb side, the knuckles beside it: an index finger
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
      for (const [R, dx, ph] of /** @type {[any, number, number][]} */ ([[bride, -GAP - APART, 0], [groom, GAP + APART, 0.5]])) {
        const p = R.pose; rest(R);
        if (WALK) { p.yaw = NaN; p.turn = 1; p.legs = 'walk'; p.stride = (stride + ph) % 1; R.sway = 1.5; }
        else { p.legs = 'stand'; p.stride = 0; p.yaw = !GAZE ? VIEWS.front : R === bride ? TURN : Math.PI - TURN; R.sway = 0; R.grin = 1; pose(R, R === bride); if (GAZE) p.feet.fill(0); }   // standing for the photo: a wide smile
        R.build(); drawPerson(r, R, W / 2 + dx, FEET); if (!WALK) finger(r, R, R === bride, W / 2 + dx);
      }
    },
    time() {},
  };
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 1, scenes: { main: scene }, initial: 'main' });
app.start();
