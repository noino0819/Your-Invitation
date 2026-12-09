// api/rsvp.js 확인: 가짜 Upstash(REST) 서버를 띄우고 넣기·거절·꺼내기를 해 본다.  node check-rsvp.cjs
const assert = require('node:assert'), http = require('node:http');

const list = [];
const fake = http.createServer((req, res) => {
  let body = '';
  req.on('data', c => body += c).on('end', () => {
    if (req.headers.authorization !== 'Bearer t0ken') return res.writeHead(401).end('{"error":"WRONGPASS"}');
    const [cmd, , ...a] = JSON.parse(body);
    const result = cmd === 'RPUSH' ? list.push(a[0]) : cmd === 'LLEN' ? list.length : cmd === 'LRANGE' ? list.slice() : null;
    res.end(JSON.stringify({ result }));
  });
});

const call = async (method, body, headers = {}) => {
  const out = { headers: {} };
  const res = { status(n) { out.status = n; return res; }, json(j) { out.body = j; return res; }, setHeader(k, v) { out.headers[k] = v; } };
  await require('./api/rsvp.js')({ method, body, headers }, res);
  return out;
};

fake.listen(0, async () => {
  process.env.KV_REST_API_URL = `http://localhost:${fake.address().port}`;
  process.env.KV_REST_API_TOKEN = 't0ken';
  process.env.HOST_KEY = 'open-sesame';
  const ok = { attend: 'yes', side: 'groom', name: '  김하객  ', guests: 2 };
  try {
    assert.equal((await call('POST', ok)).status, 200);
    assert.equal((await call('POST', { ...ok, attend: 'no', side: 'bride', name: '이하객' })).status, 200);
    for (const bad of [{ ...ok, name: ' ' }, { ...ok, attend: 'maybe' }, { ...ok, side: 'x' }, { ...ok, guests: 0 }, { ...ok, guests: 11 }, { ...ok, guests: 1.5 }, 'text', undefined])
      assert.equal((await call('POST', bad)).status, 400, JSON.stringify(bad));
    assert.equal((await call('POST', { ...ok, name: 'x'.repeat(99) })).status, 200);
    assert.equal(list.length, 3);

    assert.equal((await call('GET')).status, 401);
    assert.equal((await call('GET', null, { 'x-host-key': 'open-sesam' })).status, 401);
    const got = await call('GET', null, { 'x-host-key': 'open-sesame' });
    assert.equal(got.status, 200);
    assert.equal(got.headers['Cache-Control'], 'no-store');
    assert.deepEqual(got.body.map(({ at, ...r }) => r), [
      { side: 'groom', attend: 'yes', name: '김하객', guests: 2 },
      { side: 'bride', attend: 'no', name: '이하객', guests: 0 },
      { side: 'groom', attend: 'yes', name: 'x'.repeat(30), guests: 2 },
    ]);
    assert.ok(got.body.every(r => Number.isFinite(r.at)));

    delete process.env.HOST_KEY; // 열쇠를 정하지 않은 배포는 아무에게도 열리지 않는다
    assert.equal((await call('GET', null, { 'x-host-key': '' })).status, 401);
    assert.equal((await call('GET', null, { 'x-host-key': 'undefined' })).status, 401);
    assert.equal((await call('PUT')).status, 405);

    process.env.KV_REST_API_TOKEN = 'wrong'; // 저장소가 거절하면 넣은 사람에게 실패로 알린다
    const quiet = console.error; console.error = () => {};
    assert.equal((await call('POST', ok)).status, 500);
    console.error = quiet;
    console.log('rsvp ok');
  } finally { fake.close(); }
});
