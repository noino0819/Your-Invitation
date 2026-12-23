#!/usr/bin/env node
// 터미널에서 굽기:  node studio/bake.mjs
// 저장된 설정(invitation.config.js)대로 그림 전부와 글 파일을 다시 만든다: 스튜디오의 「그림 전부 다시 굽기」를 머리 없는 크롬에서 누르는 것과 같다.
import { serve } from './serve.mjs';
import { setup } from './setup.mjs';
import { open } from './chrome.mjs';

setup();
const server = await serve(0), port = /** @type {any} */ (server.address()).port;
const page = await open(`http://127.0.0.1:${port}/studio/?bake=all`, { w: 1280, h: 900 });
let last = '';
for (;;) {
  const s = await page.eval('JSON.stringify({ done: globalThis.baked, failed: globalThis.bakeFailed, at: document.querySelector(".grow")?.textContent })').then(JSON.parse, () => ({}));
  if (s.at && s.at !== last) console.log(last = s.at);
  if (s.done || s.failed || page.errors.length) { console.log(s.done || s.failed || page.errors.join('\n')); page.close(); server.close(); process.exit(s.done ? 0 : 1); }
  await new Promise(r => setTimeout(r, 500));
}
