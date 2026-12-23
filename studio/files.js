// 설정 하나에서 나오는 글 파일들: invitation.config.js 자체, 그리고 이름·날짜·주소를 한 번 더 적는 wedding.ics 와 index.html 의 머리.
// 브라우저(스튜디오)와 Node(studio/check.mjs) 가 같이 쓴다.

const HEADER = `// 이 청첩장의 내용 전부: 두 사람, 날짜, 장소, 글, 두 사람의 생김새, 방의 물건.
// 스튜디오(node studio/serve.mjs → http://127.0.0.1:4173/studio/)가 이 파일을 쓴다. 손으로 고쳐도 된다 (JSON 으로 적을 수 있는 값만).
// 글 안의 {b} {g} 는 두 사람의 이름, {B} {G} 는 성까지, {bRole} {gRole} 은 호칭, {ymd} {md} {dow} {time} 은 날짜, {floor} {hall} 은 장소.
// 이름 뒤의 (과/와) (이/가) 는 받침에 맞는 쪽으로 바뀐다. 줄바꿈은 \\n.
// 생김새(look)·방(room)·날짜를 손으로 바꿨다면 그림을 다시 굽는다: node studio/bake.mjs
`;
/** @param {any} cfg */
export const configFile = (cfg) => `${HEADER}export default ${JSON.stringify(cfg, null, 2)};\n`;

const p2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
/** the day's parts, read off the config's wall-clock time @param {any} cfg */
export function dayOf(cfg) {
  const [y, m, d, h, mi] = cfg.date.match(/\d+/g).map(Number), dow = new Date(y, m - 1, d).getDay();
  const utc = (/** @type {number} */ add) => new Date(Date.UTC(y, m - 1, d, h - cfg.utcOffset + add, mi)).toISOString().replace(/[-:]|\.\d+/g, '');
  return { y, m, d, plate: `${y}. ${p2(m)}. ${p2(d)} ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][dow]} ${h % 12 || 12}:${p2(mi)} ${h < 12 ? 'AM' : 'PM'}`,
    dots: `${y}. ${p2(m)}. ${p2(d)}`, clock: `${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][dow]} ${h % 12 || 12}:${p2(mi)} ${h < 12 ? 'AM' : 'PM'}`, start: utc(0), end: utc(cfg.hours) };
}
const line = (/** @type {string} */ text, /** @type {string} */ key, /** @type {string} */ value) => text.replace(new RegExp(`^${key}:.*$`, 'm'), () => `${key}:${value}`);
/** wedding.ics with this config's day, names and place; the event keeps its UID while its start stays @param {string} old @param {any} cfg */
export function icsFile(old, cfg) {
  const day = dayOf(cfg), moved = !old.includes(`DTSTART:${day.start}`);
  let s = line(line(old, 'DTSTART', day.start), 'DTEND', day.end);
  s = line(line(s, 'SUMMARY', `${cfg.people.bride.full} · ${cfg.people.groom.full} 결혼식`), 'LOCATION', cfg.venue.address.replace(/([,;\\])/g, '\\$1'));
  return moved ? line(s, 'UID', `${day.start}-wedding@invitation`) : s;
}
const esc = (/** @type {string} */ s) => s.replace(/"/g, '&quot;').replace(/</g, '&lt;');   // (an & stays as it is, as the page has always had it)
/** index.html with this config's title and share-preview lines @param {string} old @param {any} cfg */
export function indexFile(old, cfg) {
  const title = esc(`${cfg.people.bride.full} & ${cfg.people.groom.full} 결혼합니다`);
  const meta = (/** @type {string} */ s, /** @type {string} */ prop, /** @type {string} */ v) => s.replace(new RegExp(`(<meta property="${prop}" content=")[^"]*(")`), (_, a, b) => a + v + b);
  const s = meta(old.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`), 'og:title', title);
  return meta(meta(s, 'og:description', esc(`${dayOf(cfg).plate} · ${cfg.venue.hall}`)), 'og:image', esc(`${cfg.site.replace(/\/$/, '')}/og.png`));
}
