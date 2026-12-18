// 확인:  node studio/check.mjs
// 저장소의 설정으로 글 파일을 다시 만들면 저장소에 있는 것과 한 글자도 다르지 않아야 한다 (스튜디오에서 그냥 저장해도 바뀌는 것이 없다),
// 날짜를 옮기면 달력 파일이 따라가고, 방의 선택지는 모르는 값을 첫 값으로 돌린다.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { configFile, icsFile, indexFile, dayOf } from './files.js';
import { roomOf, ROOM_CHOICES, ROOM_COLORS } from '../art/room/options.js';

const read = (/** @type {string} */ f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const cfg = (await import('../invitation.config.js')).default;
assert.equal(configFile(cfg), read('invitation.config.js'));
assert.equal(icsFile(read('wedding.ics'), cfg), read('wedding.ics'));
assert.equal(indexFile(read('index.html'), cfg), read('index.html'));

const moved = { ...cfg, date: '2028-01-02T11:05', utcOffset: 9, hours: 1, venue: { ...cfg.venue, address: 'A, B' } }, ics = icsFile(read('wedding.ics'), moved);
assert.match(ics, /DTSTART:20280102T020500Z\r?\nDTEND:20280102T030500Z/);
assert.match(ics, /UID:20280102T020500Z-wedding@invitation/);
assert.match(ics, /LOCATION:A\\, B/);
assert.equal(dayOf(moved).plate, '2028. 01. 02 SUN 11:05 AM');
assert.match(indexFile(read('index.html'), { ...moved, site: 'https://a.example/' }), /og:image" content="https:\/\/a\.example\/og\.png"/);

assert.deepEqual(roomOf({ hobby: 'nope', pet: 'cat' }), { hobby: 'camera', pet: 'cat', petColor: 'white', wall: 'cream', panel: 'sage', cloth: 'blue', rug: 'coral' });
for (const k of /** @type {const} */ (['wall', 'panel', 'cloth', 'rug'])) for (const name of ROOM_CHOICES[k]) assert.equal(/** @type {any} */ (ROOM_COLORS)[k][name].length, 5);
console.log('ok');
