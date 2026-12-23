// 하객 사진: 하객이 보낸 사진을 Cloudinary 에 받아 두고, 두 사람만 꺼내 고른다.
//   POST { n, name }                    하객: 사진 n 장의 표를 받는다. 표 한 장으로 사진 한 장을 브라우저가 Cloudinary 에 바로 올린다 (send.js)
//   GET  ?cursor=         + x-host-key  두 사람: 받은 사진을 500 장씩, 그리고 무료 한도를 얼마나 썼는지 (album.js)
//   POST { ids, state }   + x-host-key  두 사람: 고르기 keep · 빼기 drop · 되돌리기 new
//   POST { purge: true }  + x-host-key  두 사람: 뺀 사진을 완전히 지운다 (되돌릴 수 없다)
// 저장: Cloudinary 무료 요금제 (월 25 크레딧: 저장 1 GB = 전송 1 GB = 변환 1,000 번 = 1 크레딧). 환경 변수
//   CLOUDINARY_URL = cloudinary://<api_key>:<api_secret>@<cloud_name>   Cloudinary 콘솔 API Keys 의 "API environment variable"
// 열쇠는 api/rsvp.js 와 같은 HOST_KEY. 사진의 상태는 태그다: guest (받은 사진 전부) + keep | drop.   확인: node check-photos.cjs
const { createHash, randomUUID, timingSafeEqual } = require('node:crypto');

const FULL_AT = 80; // 한도의 몇 % 를 쓰면 받기를 멈출지. 남은 몫은 두 사람이 사진을 보고 내려받는 데 쓴다
const MOST = 30; // 한 번에 주는 표
const STATE = { new: 'guest', keep: 'guest,keep', drop: 'guest,drop' };
const digest = s => createHash('sha256').update(String(s)).digest();
// Cloudinary 서명: 올릴 값들을 이름순으로 잇고 비밀 키를 붙인 SHA-1 (file · api_key 는 넣지 않는다)
const sign = (p, secret) => createHash('sha1').update(Object.keys(p).sort().map(k => `${k}=${p[k]}`).join('&') + secret).digest('hex');
// 콘솔의 복사 버튼은 "CLOUDINARY_URL=" 까지 함께 복사한다: 이름·따옴표·export 가 붙은 값에서도 cloudinary://키:비밀@이름 만 골라낸다.
// <your_api_secret> 같은 자리 표시가 남았거나 모양이 다르면 null
const cfg = () => { const m = /cloudinary:\/\/([^:@\s"'<>]+):([^:@\s"'<>]+)@([\w-]+)/.exec(process.env.CLOUDINARY_URL || ''); return m && { key: m[1], secret: m[2], api: `https://api.cloudinary.com/v1_1/${m[3]}` }; };
const cdn = async (method, path, form) => {
  const { key, secret, api } = cfg();
  const r = await fetch(`${api}/${path}`, { method, body: form && new URLSearchParams(form), headers: { Authorization: 'Basic ' + Buffer.from(`${key}:${secret}`).toString('base64') } });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || `cloudinary ${r.status}`);
  return j;
};
// ponytail: 쓴 양은 인스턴스마다 1 분 기억한다 (이 조회는 무료 요금제에서 시간당 500 번까지). Cloudinary 도 이 숫자를 주기적으로만
// 고치므로 그 사이 들어온 만큼은 넘칠 수 있다. 카드를 등록하지 않는 요금제라 과금은 없다. 더 정확히 막으려면 받은 장수를 따로 센다
let seen = { at: 0, pct: 0 };
const used = async () => {
  if (Date.now() - seen.at > 60e3) {
    const u = await cdn('GET', 'usage');
    seen = { at: Date.now(), pct: u.credits?.used_percent ?? Math.max(0, ...['storage', 'bandwidth', 'transformations'].map(k => u[k]?.used_percent ?? 0)) };
  }
  return seen.pct;
};

module.exports = async (req, res) => {
  try {
    if (!cfg()) {
      const v = process.env.CLOUDINARY_URL || ''; // 값은 남기지 않고 모양만 적는다
      console.error('CLOUDINARY_URL 을 읽지 못했다:', JSON.stringify({ length: v.length, scheme: v.includes('cloudinary://'), placeholder: /[<>]/.test(v), at: v.includes('@') }));
      return res.status(503).json({ error: 'setup' });
    }
    let b; try { b = req.body; } catch (e) {} // 깨진 JSON 은 읽는 순간 던진다
    b = b && typeof b === 'object' ? b : {};

    if (req.method === 'POST' && b.n !== undefined) {
      // 쓴 양을 읽지 못하면 받는다: 그날 하객을 돌려보내는 쪽이 더 큰 손해다
      if (await used().catch(e => (console.error(e), 0)) >= FULL_AT) return res.status(507).json({ error: 'full' });
      const { key, secret, api } = cfg(), timestamp = Math.floor(Date.now() / 1000);
      const name = String(b.name ?? '').replace(/[|=\\\s]+/g, ' ').trim().slice(0, 30); // | 와 = 는 Cloudinary context 의 구분자
      // ponytail: 사진 주소는 추측할 수 없는 이름(UUID)으로만 가린다. 주소를 아는 사람은 볼 수 있다: 더 잠그려면 type=authenticated 와 서명 주소
      const tickets = Array.from({ length: Math.min(MOST, Math.max(1, Number(b.n) | 0)) }, () => {
        const p = { allowed_formats: 'jpg', overwrite: 'false', public_id: randomUUID(), tags: STATE.new, timestamp, ...(name && { context: 'name=' + name }) };
        return { ...p, api_key: key, signature: sign(p, secret) };
      });
      return res.status(200).json({ to: api + '/image/upload', tickets });
    }

    const key = process.env.HOST_KEY;
    if (!key || !timingSafeEqual(digest(req.headers['x-host-key'] ?? ''), digest(key))) return res.status(401).json({ error: 'unauthorized' });
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'GET') {
      const cur = req.query?.cursor;
      const j = await cdn('GET', 'resources/image/tags/guest?max_results=500&tags=true&context=true' + (cur ? '&next_cursor=' + encodeURIComponent(cur) : ''));
      const pct = await used().catch(() => null);
      return res.status(200).json({
        next: j.next_cursor || null, used: pct, full: pct >= FULL_AT,
        photos: j.resources.map(r => ({ id: r.public_id, url: r.secure_url, at: r.created_at, name: r.context?.custom?.name || '', state: r.tags?.includes('drop') ? 'drop' : r.tags?.includes('keep') ? 'keep' : 'new' })),
      });
    }
    if (req.method === 'POST' && b.purge === true) {
      const j = await cdn('DELETE', 'resources/image/tags/drop'); // 한 번에 1,000 장까지: more 면 다시 부른다
      seen.at = 0;
      return res.status(200).json({ deleted: Object.keys(j.deleted || {}).length, more: !!j.partial });
    }
    if (req.method === 'POST' && STATE[b.state] && Array.isArray(b.ids) && b.ids.length && b.ids.length <= 400 && b.ids.every(id => typeof id === 'string' && /^[\w-]{1,64}$/.test(id))) {
      await cdn('POST', 'image/tags', [['command', 'replace'], ['tag', STATE[b.state]], ...b.ids.map(id => ['public_ids[]', id])]);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: 'bad request' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
};
module.exports.sign = sign;
