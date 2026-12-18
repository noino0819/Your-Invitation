// 그림 엔진 준비: art/engine 이 없으면 Pixelcore (github.com/xikhar/pixelcore, MIT) 를 이 그림들이 그려진 판으로 받아
// art/engine-body.patch (이 청첩장의 인물이 쓰는 수정) 를 입힌다. 저장소에는 올리지 않는 사본이다 (.gitignore).
//   node studio/setup.mjs        (스튜디오 서버가 처음 뜰 때 알아서 부른다. git 이 있어야 한다)
import { existsSync, cpSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), ENGINE = join(ROOT, 'art/engine');
const COMMIT = 'd6ed15e496217985402e6ef0f6c37bb6d35d7b42', LOCAL = join(ROOT, '.claude/skills/pixelcore/assets/engine');   // LOCAL: the skill's own copy, when this checkout has it

export function setup() {
  if (existsSync(join(ENGINE, 'pixelcore.js'))) return false;
  const git = (/** @type {string} */ cwd, /** @type {string[]} */ ...a) => execFileSync('git', a, { cwd, stdio: ['ignore', 'ignore', 'inherit'] });
  if (existsSync(LOCAL)) cpSync(LOCAL, ENGINE, { recursive: true });
  else {
    console.log('그림 엔진(Pixelcore)을 받는 중…');
    const tmp = mkdtempSync(join(tmpdir(), 'pixelcore-'));
    try {
      git(tmp, 'init', '-q'); git(tmp, 'fetch', '-q', '--depth', '1', 'https://github.com/xikhar/pixelcore', COMMIT); git(tmp, 'checkout', '-q', 'FETCH_HEAD');
      cpSync(join(tmp, 'skills/pixelcore/assets/engine'), ENGINE, { recursive: true });
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  }
  git(ROOT, 'apply', '-p0', '--directory=art/engine', 'art/engine-body.patch');
  return true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(setup() ? 'art/engine 을 준비했어요.' : 'art/engine 이 이미 있어요.');
