#!/usr/bin/env node
// 스튜디오 서버:  node studio/serve.mjs [포트]  →  http://127.0.0.1:4173/studio/
// 저장소를 그대로 보여 주고, 스튜디오가 구운 그림과 설정을 저장소에 적는다 (PUT /__save/<경로>, 아래 WRITABLE 에 든 파일만).
// 이 컴퓨터에서만 열린다 (127.0.0.1). 배포에는 올라가지 않는다 (.vercelignore).
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setup } from './setup.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.ics': 'text/calendar; charset=utf-8', '.svg': 'image/svg+xml' };
// what the studio may write: the baked pictures, the couple's photos, the config, the files that repeat names and dates, the phone numbers
export const WRITABLE = /^(assets\/(opening|room|road)\/[\w-]+\.(png|gif)|assets\/photos\/[\w-]+\.jpg|invitation\.config\.js|wedding\.ics|index\.html|og\.png|private\.js)$/;
const MAX = 32 << 20;

/** @param {number} port @returns {Promise<import('node:http').Server>} */
export function serve(port = 4173) {
  const server = createServer(async (req, res) => {
    const end = (code, body = '', type = 'text/plain; charset=utf-8') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (req.method === 'PUT' && path.startsWith('/__save/')) {
        // only this page may write: a request from another site carries that site's Origin
        const origin = req.headers.origin;
        if (!origin || new URL(origin).host !== req.headers.host) return end(403, 'origin');
        const rel = path.slice(8);
        if (!WRITABLE.test(rel)) return end(403, 'not writable: ' + rel);
        const chunks = []; let n = 0;
        for await (const c of req) { n += c.length; if (n > MAX) return end(413, 'too large'); chunks.push(c); }
        const file = resolve(ROOT, rel);
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, Buffer.concat(chunks));
        return end(200, String(n));
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return end(405);
      const file = resolve(ROOT, '.' + (path.endsWith('/') ? path + 'index.html' : path));
      if (!(file + sep).startsWith(ROOT + sep) || path.split('/').some(s => s.startsWith('.'))) return end(404);   // nothing outside the repo, no dotfiles (.env.local)
      const body = await readFile(file).catch(() => null);
      if (!body) return end(404, 'not found');
      end(200, req.method === 'HEAD' ? '' : body, TYPES[extname(file)] || 'application/octet-stream');
    } catch (e) { end(500, String(e)); }
  });
  return new Promise((ok, no) => { server.once('error', no); server.listen(port, '127.0.0.1', () => ok(server)); });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = +process.argv[2] || 4173;
  setup();                                                  // the picture engine, the first time
  await serve(port);
  console.log(`스튜디오: http://127.0.0.1:${port}/studio/\n청첩장:   http://127.0.0.1:${port}/`);
}
