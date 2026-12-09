// api/photos.js 확인: fetch 를 가짜 Cloudinary 로 바꿔 끼우고 표 받기·막기·꺼내기·고르기·지우기를 해 본다.  node check-photos.cjs
const assert = require('node:assert');

const calls = [];
let usage = { credits: { used_percent: 12.5 } }, usageDown = false;
global.fetch = async (url, opt) => {
  const path = url.replace('https://api.cloudinary.com/v1_1/demo/', '');
  calls.push({ path, method: opt.method, auth: opt.headers.Authorization, body: opt.body ? String(opt.body) : '' });
  const out = path === 'usage' ? (usageDown ? null : usage)
    : path.startsWith('resources/image/tags/guest') ? { next_cursor: path.includes('next_cursor=c2') ? undefined : 'c2', resources: [
      { public_id: 'a', secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/a.jpg', created_at: '2027-05-29T06:00:00Z', tags: ['guest'], context: { custom: { name: '김하객' } } },
      { public_id: 'b', secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/b.jpg', created_at: '2027-05-29T07:00:00Z', tags: ['guest', 'keep'] },
      { public_id: 'c', secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/c.jpg', created_at: '2027-05-29T08:00:00Z', tags: ['drop', 'guest'] }] }
    : path === 'resources/image/tags/drop' ? { deleted: { c: 'deleted' }, partial: false }
    : path === 'image/tags' ? { public_ids: [] } : null;
  return { ok: !!out, status: out ? 200 : 500, json: async () => out || { error: { message: 'down' } } };
};

const fresh = () => { delete require.cache[require.resolve('./api/photos.js')]; return require('./api/photos.js'); }; // 쓴 양의 기억도 새로
const call = async (handler, method, body, headers = {}, query = {}) => {
  const out = { headers: {} };
  const res = { status(n) { out.status = n; return res; }, json(j) { out.body = j; return res; }, setHeader(k, v) { out.headers[k] = v; } };
  await handler({ method, body, headers, query }, res);
  return out;
};

(async () => {
  let h = fresh();
  // Cloudinary 문서의 서명 예제 두 개
  assert.equal(h.sign({ timestamp: 1315060510 }, 'abcd'), 'a21ad0f63beb4de2e5575204b79ab90bffb02c10');
  assert.equal(h.sign({ timestamp: 1315060510, public_id: 'sample_image', eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop' }, 'abcd'), 'bfd09f95f331f558cbd1320e67aa8d488770583e');

  const log = console.error; console.error = () => {}; // 설정을 읽지 못하면 모양을 적는다: 이 확인에서는 가린다
  assert.equal((await call(h, 'POST', { n: 1 })).status, 503); // 저장소를 연결하지 않은 배포
  process.env.CLOUDINARY_URL = 'CLOUDINARY_URL=cloudinary://1234:abcd@demo\n'; // 콘솔에서 이름째 복사해 붙인 값
  assert.equal((await call(h, 'POST', { n: 1 })).body.to, 'https://api.cloudinary.com/v1_1/demo/image/upload');
  for (const pasted of ['"cloudinary://1234:abcd@demo"', 'export CLOUDINARY_URL = cloudinary://1234:abcd@demo']) { // 따옴표·export 째 붙인 값
    process.env.CLOUDINARY_URL = pasted;
    assert.equal((await call(h, 'POST', { n: 1 })).body.to, 'https://api.cloudinary.com/v1_1/demo/image/upload');
  }
  for (const wrong of ['cloudinary://1234:<your_api_secret>@demo', 'abcd']) { // 자리 표시가 남은 값, 주소가 아닌 값
    process.env.CLOUDINARY_URL = wrong;
    assert.equal((await call(h, 'POST', { n: 1 })).status, 503);
  }
  console.error = log;
  process.env.CLOUDINARY_URL = 'cloudinary://1234:abcd@demo';
  process.env.HOST_KEY = 'open-sesame';
  const host = { 'x-host-key': 'open-sesame' };

  // 하객: 표 한 장 = 사진 한 장
  const got = await call(h, 'POST', { n: 3, name: '  김|하=객\n ' });
  assert.equal(got.status, 200);
  assert.equal(got.body.to, 'https://api.cloudinary.com/v1_1/demo/image/upload');
  assert.equal(got.body.tickets.length, 3);
  assert.equal(new Set(got.body.tickets.map(t => t.public_id)).size, 3);
  for (const { api_key, signature, ...p } of got.body.tickets) {
    assert.equal(api_key, '1234');
    assert.deepEqual({ ...p, public_id: 0, timestamp: 0 }, { allowed_formats: 'jpg', overwrite: 'false', public_id: 0, tags: 'guest', timestamp: 0, context: 'name=김 하 객' });
    assert.equal(signature, h.sign(p, 'abcd'));
  }
  assert.equal((await call(h, 'POST', { n: 999 })).body.tickets.length, 30);
  assert.equal((await call(h, 'POST', { n: 'x' })).body.tickets.length, 1);
  assert.ok(!('context' in (await call(h, 'POST', { n: 1, name: ' ' })).body.tickets[0]));
  assert.equal(calls.filter(c => c.path === 'usage').length, 1, '쓴 양은 1 분에 한 번만 묻는다');

  usage = { credits: { used_percent: 80 } }; h = fresh(); // 가득 차면 받지 않는다
  assert.deepEqual(await call(h, 'POST', { n: 1 }), { headers: {}, status: 507, body: { error: 'full' } });
  usage = { storage: { used_percent: 3 }, bandwidth: { used_percent: 91 } }; h = fresh(); // credits 가 없는 응답
  assert.equal((await call(h, 'POST', { n: 1 })).status, 507);
  const quiet = console.error; console.error = () => {};
  usageDown = true; h = fresh(); // 쓴 양을 못 읽으면 받는다
  assert.equal((await call(h, 'POST', { n: 1 })).status, 200);
  usageDown = false; usage = { credits: { used_percent: 12.5 } }; h = fresh();

  // 두 사람만: 열쇠 없이는 목록도, 고르기도, 지우기도 안 된다
  for (const [method, body, headers] of [['GET'], ['GET', null, { 'x-host-key': 'open-sesam' }], ['POST', { ids: ['a'], state: 'keep' }], ['POST', { purge: true }], ['POST', {}], ['DELETE']])
    assert.equal((await call(h, method, body, headers)).status, 401, method + JSON.stringify(body));
  calls.length = 0;
  const list = await call(h, 'GET', null, host, { cursor: 'c2' });
  assert.equal(list.status, 200);
  assert.equal(list.headers['Cache-Control'], 'no-store');
  assert.equal(calls[0].path, 'resources/image/tags/guest?max_results=500&tags=true&context=true&next_cursor=c2');
  assert.equal(calls[0].auth, 'Basic ' + Buffer.from('1234:abcd').toString('base64'));
  assert.deepEqual(list.body, { next: null, used: 12.5, full: false, photos: [
    { id: 'a', url: 'https://res.cloudinary.com/demo/image/upload/v1/a.jpg', at: '2027-05-29T06:00:00Z', name: '김하객', state: 'new' },
    { id: 'b', url: 'https://res.cloudinary.com/demo/image/upload/v1/b.jpg', at: '2027-05-29T07:00:00Z', name: '', state: 'keep' },
    { id: 'c', url: 'https://res.cloudinary.com/demo/image/upload/v1/c.jpg', at: '2027-05-29T08:00:00Z', name: '', state: 'drop' }] });
  assert.equal((await call(h, 'GET', null, host)).body.next, 'c2');

  calls.length = 0;
  assert.equal((await call(h, 'POST', { ids: ['a', 'b-2'], state: 'keep' }, host)).status, 200);
  assert.deepEqual([calls[0].path, calls[0].method, decodeURIComponent(calls[0].body)], ['image/tags', 'POST', 'command=replace&tag=guest,keep&public_ids[]=a&public_ids[]=b-2']);
  assert.equal((await call(h, 'POST', { ids: ['a'], state: 'new' }, host)).status, 200);
  assert.ok(decodeURIComponent(calls[1].body).startsWith('command=replace&tag=guest&'));
  for (const bad of [{ ids: ['a'], state: 'gone' }, { ids: [], state: 'keep' }, { ids: ['a/../b'], state: 'keep' }, { ids: 'a', state: 'keep' }, { ids: [7], state: 'drop' }, { purge: 1 }, {}, 'text'])
    assert.equal((await call(h, 'POST', bad, host)).status, 400, JSON.stringify(bad));

  calls.length = 0;
  assert.deepEqual((await call(h, 'POST', { purge: true }, host)).body, { deleted: 1, more: false });
  assert.deepEqual([calls[0].path, calls[0].method], ['resources/image/tags/drop', 'DELETE']);

  delete process.env.HOST_KEY; // 열쇠를 정하지 않은 배포는 아무에게도 열리지 않는다
  assert.equal((await call(h, 'GET', null, { 'x-host-key': '' })).status, 401);
  assert.equal((await call(h, 'GET', null, { 'x-host-key': 'undefined' })).status, 401);
  console.error = quiet;
  console.log('photos ok');
})();
