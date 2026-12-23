// room.js — 두 사람의 방, built for pixel.js. The same room as the front-on dot picture (art/room/main.js): brick walls with sage
// panelling, the dusk window with the red mailbox outside, the calendar, the camera on its shelf, the pinned letter, the desk with
// its lamp and the envelope, the round table laid for two, the rug they stand on. Seen from the open corner, as a model on a table.
//
// Units: x and z in grid steps (g: 2 px across, 1 px down; the room is 42 × 42 g, the walls' inner faces at x = -21 and z = -21),
// y in art px above the floor. +x runs to the right of the picture, +z to the left, the corner the walls meet in is top centre.
import { createPixel } from './pixel.js';

// Ramps, dark → light: the body colours of the 2D room (its WALL, SAGE, FLOOR … in art/room/main.js), so both rooms are one palette.
// Each becomes a warm row (a lamp has it) and a cool row (the dusk has it) in pixel.js.
export const RAMPS = {
  wall: [0x4e4240, 0x8a7566, 0xbca68c, 0xe0d0b4, 0xf4ead6], brick: [0x47352f, 0x7a5a48, 0xa8805e, 0xcea47c, 0xe8c8a0],
  sage: [0x26332e, 0x4a6050, 0x7a947a, 0xa6bca0, 0xccdcc4], sage2: [0x222e2a, 0x43584a, 0x708a72, 0x9cb497, 0xc4d6bc],
  floor: [0x33231c, 0x5a4030, 0x8a6648, 0xb58a62, 0xd8b288], floor2: [0x2b1d18, 0x4c3428, 0x76553c, 0x9f7752, 0xc49e76],
  wood: [0x20150f, 0x3e2c22, 0x6a4c36, 0x94704e, 0xba946c], wood2: [0x2a1c14, 0x4c372a, 0x7c5a40, 0xa67f58, 0xc8a278],
  cloth: [0x334258, 0x60728c, 0x92a8c0, 0xc0d0e0, 0xe4ecf4], white: [0x5c5a5a, 0x96928a, 0xcac4b6, 0xece6d8, 0xfbf8f0],
  red: [0x47130f, 0x7a241e, 0xb23a30, 0xd9584a, 0xf08a78], leaf: [0x12301e, 0x214c2c, 0x357038, 0x53924a, 0x82b560],
  rug: [0x43201c, 0x7a3e36, 0xb46656, 0xd8967e, 0xf0c8b0], curtain: [0x2e3446, 0x525c78, 0x8088a4, 0xa8b0c8, 0xd0d6e6],
  dark: [0x0e0d10, 0x1c1b20, 0x2e2d34, 0x48474e, 0x6c6b74], pot: [0x3c1e16, 0x6c3a28, 0xa05c3e, 0xc8845c, 0xe4b088],
  // things that are themselves light: shown at one fixed step, whatever the lamps do
  shade: [0x8a5424, 0xd09444, 0xf6cc78, 0xffe8b0, 0xfff8e0], dusk: [0x2a2a5a, 0x45457e, 0x6e5e9c, 0xa67aa6, 0xdc9a92], garden: [0x161c34, 0x222e4e, 0x334466, 0x4c6084, 0x7088a8],
};

export function createRoom(THREE, canvas, opts = {}) {
  const px = createPixel(THREE, canvas, { ramps: RAMPS, ...opts });
  const { box, cyl, put, group, scene, G, VY } = px;
  const WALL_H = 84, PANEL_H = 26; // the rail tops out at 28, where the window's sill begins

  // ── floor: seven boards, two tones, running away from the eye; a slab the model stands on ──
  for (let i = 0; i < 7; i++) box(6, 5, 42, i % 2 ? 'floor2' : 'floor', -18 + i * 6, -5, 0, { obj: 1 });
  [[-18, -6], [-12, 9], [-6, -13], [0, 14], [6, -3], [12, 11], [18, -9], [-18, 15], [6, 17]].forEach(([x, z]) => box(6, 0.3, 0.5, 'wood', x, 0, z, { flat: true })); // where two boards butt
  box(46, 4, 46, 'wall', -1, WALL_H + 2, -1, { unseen: true });                                                                                // the ceiling: gone, but its shadow is not
  // ── walls. The right one (along x, at z = -21) is four pieces round the window's opening, so the dusk really comes in through it ──
  const WIN = { x0: -9, x1: 9, y0: 30, y1: 74 };
  const wall = group();
  box(2, WALL_H, 44, 'wall', -22, 0, -1, { obj: wall });
  box(WIN.x0 + 21, WALL_H, 2, 'wall', (WIN.x0 - 21) / 2, 0, -22, { obj: wall }); box(21 - WIN.x1, WALL_H, 2, 'wall', (WIN.x1 + 21) / 2, 0, -22, { obj: wall });
  box(WIN.x1 - WIN.x0, WIN.y0, 2, 'wall', (WIN.x0 + WIN.x1) / 2, 0, -22, { obj: wall }); box(WIN.x1 - WIN.x0, WALL_H - WIN.y1, 2, 'wall', (WIN.x0 + WIN.x1) / 2, WIN.y1, -22, { obj: wall });
  // a few bricks showing through the plaster, not the whole bond (a wall of drawn bricks is noise at this size)
  // (three or four in a running bond where the plaster has come away, mostly out of the lamp's pool)
  const bond = [[0, 0], [3.5, 0], [1.75, -4], [-1.75, -4], [0, 4]];
  [[-16, 40, 3], [16, 76, 2], [-15, 70, 4]].forEach(([x, y, n]) => bond.slice(0, n).forEach(([dx, dy]) => box(3, 3, 0.3, 'brick', x + dx, y + dy, -20.85, { flat: true })));
  [[15, 38, 4], [8, 72, 5], [-8, 74, 3], [17, 66, 2], [-15, 38, 2]].forEach(([z, y, n]) => bond.slice(0, n).forEach(([dz, dy]) => box(0.3, 3, 3, 'brick', -20.85, y + dy, z + dz, { flat: true })));
  // sage panelling: boards in two close tones, a rail on top, a skirting at the foot
  const panel = group();
  for (let i = 0; i < 14; i++) {
    const at = -19.5 + i * 3, tone = i % 2 ? 'sage2' : 'sage';
    box(3, PANEL_H, 1, tone, at, 0, -20.5, { obj: panel });
    box(1, PANEL_H, 3, tone, -20.5, 0, at, { obj: panel });
  }
  box(42, 2, 2, 'sage', 0, PANEL_H, -20, {}); box(2, 2, 42, 'sage', -20, PANEL_H, 0, {});
  box(40, 3, 0.6, 'wood', 0.5, 0, -19.7, { shadow: false }); box(0.6, 3, 40, 'wood', -19.7, 0, 0.5, { shadow: false });

  // ── the window: frame, sill, a cross of glazing bars; behind it the dusk in three bands, two bushes, the mailbox, four stars ──
  const frame = group(), wx = (WIN.x0 + WIN.x1) / 2, ww = WIN.x1 - WIN.x0;
  box(ww + 2, 2, 5, 'white', wx, WIN.y0 - 2, -20.5, { obj: frame });                                              // the sill, standing out into the room
  box(1, WIN.y1 - WIN.y0, 2, 'white', WIN.x0 + 0.5, WIN.y0, -22, { obj: frame }); box(1, WIN.y1 - WIN.y0, 2, 'white', WIN.x1 - 0.5, WIN.y0, -22, { obj: frame });
  box(ww, 2, 2, 'white', wx, WIN.y1 - 2, -22, { obj: frame });
  box(1, WIN.y1 - WIN.y0, 1, 'white', wx, WIN.y0, -22, { obj: frame }); box(ww, 2, 1, 'white', wx, 51, -22, { obj: frame });
  const out = (w, h, name, step, x, y, dz = 0) => box(w, h, 0.2, name, x, y, -23.3 + dz, { glow: step });
  // (what stands 2.3 g behind the opening shows 2.3 g to the right of where it is: the eye looks in from the left)
  [[60, 18, 0], [53, 7, 1], [47, 6, 2], [42, 5, 3], [26, 16, 4]].forEach(([y, h, step]) => out(ww + 8, h, 'dusk', step, wx - 2, y));
  const bush = (x, y, r) => put(new THREE.CircleGeometry(r * G, 12), 'garden', x, y, -23.05, { glow: 1 });
  bush(-9, 40, 4.5); bush(-5, 37, 3); bush(6, 39, 4); out(ww + 8, 12, 'garden', 0, wx - 2, 26, 0.25);
  out(1, 8, 'garden', 3, 1, 36, 0.3); out(5, 8, 'red', 2, 1, 43, 0.3); out(5, 2, 'red', 3, 1, 51, 0.35); out(3, 1, 'dark', 0, 1, 47, 0.4); // the mailbox on its post
  const stars = [[-8, 70], [-4, 64], [2, 71], [5, 62]].map(([x, y]) => out(0.5, 1, 'white', 4, x, y, 0.3));
  // curtains on a rod, drawn back to both sides
  box(ww + 10, 2, 1, 'wood', wx, 78, -19.5, {});
  [WIN.x0 - 2.5, WIN.x1 + 2.5].forEach(x => { const c = group(); [-1.5, 0, 1.5].forEach((d, i) => box(1.5, 54, i === 1 ? 1.5 : 1, 'curtain', x + d, 24, -19.6, { obj: c })); });

  // ── the lamp on an arm from the left wall; its light is the pendant of the 2D room ──
  const LX = -12, LZ = -14;
  box(9, 2, 1, 'dark', -16.5, 76, LZ, {}); box(0.5, 12, 0.5, 'dark', LX, 64, LZ, {});
  cyl(1, 3.5, 7, 'shade', LX, 57, LZ, { glow: 3 }, 12); cyl(1.6, 1.6, 2, 'shade', LX, 55, LZ, { glow: 4 }, 8);
  // ── on the left wall: the calendar (its red band, the ringed day), the shelf with the camera and three books ──
  const cal = group();
  const CZ = -2;
  box(0.5, 22, 7, 'white', -20.6, 42, CZ, { obj: cal, shadow: false }); box(0.6, 6, 7, 'red', -20.6, 58, CZ, { flat: true }); box(0.7, 3, 1.5, 'red', -20.6, 47, CZ + 1.5, { flat: true });
  [[-2, 53], [-1, 53], [1, 53], [2, 53], [-2, 49], [-0.5, 49], [-2, 45], [-0.5, 45], [1, 45]].forEach(([z, y]) => box(0.65, 2, 0.8, 'wall', -20.6, y, CZ + z, { flat: true }));
  // a line of their photographs, pegged along the wall above it: the string sags, five prints hang from it
  [[18, 74], [14.5, 72], [11, 71], [7.5, 71], [4, 72], [0.5, 74]].forEach(([z, y], i, a) => { if (i) box(0.3, 1, 3.5, 'dark', -20.7, (y + a[i - 1][1]) / 2, z + 1.75, { flat: true }); });
  [[16.2, 'cloth'], [12.7, 'rug'], [9.2, 'sage'], [5.7, 'shade'], [2.2, 'curtain']].forEach(([z, c], i) => { const y = [66, 64.5, 64, 64.5, 66][i]; box(0.4, 7, 2.6, 'white', -20.6, y, z, { shadow: false }); box(0.45, 4, 1.8, c, -20.55, y + 2, z, { flat: true }); });
  box(4, 2, 14, 'wood', -19, 48, 12, {});
  const camera = group();
  box(3, 7, 5, 'dark', -19, 50, 9, { obj: camera }); box(2, 2, 2, 'dark', -19, 57, 8, { obj: camera });
  put(new THREE.CylinderGeometry(1.6 * G, 1.6 * G, 1.5 * G, 10).rotateZ(Math.PI / 2).translate(0, 3.5 / VY, 0), 'curtain', -17, 50, 9.5, {});
  [['cloth', 9], ['red', 10], ['sage', 8]].forEach(([c, h], i) => box(3, h, 1.2, c, -19, 50, 14 + i * 1.4, {}));

  // ── against the right wall: the desk with two drawers, its lamp, the envelope with a red seal; the letter pinned above ──
  const desk = group();
  box(11, 22, 6, 'wood', 15, 0, -17.5, { obj: desk }); box(12, 2, 7, 'wood2', 15, 22, -17.5, {});
  [3, 12].forEach(y => { box(9, 7, 0.4, 'wood2', 15, y, -14.4, { flat: true }); box(1.5, 2, 0.4, 'dark', 15, y + 3, -14.1, { flat: true }); });
  cyl(1.3, 1.6, 2, 'dark', 19, 24, -17, {}, 8); box(0.5, 6, 0.5, 'dark', 19, 26, -17, {});
  cyl(1.2, 2.6, 6, 'shade', 19, 31, -17, { glow: 3 }, 10);
  box(5, 8, 0.5, 'white', 15.5, 24, -19.4, { shadow: false }); box(1.2, 2, 0.3, 'red', 15.5, 28, -19.05, { flat: true });
  box(5, 13, 0.4, 'white', 16.5, 42, -20.7, { shadow: false }); box(1, 1, 0.3, 'red', 16.5, 53, -20.5, { flat: true });
  [45, 48, 51].forEach(y => box(3, 1, 0.3, 'wall', 16.5, y, -20.45, { flat: true }));

  // ── the round table: a cloth to the floor, two plates, the vase with its flowers ──
  const TX = -11, TZ = 11;
  { // the cloth falls in pleats: every other fold of the hem stands out, so the folds take the light in turn
    const g = new THREE.CylinderGeometry(6.2 * G, 6.2 * G, 24 / VY, 24, 1, true).translate(0, 12 / VY, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.01) { const a = Math.round(Math.atan2(p.getZ(i), p.getX(i)) / (Math.PI / 12)), r = (a % 2 ? 7.4 : 6.3) / 6.2; p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r); }
    g.computeVertexNormals(); put(g.toNonIndexed(), 'cloth', TX, 0, TZ, {}).geometry.computeVertexNormals();
  }
  cyl(6.5, 6.5, 2, 'cloth', TX, 24, TZ, {}, 20);
  [[-2.6, 1.6], [2.4, -1.8]].forEach(([dx, dz]) => { const p = group(); cyl(2, 1.6, 1, 'white', TX + dx, 26, TZ + dz, { obj: p }, 10); box(1.2, 1, 1, 'red', TX + dx - 0.3, 27, TZ + dz, { shadow: false }); box(1, 1, 1, 'leaf', TX + dx + 0.6, 27, TZ + dz + 0.5, { shadow: false }); });
  cyl(0.7, 0.9, 6, 'white', TX - 0.5, 26, TZ - 3.4, {}, 8); box(0.5, 6, 0.5, 'leaf', TX - 0.5, 32, TZ - 3.4, { shadow: false });
  box(2, 3, 2, 'red', TX - 0.5, 37, TZ - 3.4, { shadow: false }); box(1.5, 2, 1.5, 'red', TX - 1.8, 34, TZ - 3, { shadow: false });
  // ── the rug they stand on (two rings), a plant in the back corner, a trailing one on a small shelf by the window ──
  const rug = (r, h, name) => { const m = cyl(r, r, h, name, 4, 0, 5, { flat: true }, 28); m.scale.z = 0.78; };
  rug(13, 0.15, 'rug'); rug(10.5, 0.3, 'red');
  const leaf = (from, to, r, name) => { const a = new THREE.Vector3(from[0] * G, from[1] / VY, from[2] * G), b = new THREE.Vector3(to[0] * G, to[1] / VY, to[2] * G), m = put(new THREE.CylinderGeometry(0, r * G, a.distanceTo(b), 5), name, 0, 0, 0, { shadow: false }); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); };
  const PX = -17, PZ = 18; // at the open end of the left wall, clear of their heads
  cyl(2.6, 2, 8, 'pot', PX, 0, PZ, {}, 10);
  [[0.5, 30, 0], [3.5, 22, 1], [1, 24, -3.5], [3, 27, -2.5], [4, 13, 2.5], [-1, 20, 3], [0.5, 26, 2.5]].forEach(([dx, dy, dz], i) => leaf([PX, 8, PZ], [PX + dx, 8 + dy, PZ + dz], 1.5, i % 2 ? 'leaf' : 'sage'));
  box(5, 2, 3, 'wood', 17.5, 66, -19.5, {}); cyl(1.4, 1.1, 4, 'pot', 17.5, 68, -19.5, {}, 8);
  [[-2, -7, 1], [1.5, -9, 1.5], [-0.5, -11, 2], [2.4, -5, 1], [-1.5, 5, 0.5], [1.2, 6, 0.8]].forEach(([dx, dy, dz], i) => leaf([17.5, 72, -19.5], [17.5 + dx, 72 + dy, -19.5 + dz], 1, i % 2 ? 'sage' : 'leaf'));

  // ── light. The dusk comes from outside, through the window, and is the only light that throws a shadow: its patch on the floor is
  //    the window's own shape, glazing bars and all. Two warm lamps answer it, and their bounce fills the shade, so only what the dusk reaches turns cool ──
  scene.add(new THREE.HemisphereLight(0xe0c4a4, 0x5a4638, 1.0)); // the lamps' own bounce: the shade of this room is warm
  const dusk = new THREE.DirectionalLight(0xa8c2ff, 2.1), dir = new THREE.Vector3(0.1, -0.5, 0.86).normalize();
  dusk.target.position.set(0.4, 0, 0); dusk.position.copy(dusk.target.position).addScaledVector(dir, -22); scene.add(dusk, dusk.target);
  dusk.castShadow = true; dusk.shadow.mapSize.set(2048, 2048); dusk.shadow.bias = -0.002; dusk.shadow.normalBias = 0.03;
  Object.assign(dusk.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 44 });
  const lamp = (x, y, z, power, reach) => { const l = new THREE.PointLight(0xffb46c, power, reach, 2); l.position.set(x * G, y / VY, z * G); l.userData.power = power; scene.add(l); return l; };
  const lamps = [lamp(LX, 52, LZ, 5.5, 6.5), lamp(18.6, 30, -16.4, 2.6, 3.6)];

  // ── time, in steps: a pixel artist redraws a lamp's pool a few times a second at most, and a star is on or off ──
  const BREATH = [0, 1, 2, 1], starMat = stars.map(s => s.material);
  function at(t) {
    lamps.forEach((l, i) => { l.intensity = l.userData.power * (1 + 0.035 * BREATH[Math.floor(t / 1.5 + i * 0.5) % 4]); });
    starMat.forEach((m, i) => { m.color.g = ((Math.floor(t / 0.75 + i * 1.3) % 4 === 0 ? 3 : 4) + 1) / 255; });
  }
  px.shadows(); at(0);
  return { ...px, lamps, dusk, at, WIN };
}
