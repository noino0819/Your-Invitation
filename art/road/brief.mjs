// the brief in px of the 184×120 frame → fractions (node brief.mjs > brief.json; refkit plan --brief brief.json)
const W = 184, H = 120, f = (x, y, w, h) => [x / W, y / H, w / W, h / H], o = (p) => p.map(([x, y]) => [x / W, y / H]), c = (px) => px / H;
const SKY = [0xc5ddc6, 0xe1eecc, 0xf3f8e2], FAR = [0x8fa898, 0xa8bfae, 0xbdd0c0], MID = [0x7f8c7a, 0x98a590, 0xaebaa4], HEDGE = [0x4f7a4a, 0x6f9860, 0x8cb274];
const PAVE = [0x857e6e, 0x928a7a, 0x9e9686, 0xa9a190], KERB = [0x9a9382, 0xaaa392, 0xb8b1a0], ROAD = [0x5d5d5b, 0x6c6c69, 0x7b7b77];
const STONE = [0x8a8373, 0x9f9786, 0xb1a997, 0xc1b9a7], GLASS = [0x466a80, 0x5a8298, 0x6f9bb0, 0x8cb4c6, 0xaecfda], STEEL = [0x2c343c, 0x3a444e, 0x4c5863, 0x65727e, 0x8794a0];
const LEAF = [0x2f6336, 0x3f7c3f, 0x559647, 0x76b257], BARK = [0x4a3528, 0x5f4533, 0x7a5a40], RED = [0x9c3a30, 0xbf4a3e, 0xd9584a], WARM = [0xe8b860, 0xf6dc9c, 0xfdf0c4], PAPER = [0xb9b5ab, 0xd8d4ca, 0xecE8de];
const OCHRE = [0x9a8038, 0xb39647, 0xc9ad5a];
const P = 'play', up = { kind: 'plane', pitch: 55 }, lit = { kind: 'plane', yaw: 12 }, side = { kind: 'plane', yaw: -65 }, under = { kind: 'plane', pitch: -22 };
const sky = (id, y, h, col) => ({ id, plane: 'sky', box: f(0, y, W, h), ramp: [col], body: 0, form: 'flat' });
/** a box on the play plane @param {string} id */
const b = (id, x, y, w, h, ramp, body, more = {}) => ({ id, plane: P, box: f(x, y, w, h), ramp, body, form: 'flat', ...more });
const glassy = { gloss: 0.5 };
const crown = (id, x, y, w, h) => ({ id, plane: P, box: f(x, y, w, h), kind: 'ellipse', ramp: LEAF, body: 2, form: { kind: 'round', of: 'sphere' }, group: 'tree', cast: 'none' });
const tree = (n, x, top, w, h) => [crown(`crown${n}`, x - w / 2, top + 3, w, h - 3),
  crown(`tuft${n}`, x - w * 0.5 + (n % 2 ? 0 : w * 0.34), top, w * 0.66, h * 0.5),          // a cluster high on one side
  crown(`lobe${n}`, x - w * 0.5 - 1 + (n % 2 ? w * 0.42 : 0), top + h * 0.48, w * 0.64, h * 0.5),   // and one low on the other
  b(`trunk${n}`, x - 1, top + h - 5, 3, 92 - top - h + 5, BARK, 1, { form: { kind: 'round', of: 'cylinder' }, cast: 'none' }), b(`planter${n}`, x - 4, 89, 9, 3, STONE, 3)];
// mid blocks: a front face and a side face turned from the key, each ONE light value
const block = (n, x, y, w, plane = 'mid', ramp = MID) => [{ id: `${plane}${n}`, plane, box: f(x, y, w, 96 - y), ramp, body: 1, form: lit }, { id: `${plane}${n}s`, plane, box: f(x + w, y, Math.round(w * 0.35), 96 - y), ramp, body: 1, form: side }];
// the park's crowns behind the street: round masses, each its own size
const park = (n, x, y, w, h) => ({ id: `park${n}`, plane: 'mid', box: f(x, y, w, h), kind: 'ellipse', ramp: HEDGE, body: 1, form: { kind: 'round', of: 'sphere' }, group: 'park' });
const brief = { size: [W, H], scene: [1, 1], planes: ['mid', 'far'], backdrop: true,
  shapes: [
    sky('skytop', 0, 9, 0xd3e6cb), sky('skymid', 9, 11, 0xdaeacc), sky('sky', 20, 76, 0xe1eecc),
    { id: 'farbase', plane: 'far', box: f(0, 29, W, 67), ramp: FAR, body: 1, form: lit },
    ...[[2, 23, 7], [13, 15, 8], [33, 9, 8], [47, 21, 9], [64, 13, 7], [74, 5, 6], [90, 19, 9], [106, 11, 8], [120, 21, 8], [176, 15, 8]].flatMap(([x, y, w], n) => block(n, x, y, w, 'far', FAR)),
    ...block(1, 0, 37, 10), ...block(2, 18, 29, 12), ...block(3, 54, 33, 11), ...block(4, 114, 31, 9), ...block(5, 174, 34, 7),
    { id: 'hedge', plane: 'mid', box: f(0, 74, W, 22), ramp: HEDGE, body: 0, form: lit },
    ...[[-6, 45, 20, 30], [10, 41, 22, 32], [28, 46, 18, 28], [42, 42, 24, 34], [110, 42, 24, 34], [170, 46, 22, 32]].map(([x, y, w, h], n) => park(n, x, y, w, h)),
    // ground: the walking row y 100–112 stays clear
    b('apron', 0, 92, W, 4, STONE, 1, { form: up, cast: 'none' }),
    b('tactile', 0, 96, W, 2, OCHRE, 1, { form: up, cast: 'none' }),
    b('pavement', 0, 98, W, 14, PAVE, 2, { form: { kind: 'plane', pitch: 55, ridged: { along: 'u', period: c(5), profile: 'round' } }, pattern: { kind: 'panels', cell: c(7) }, cast: 'none' }),
    b('kerb', 0, 112, W, 3, KERB, 2, { form: { kind: 'plane', pitch: 20 }, cast: 'none' }),
    ...[6, 30, 54, 78, 102, 126, 150, 174].map((x, i) => b(`dash${i}`, x, 117, 9, 1, KERB, 2, { form: { kind: 'plane', pitch: 72 }, cast: 'none' })),
    b('road', 0, 115, W, 5, ROAD, 1, { form: { kind: 'plane', pitch: 72 }, cast: 'none' }),
    // 1 · the station exit: glass back wall, steel roof and posts, the stairwell with treads, the sign
    b('station', 6, 62, 36, 30, GLASS, 2, { pattern: { kind: 'panels', cell: c(6) }, transl: 0.3 }),
    b('stroof', 3, 58, 42, 4, STEEL, 3, { form: up }),
    b('stpostl', 5, 62, 2, 30, STEEL, 2), b('stpostr', 41, 62, 2, 30, STEEL, 2),
    b('stairwell', 10, 68, 28, 24, STEEL, 0, { cast: 'form' }),
    { id: 'stairs', plane: P, outline: o([[10, 92], [16, 73], [32, 73], [38, 92]]), ramp: STONE, body: 2, cast: 'form', form: { kind: 'plane', pitch: 35, ridged: { along: 'u', period: c(4), profile: 'step' } } },
    { id: 'stwalll', plane: P, outline: o([[10, 69], [16, 69], [16, 73], [10, 92]]), ramp: STONE, body: 1, cast: 'form', form: { kind: 'plane', yaw: -60 } },
    { id: 'stwallr', plane: P, outline: o([[38, 69], [32, 69], [32, 73], [38, 92]]), ramp: STONE, body: 1, cast: 'form', form: { kind: 'plane', yaw: 60 } },
    b('strail', 23, 74, 2, 18, STEEL, 3, { cast: 'form' }),
    b('signpole', 46, 46, 2, 46, STEEL, 2, { cast: 'none' }),
    b('signframe', 39, 32, 16, 14, STEEL, 1, { cast: 'none' }),
    b('sign', 40, 33, 14, 12, PAPER, 1, { role: 'accent', cast: 'none' }),
    { id: 'line1', plane: P, box: f(41, 36, 6, 6), kind: 'ellipse', tone: 0x0052a4, form: 'flat', unlit: true, role: 'accent', cast: 'none' },
    { id: 'line2', plane: P, box: f(47, 36, 6, 6), kind: 'ellipse', tone: 0x00a84d, form: 'flat', unlit: true, role: 'accent', cast: 'none' },
    // 2 · the mall: three storeys of stone and glass, so its sign band and upper glass stand above the couple's heads (y 44)
    b('mall', 69, 30, 39, 62, STONE, 2, { form: { kind: 'flat', ridged: { along: 'v', period: c(13), profile: 'step' } }, pattern: { kind: 'panels', cell: c(6) } }),   // piers and bays
    b('mallside', 108, 30, 4, 62, STONE, 2, { form: side }),
    b('mallcap', 68, 28, 45, 3, STONE, 3, { form: up }),
    b('mallmark', 85, 33, 8, 5, RED, 2, { role: 'accent', cast: 'form' }),
    b('mallglass', 72, 41, 33, 9, GLASS, 2, { form: { kind: 'plane', pitch: 16 }, pattern: { kind: 'panels', cell: c(5) }, ...glassy, cast: 'form' }),   // panes lean to the sky a little: a lighter value than the stone
    b('mallglass2', 72, 55, 33, 9, GLASS, 2, { form: { kind: 'plane', pitch: 16 }, pattern: { kind: 'panels', cell: c(5) }, ...glassy, cast: 'form' }),
    b('awning', 76, 70, 26, 5, RED, 1, { role: 'accent', form: { kind: 'plane', pitch: 40, ridged: { along: 'u', period: c(4), profile: 'round' } } }),
    b('valance', 76, 74, 26, 2, RED, 0, { cast: 'form' }),
    b('door', 78, 76, 22, 16, STEEL, 0, { form: under, cast: 'form' }),   // the doorway and the shop fronts sit back under the awning
    b('leafl', 79, 77, 9, 15, GLASS, 3, { form: under, cast: 'form' }), b('leafr', 90, 77, 9, 15, GLASS, 3, { form: under, cast: 'form' }),
    b('shopl', 71, 77, 5, 10, GLASS, 1, { form: under, cast: 'form' }), b('shopr', 102, 77, 5, 10, GLASS, 1, { form: under, cast: 'form' }),
    // 3, 4 · the tower: a round glass shaft, the lift core up its face from the lobby door, the lit 41st floor, its roof and flag
    b('tower', 132, 12, 46, 80, GLASS, 2, { form: { kind: 'round', of: 'cylinder' }, pattern: { kind: 'panels', cell: c(5) }, gloss: 0.3 }),
    b('towercap', 131, 10, 48, 3, STEEL, 4, { form: up }),
    b('hall41', 132, 13, 46, 7, WARM, 1, { role: 'light', emis: 90 }),
    ...[139, 147, 155, 163, 171].map((x, i) => b(`mull${i}`, x, 13, 1, 7, STEEL, 1, { role: 'opening' })),
    b('hallsill', 132, 20, 46, 1, STEEL, 1, { role: 'opening' }),
  b('hallfloor', 132, 17, 46, 3, WARM, 0, { role: 'light', emis: 60 }),   // the hall's lower third a step deeper: the room behind the panes
  b('penthouse', 138, 6, 16, 4, STEEL, 3, { cast: 'none' }), b('penthousecap', 137, 5, 18, 1, STEEL, 4, { form: up, cast: 'none' }),   // plant room on the roof: the tower's top gets a silhouette of its own
    b('core', 142, 21, 5, 49, GLASS, 3, { cast: 'form' }),
    b('podium', 132, 70, 46, 22, STONE, 2, { pattern: { kind: 'panels', cell: c(9) } }),
    b('lobbyroof', 134, 70, 21, 2, STEEL, 3, { form: up }),
    b('lobby', 137, 74, 15, 18, WARM, 1, { cast: 'form' }),
    b('lobbymull', 144, 74, 1, 18, STEEL, 1, { cast: 'form' }),
    b('flagpole', 165, 1, 1, 9, STEEL, 3, { cast: 'none' }),
    // street trees stand in the gaps between the fronts, against the park: nothing of theirs overlaps a wall
    ...tree(1, 58, 55, 16, 22), ...tree(2, 122, 53, 16, 24),
  ],
  light: { key: { azimuth: 124, elevation: 50, behind: false, color: '#fff1d6', intensity: 1.15 }, fill: { near: 0.42, far: 0.6 }, haze: { color: '#dde9cc', from: 0.15, to: 0.6 },
    lamps: [], mirrors: [] },
  motion: [],
  regions: [
    { name: 'tower', box: f(132, 22, 46, 46), shape: 'tower' }, { name: 'mall', box: f(69, 30, 43, 62) }, { name: 'station', box: f(6, 62, 36, 30), shape: 'station' },
    { name: 'pavement', box: f(0, 98, W, 14), shape: 'pavement' }, { name: 'sky', box: f(0, 0, 124, 9), shape: 'skytop' }, { name: 'tree', box: f(114, 53, 16, 24), shape: 'crown2' },
  ] };
console.log(JSON.stringify(brief, null, 1));
