// 우체통: 참석 여부를 받아 두고, 두 사람에게만 꺼내 준다.
//   POST { attend: 'yes'|'no', side: 'bride'|'groom', name, guests }  하객이 넣는다
//   GET  + 머리말 x-host-key = 환경 변수 HOST_KEY                       두 사람이 꺼내 본다 (app.js 의 ?host 페이지)
// 저장: Upstash Redis 의 목록 하나를 REST 로 쓴다. Vercel 프로젝트에 "Upstash for Redis" 를 연결하면
// KV_REST_API_URL · KV_REST_API_TOKEN 이 들어온다. 확인: node check-rsvp.cjs
const { createHash, timingSafeEqual } = require('node:crypto');

const LIST = 'rsvp', MAX = 3000; // ponytail: 속도 제한 없이 MAX 통에서 받기를 멈춘다. 장난 글이 쌓이면 IP 별 제한을 넣는다
const kv = async (...cmd) => {
  const r = await fetch(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, {
    method: 'POST', body: JSON.stringify(cmd),
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN}` },
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `kv ${r.status}`);
  return j.result;
};
const digest = s => createHash('sha256').update(String(s)).digest();

module.exports = async (req, res) => {
  try {
    if (req.method === 'POST') {
      let b; try { b = req.body; } catch (e) {} // 깨진 JSON 은 읽는 순간 던진다
      b = b && typeof b === 'object' ? b : {};
      const name = String(b.name ?? '').trim().slice(0, 30), guests = Number(b.guests);
      if (!name || !['yes', 'no'].includes(b.attend) || !['bride', 'groom'].includes(b.side) || !Number.isInteger(guests) || guests < 1 || guests > 10)
        return res.status(400).json({ error: 'bad request' });
      if (await kv('LLEN', LIST) >= MAX) return res.status(507).json({ error: 'full' });
      await kv('RPUSH', LIST, JSON.stringify({ at: Date.now(), side: b.side, attend: b.attend, name, guests: b.attend === 'yes' ? guests : 0 }));
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'GET') {
      const key = process.env.HOST_KEY;
      if (!key || !timingSafeEqual(digest(req.headers['x-host-key'] ?? ''), digest(key))) return res.status(401).json({ error: 'unauthorized' });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json((await kv('LRANGE', LIST, 0, -1)).map(s => JSON.parse(s)));
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
};
