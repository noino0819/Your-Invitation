// 무손실 GIF: 프레임에 쓰인 색 그대로 (디더·양자화 없음). 배경 루프는 바뀐 px 만, 스프라이트(key)는 프레임마다 통째로 담는다.
// 프레임 = Uint32Array (RGBA 바이트를 그대로 본 것), 한 장면의 색은 256 개를 넘지 않는다 (엔진의 팔레트).

/** @param {Uint8Array} px colour indices @param {number} bits the code size @param {number[]} out */
function lzw(px, bits, out) {
  const CLEAR = 1 << bits, EOI = CLEAR + 1, table = new Map(), buf = [];
  let size = bits + 1, next = EOI + 1, cur = 0, nb = 0;
  const put = code => { cur |= code << nb; nb += size; while (nb >= 8) { buf.push(cur & 255); cur >>>= 8; nb -= 8; } };
  put(CLEAR);
  let p = px[0];
  for (let i = 1; i < px.length; i++) {
    const c = px[i], k = (p << 8) | c, v = table.get(k);
    if (v !== undefined) { p = v; continue; }
    put(p);
    if (next > (1 << size) - 1 && size < 12) size++;      // the reader's table has just filled this code size
    if (next < 4096) table.set(k, next++);
    else { put(CLEAR); table.clear(); size = bits + 1; next = EOI + 1; }
    p = c;
  }
  put(p); if (next > (1 << size) - 1 && size < 12) size++;
  put(EOI); if (nb > 0) buf.push(cur & 255);
  out.push(bits);
  for (let i = 0; i < buf.length; i += 255) { const n = Math.min(255, buf.length - i); out.push(n); for (let j = 0; j < n; j++) out.push(buf[i + j]); }
  out.push(0);
}

/** @param {Uint32Array[]} frames @param {number} w @param {number} h
 * @param {{ delay?: number, loop?: boolean, key?: number | null }} [o]   delay: 1/100 s a frame (4 = 25 fps) · loop: false = plays once and holds its last frame ·
 *   key: that colour is clear in every frame (a sprite on a key colour)
 * @returns {Uint8Array} */
export function encodeGif(frames, w, h, o = {}) {
  const delay = o.delay ?? 4, key = o.key ?? null, sprite = key !== null;
  const index = new Map();
  for (const f of frames) { let last = -1; for (let i = 0; i < f.length; i++) { const c = f[i]; if (c !== last) { last = c; if (c !== key && !index.has(c)) index.set(c, index.size); } } }
  const clear = sprite || index.size <= 255, n = index.size + (clear ? 1 : 0);   // index 0 stays clear while there is room: an unchanged px costs nothing
  if (n > 256) throw new Error(`GIF: ${index.size} colours in one clip (at most 256)`);
  let bits = 2; while ((1 << bits) < n) bits++;
  const out = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, w & 255, w >> 8, h & 255, h >> 8, 0x80 | ((bits - 1) << 4) | (bits - 1), 0, 0];
  const table = new Uint8Array(3 << bits);
  for (const [c, i] of index) { const j = (i + (clear ? 1 : 0)) * 3; table[j] = c & 255; table[j + 1] = (c >> 8) & 255; table[j + 2] = (c >> 16) & 255; }
  for (const b of table) out.push(b);
  if (o.loop !== false) out.push(0x21, 0xff, 0x0b, 0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30, 0x03, 0x01, 0, 0, 0);
  const at = c => index.get(c) + (clear ? 1 : 0);
  let prev = null;
  for (const f of frames) {
    let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1;
    if (prev && !sprite) {                                   // only the box that changed
      x0 = w; y0 = h; x1 = -1; y1 = -1;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (f[i] !== prev[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) x0 = y0 = x1 = y1 = 0;                     // nothing moved: one px holds the frame's time
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, px = new Uint8Array(bw * bh);
    for (let y = 0, k = 0; y < bh; y++) for (let x = 0; x < bw; x++, k++) {
      const i = (y0 + y) * w + x0 + x, c = f[i];
      px[k] = sprite ? (c === key ? 0 : at(c)) : prev && clear && c === prev[i] ? 0 : at(c);
    }
    out.push(0x21, 0xf9, 0x04, ((sprite ? 2 : 1) << 2) | (clear ? 1 : 0), delay & 255, delay >> 8, 0, 0);
    out.push(0x2c, x0 & 255, x0 >> 8, y0 & 255, y0 >> 8, bw & 255, bw >> 8, bh & 255, bh >> 8, 0);
    lzw(px, bits, out);
    prev = f;
  }
  out.push(0x3b);
  return Uint8Array.from(out);
}
