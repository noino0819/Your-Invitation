// pixel.js — draws a three.js scene the way a pixel artist would paint it (art/research/3d.md has the sources for each rule).
//
//   const px = createPixel(THREE, canvas, { W, H, hx, ramps, backdrop });
//   px.box(...) / px.cyl(...) / px.put(geometry, row, x, y, z)   build, in grid units
//   px.render()                                                  one frame onto the canvas, W+2 × H+2 art px
//
// The rules it holds:
//   camera   orthographic, pitch 30°, yaw 45°: an edge along x or z is exactly "2 across, 1 down", and a point on the grid (x, z in
//            g = 2 px across · 1 px down, y in px) lands on a pixel corner, so every box edge is a perfect pixel line
//   light    never becomes a colour by itself. The scene is lit as plain white, that light is cut into five steps, and the step
//            picks a colour out of the surface's own ramp (a warm row where a lamp wins, a cool row where the dusk does). So
//            whatever the lamps do, only palette colours come out, and a shadow is a darker, cooler colour, not a greyer one
//   lines    a dark line where the surface stands in front of what is behind it, on the nearer pixel only (1 px, inside the shape,
//            none where two things touch); a light line on a convex edge that the light reaches, never in a concave corner. Both
//            are the surface's own ramp one step down or up, not black or white
//   crumbs   a pixel that ends up alone among its neighbours takes their colour (a glow's own single pixels, the stars, stay)
//   sprites  hand-drawn pictures stand in the scene px for px: drawn last, hidden by what is nearer, untouched by lines and clean-up

const N_BANDS = 5, COLS = N_BANDS + 1; // a ramp row: ink, then five steps dark → light

// ── colour: OKLCh, where "darker and cooler" can be said in numbers ──
const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const gam = c => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)));
export function toLch(hex) {
  const r = lin(hex >> 16 & 255), g = lin(hex >> 8 & 255), b = lin(hex & 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A) * 180 / Math.PI];
}
export function fromLch([L, C, h]) {
  for (let c = C; ; c *= 0.94) { // out of gamut: give up chroma, keep lightness and hue
    const A = c * Math.cos(h * Math.PI / 180), B = c * Math.sin(h * Math.PI / 180);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c < 0.004 || rgb.every(v => v > -0.002 && v < 1.002)) return rgb.map(gam);
  }
}
// move a colour: lightness × l, chroma × c, hue a share `by` of the way toward `to` degrees (the short way round)
export const shift = (hex, { l = 1, c = 1, to = 0, by = 0 }) => { const [L, C, h] = toLch(hex); const d = ((to - h + 540) % 360) - 180; return fromLch([Math.min(1, L * l), C * c, h + d * by]); };
const hexOf = ([r, g, b]) => r << 16 | g << 8 | b;
// a neutral row and the two a light can turn it into. `ramp` is five colours dark → light (or one colour: the steps are made from it,
// shadows toward violet, lights toward yellow: research/3d.md §3)
export function rampRows(ramp) {
  if (typeof ramp === 'number') ramp = [{ l: 0.52, c: 0.55, to: 275, by: 0.26 }, { l: 0.7, c: 0.62, to: 275, by: 0.16 }, { l: 0.85, c: 0.85, to: 275, by: 0.07 }, {}, { l: 1.1, c: 0.92, to: 95, by: 0.12 }].map(s => hexOf(shift(ramp, s)));
  const ink = hexOf(shift(ramp[0], { l: 0.6, c: 0.8, to: 280, by: 0.2 }));
  const row = [ink, ...ramp];
  return { warm: row.map((h, i) => shift(h, { c: 1.08, to: 62, by: 0.05 + 0.02 * i })), cool: row.map((h, i) => shift(h, { l: 0.96, c: 0.82, to: 262, by: 0.2 - 0.02 * i })) };
}

export function createPixel(THREE, canvas, { W = 184, H = 184, hx = 14, ramps, backdrop = 0x2e2b25, centre = 40 }) {
  const LW = W + 2, LH = H + 2;                       // one spare art px on every side: room to slide by the part of a pixel a snapped camera leaves
  const PPU = hx * Math.SQRT2, PITCH = Math.PI / 6;   // art px per world unit across the view · the camera looks 30° down
  const VY = PPU * Math.cos(PITCH), G = 1 / 7;        // art px per world unit of height · one grid step in world units (2 px across, 1 px down)
  const NEAR = 4, FAR = 40;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap; renderer.shadowMap.autoUpdate = false; // one clean hard shape, drawn once
  const scene = new THREE.Scene(), people = new THREE.Scene();

  const cam = new THREE.OrthographicCamera(-LW / PPU / 2, LW / PPU / 2, LH / PPU / 2, -LH / PPU / 2, NEAR, FAR);
  const TARGET = new THREE.Vector3(0, centre / VY, 0), EYE = new THREE.Vector3(1, Math.SQRT2 * Math.tan(PITCH), 1).normalize().multiplyScalar(22);
  cam.position.copy(TARGET).add(EYE); cam.lookAt(TARGET); cam.updateMatrixWorld();
  const RIGHT = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), UP = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), INTO = new THREE.Vector3(-1, 0, -1).normalize();

  // ── the ramp table: two texel rows per material (warm, cool), six columns ──
  const names = Object.keys(ramps), rowOf = Object.fromEntries(names.map((n, i) => [n, i]));
  const table = new Uint8Array(COLS * names.length * 2 * 4);
  names.forEach((n, i) => { const { warm, cool } = rampRows(ramps[n]); [warm, cool].forEach((row, w) => row.forEach((c, k) => table.set([...c, 255], ((i * 2 + w) * COLS + k) * 4))); });
  const tRamp = new THREE.DataTexture(table, COLS, names.length * 2); tRamp.needsUpdate = true;

  // ── what a mesh is drawn with says what it IS, not what colour: r = its ramp row, g = 0 lit / n = unlit at step n - 1, b = which object ──
  let nObj = 0;
  const idMat = (name, glow, obj, flat) => { if (!(name in rowOf)) throw new Error('no ramp ' + name); return new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(rowOf[name] / 255, ((glow == null ? 0 : glow + 1) + (flat ? 64 : 0)) / 255, obj / 255, THREE.LinearSRGBColorSpace), toneMapped: false }); };
  // x, z in grid steps, y in art px: the middle of the shape's foot. glow = the step an unlit thing shows (a lamp shade, the sky) ·
  // flat = something painted or lying on a surface (a rug, a drawer front): it takes no line and no edge light of its own ·
  // unseen = it only throws a shadow (the ceiling this model has had taken off)
  const hidden = [];
  const put = (geo, name, x, y, z, { glow, obj, shadow = true, flat = false, unseen = false } = {}) => {
    const m = new THREE.Mesh(geo, idMat(name, glow, obj ?? (nObj = nObj % 250 + 1), flat));
    m.position.set(x * G, y / VY, z * G); m.castShadow = unseen || (glow == null && shadow && !flat); m.receiveShadow = glow == null && !unseen;
    if (unseen) { m.visible = false; hidden.push(m); }
    scene.add(m); return m;
  };
  const box = (w, h, d, name, x, y, z, o) => put(new THREE.BoxGeometry(w * G, h / VY, d * G).translate(0, h / VY / 2, 0), name, x, y, z, o);
  const cyl = (rt, rb, h, name, x, y, z, o, seg = 16) => put(new THREE.CylinderGeometry(rt * G, rb * G, h / VY, seg).translate(0, h / VY / 2, 0), name, x, y, z, o);
  const group = () => (nObj = nObj % 250 + 1); // the next shapes that are given { obj: id } are one object: no line between them

  // ── three pictures of the scene: its light (everything plain white), what each pixel is, and which way each surface faces ──
  const target = (type, depth) => { const t = new THREE.WebGLRenderTarget(LW, LH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type }); if (depth) { t.depthTexture = new THREE.DepthTexture(LW, LH); t.depthTexture.type = THREE.UnsignedIntType; } return t; };
  const rtLight = target(THREE.HalfFloatType), rtId = target(THREE.UnsignedByteType, true), rtNormal = target(THREE.UnsignedByteType), rtPaint = target(THREE.UnsignedByteType);
  const WHITE = new THREE.MeshLambertMaterial({ color: 0xffffff }), NORMAL = new THREE.MeshNormalMaterial();

  const VERT = 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const u = { tLight: { value: rtLight.texture }, tId: { value: rtId.texture }, tNormal: { value: rtNormal.texture }, tDepth: { value: rtId.depthTexture }, tRamp: { value: tRamp },
    range: { value: FAR - NEAR }, ppu: { value: PPU }, steps: { value: new THREE.Vector4(0.1, 0.22, 0.42, 0.8) }, warmth: { value: 1.12 }, edge: { value: new THREE.Vector2(0.16, 1) }, view: { value: 0 },
    backdrop: { value: new THREE.Color(backdrop).convertLinearToSRGB() } };
  const paint = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: VERT, depthTest: false, depthWrite: false, fragmentShader: `
    precision highp float; precision highp int;
    uniform sampler2D tLight, tId, tNormal, tDepth, tRamp; uniform float range, ppu, warmth; uniform vec4 steps; uniform vec2 edge; uniform int view; uniform vec3 backdrop;
    out vec4 o;
    vec4 idAt(ivec2 p) { return texelFetch(tId, p, 0); }
    float depthAt(ivec2 p) { return texelFetch(tDepth, p, 0).r * range; }                 // world units from the near plane (orthographic: linear)
    vec3 normalAt(ivec2 p) { return normalize(texelFetch(tNormal, p, 0).rgb * 2. - 1.); } // in view space: x right, y up, z toward the eye
    void main() {
      ivec2 p = ivec2(gl_FragCoord.xy); vec4 id = idAt(p);
      if (id.a < .5) { o = vec4(backdrop, 0.); return; }
      int row = int(id.r * 255. + .5), flags = int(id.g * 255. + .5), glow = flags % 64, obj = int(id.b * 255. + .5); bool flat_ = flags >= 64;
      vec3 L = texelFetch(tLight, p, 0).rgb; float m = max(L.r, max(L.g, L.b));
      int band = glow > 0 ? glow - 1 : int(step(steps.x, m) + step(steps.y, m) + step(steps.z, m) + step(steps.w, m));
      int cool = glow > 0 || L.r > L.b * warmth ? 0 : 1;
      if (cool == 1 && glow == 0) band = min(band, 3);                                          // the top step is a lamp's: the dusk lights, it does not shine
      float d = depthAt(p); vec3 n = normalAt(p); bool line = false, rim = false;
      if (glow == 0 && !flat_ && edge.y > .5) for (int i = 0; i < 4; i++) {
        ivec2 e = ivec2(i == 0 ? 1 : i == 1 ? -1 : 0, i == 2 ? 1 : i == 3 ? -1 : 0); vec4 q = idAt(p + e);
        // where my own surface would be one pixel over: beyond that, the neighbour is behind me and the edge is mine
        float mine = d + dot(vec2(e), n.xy) / max(n.z, .2) / ppu, dq = q.a < .5 ? d + 99. : depthAt(p + e);
        if (dq - mine > edge.x) { line = true; continue; }
        if (q.a < .5 || abs(dq - d) > edge.x) continue;
        vec3 nq = normalAt(p + e);
        // two faces of one solid meeting: light the edge if it is convex (the neighbour's face leans away along the step) and only
        // from the face that looks more up and toward the eye, so the line is 1 px and lies on the top of things
        if (int(q.g * 255. + .5) < 64 && dot(n, nq) < .7 && dot(nq - n, vec3(vec2(e), 0.)) > .2 && dot(n - nq, vec3(.3, 1., .6)) > 0.) rim = true;
      }
      if (line) band -= 1; else if (rim && band >= 2 && band < 4) band += 1;
      if (view == 1) { o = vec4(vec3(m), 1.); return; }
      if (view == 2) { o = vec4(n * .5 + .5, 1.); return; }
      if (view == 3) { o = vec4(float(row) / 16., float(obj % 7) / 7., float(obj % 3) / 3., 1.); return; }
      if (view == 4) { o = vec4(vec3(float(band) / 4.), 1.); return; }
      o = vec4(texelFetch(tRamp, ivec2(band + 1, row * 2 + cool), 0).rgb, glow > 0 ? .5 : 1.); // alpha .5 marks a glow: the clean-up leaves it be
    }` });
  // the last look a pixel artist gives the picture: a pixel that stands alone among its eight neighbours joins the most common of the four beside it
  const clean = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { tPaint: { value: rtPaint.texture }, on: { value: 1 } }, vertexShader: VERT, depthTest: false, depthWrite: false, fragmentShader: `
    precision highp float; uniform sampler2D tPaint; uniform int on; out vec4 o;
    void main() {
      ivec2 p = ivec2(gl_FragCoord.xy), s = textureSize(tPaint, 0) - 1; vec4 c = texelFetch(tPaint, p, 0); o = vec4(c.rgb, 1.);
      if (on == 0 || c.a < .9) return;
      vec3 n[4]; int k = 0;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { if (x == 0 && y == 0) continue;
        vec3 q = texelFetch(tPaint, clamp(p + ivec2(x, y), ivec2(0), s), 0).rgb; if (distance(q, c.rgb) < .004) return;
        if (x == 0 || y == 0) n[k++] = q; }
      int best = 0, most = 0;
      for (int i = 0; i < 4; i++) { int same = 0; for (int j = 0; j < 4; j++) same += distance(n[i], n[j]) < .004 ? 1 : 0; if (same > most) { most = same; best = i; } }
      if (most >= 2) o = vec4(n[best], 1.);
    }` });
  const pass = (mat, to) => { quad.material = mat; renderer.setRenderTarget(to); renderer.render(quad, flat); };

  // ── a hand-drawn picture standing in the scene: a sheet upright and turned to the camera, as tall as the picture divided by the
  //    cosine of the pitch (so it comes out exactly the picture's height), its left and bottom edges on whole art px ──
  const res = { value: new THREE.Vector2(LW, LH) };
  const sprite = (texture, wpx, hpx, [x, y, z], { dx = 0, order = 1 } = {}) => {
    texture.minFilter = texture.magFilter = THREE.NearestFilter; texture.generateMipmaps = false; texture.colorSpace = THREE.NoColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wpx / PPU, hpx / PPU / UP.y), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { map: { value: texture }, tDepth: u.tDepth, res },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D map, tDepth; uniform vec2 res; varying vec2 vUv; void main() { vec4 c = texture2D(map, vUv); if (c.a < .5 || texture2D(tDepth, gl_FragCoord.xy / res).r < gl_FragCoord.z) discard; gl_FragColor = vec4(c.rgb, 1.); }' }));
    const at = new THREE.Vector3(x * G, y / VY, z * G), rel = at.clone().sub(TARGET), a = rel.dot(RIGHT) * PPU - wpx / 2 + dx, b = rel.dot(UP) * PPU;
    at.addScaledVector(RIGHT, (Math.round(a) - a + dx) / PPU).addScaledVector(INTO, (Math.round(b) - b) / PPU / UP.dot(INTO));
    m.position.copy(at).y += hpx / PPU / UP.y / 2; m.rotation.y = Math.PI / 4; m.renderOrder = order; people.add(m); return m;
  };

  // the camera may slide by whole art px along its own right and up; the caller slides the canvas by what was rounded off
  const look = (pxRight = 0, pxUp = 0) => { cam.position.copy(TARGET).add(EYE).addScaledVector(RIGHT, Math.round(pxRight) / PPU).addScaledVector(UP, Math.round(pxUp) / PPU); cam.updateMatrixWorld(); };
  function render() {
    const bg = scene.background; scene.background = null; renderer.setClearColor(0x000000, 0);
    scene.overrideMaterial = WHITE; renderer.setRenderTarget(rtLight); renderer.clear(); renderer.render(scene, cam);
    scene.overrideMaterial = NORMAL; renderer.setRenderTarget(rtNormal); renderer.clear(); renderer.render(scene, cam);
    scene.overrideMaterial = null; renderer.setRenderTarget(rtId); renderer.clear(); renderer.render(scene, cam);
    scene.background = bg;
    pass(paint, rtPaint); pass(clean, null);
    const was = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null); renderer.render(people, cam); renderer.autoClear = was;
  }
  return { THREE, renderer, scene, people, cam, u, clean, put, box, cyl, group, sprite, look, render, shadows: () => { hidden.forEach(m => { m.visible = true; }); renderer.shadowMap.needsUpdate = true; scene.overrideMaterial = WHITE; renderer.setRenderTarget(rtLight); renderer.render(scene, cam); scene.overrideMaterial = null; hidden.forEach(m => { m.visible = false; }); }, W, H, LW, LH, PPU, VY, G, rowOf };
}
