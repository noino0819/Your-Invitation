// 머리 없는 크롬 한 쪽을 열어 식을 돌린다 (굽기와 확인 스크립트가 쓴다). 의존성 없음: Node 22+ 의 fetch 와 WebSocket.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FOUND = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'].find(p => p && existsSync(p));

/** @param {string} url @param {{ w?: number, h?: number, dpr?: number }} [o] */
export async function open(url, o = {}) {
  if (!FOUND) throw new Error('크롬을 찾지 못했어요. CHROME=<실행 파일 경로> 로 알려 주세요.');
  const dir = mkdtempSync(join(tmpdir(), 'studio-'));
  // WebGL2 needs a GPU path: ANGLE's default on this machine, the software one where there is none
  const chrome = spawn(FOUND, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--hide-scrollbars', '--mute-audio',
    '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await new Promise((ok, no) => { let buf = ''; chrome.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)/); if (m) ok(+m[1]); }); setTimeout(() => no(new Error('크롬이 뜨지 않았어요')), 20000); });
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => { ws.onopen = r; });
  let id = 0; const pending = new Map(), errors = [];
  ws.onmessage = e => { const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' ')); };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: o.w ?? 390, height: o.h ?? 664, deviceScaleFactor: o.dpr ?? 1, mobile: false });
  await send('Page.navigate', { url });
  return {
    errors,
    /** the value of a JS expression (a promise is awaited) @param {string} expr */
    async eval(expr) {
      const m = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (m.result.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || m.result.exceptionDetails.text);
      return m.result.result.value;
    },
    /** @returns {Promise<Buffer>} a PNG of the window */
    async shot() { return Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'); },
    send,
    close() { chrome.kill(); try { rmSync(dir, { recursive: true, force: true }); } catch {} },
  };
}
