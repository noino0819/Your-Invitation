#!/usr/bin/env node
// shot — open a page in headless Chrome, optionally run some JS, save a screenshot (or the value the JS returned).
//   node art/tools/shot.mjs <url> <out.png> [--w 390] [--h 664] [--dpr 2] [--wait 1500] [--eval "js"] [--json out.json] [--clip x,y,w,h]
// --eval runs after --wait and may return a promise; with --json its value is written there. A data:image/png value is saved to <out.png>
// instead of a screenshot (that is how a canvas is read back px for px).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, ...rest] = process.argv.slice(2);
if (!url || !out) { console.error('usage: shot.mjs <url> <out.png> [--w --h --dpr --wait --eval --json --clip]'); process.exit(2); }
const opt = { w: 390, h: 664, dpr: 2, wait: 1500 };
for (let i = 0; i < rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = rest[i + 1];
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dir = mkdtempSync(join(tmpdir(), 'shot-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--hide-scrollbars', '--mute-audio', '--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const done = code => { chrome.kill(); try { rmSync(dir, { recursive: true, force: true }); } catch {} process.exit(code); };
const port = await new Promise((ok, no) => { let buf = ''; chrome.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)/); if (m) ok(+m[1]); }); setTimeout(() => no(new Error('chrome did not start')), 15000); }).catch(e => { console.error(e.message); done(1); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(), errs = [];
ws.onmessage = e => { const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  if (m.method === 'Network.loadingFailed' && !m.params.canceled) errs.push('request failed: ' + m.params.errorText); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +opt.w, height: +opt.h, deviceScaleFactor: +opt.dpr, mobile: true });
await send('Page.navigate', { url }); await sleep(+opt.wait);
let value;
if (opt.eval) { const m = await send('Runtime.evaluate', { expression: opt.eval, awaitPromise: true, returnByValue: true }); if (m.result.exceptionDetails) errs.push(m.result.exceptionDetails.exception?.description || 'eval failed'); value = m.result.result?.value; }
if (opt.json) writeFileSync(opt.json, JSON.stringify(value, null, 1));
if (typeof value === 'string' && value.startsWith('data:image/png;base64,')) writeFileSync(out, Buffer.from(value.slice(22), 'base64'));
else { const clip = opt.clip && (([x, y, width, height]) => ({ x, y, width, height, scale: 1 }))(opt.clip.split(',').map(Number)); writeFileSync(out, Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...(clip && { clip }) })).result.data, 'base64')); }
console.log(`${out}  errors: ${errs.length}${errs.length ? '\n  ' + errs.join('\n  ') : ''}`);
ws.close(); done(errs.length ? 3 : 0);
