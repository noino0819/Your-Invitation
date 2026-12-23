import { html, render, Component } from 'https://cdn.jsdelivr.net/npm/htm@3.1.1/preact/standalone.module.js';
import { Send } from './send.js';

import C from './invitation.config.js';

// ───────── what the couple edits: invitation.config.js (the studio writes it) ─────────
const CONFIG = { who: C.first, soundOn: C.sound }; // ?v=bride|groom in the URL overrides `who`
const P = C.people, WHO = ['bride', 'groom'];
// Photo per slot id: assets/photos/<id>.jpg, cut to the slot's shape. An id the config's `photos` leaves out = placeholder tile.
//   shot-<who> 첫 컷의 인화지 312×200 (없으면 도트 장면이 들어간다) · ph-* '두 사람' 컷, 3:4 · cam-* '카메라' 컷, 4:3 (네컷 사진의 네 칸)
const SAMPLES = ['ph-1', 'ph-2', 'cam-1', 'cam-2', 'cam-3', 'cam-4']; // assets/sample/: the example's stand-in photos, shown only while `samplePhotos` is on and no photo of the couple's own is listed
const PHOTOS = Object.fromEntries(C.photos.length || !C.samplePhotos ? C.photos.map(id => [id, `assets/photos/${id}.jpg`]) : SAMPLES.map(id => [id, `assets/sample/${id}.jpg`])); // the config lists the ids that have a file
// 전화번호처럼 공개 저장소에 올리지 않는 값은 private.js 에 둔다 (.gitignore 에 있고 배포에는 들어간다): export default { tel: { bride: '010-…', groom: '010-…' } }
const TEL = (await import('./private.js').then(m => m.default, () => ({}))).tel || {}; // 우체통 컷의 전화 버튼이 거는 번호. 없는 쪽은 버튼이 나오지 않는다
// the day, read off the config's wall-clock time (the venue's own): what the page prints never depends on where the guest's phone thinks it is
const [YY, MM, DD, HH, MI] = C.date.match(/\d+/g).map(Number), WEDDING = new Date(YY, MM - 1, DD, HH, MI), DOW = WEDDING.getDay(), p2 = n => String(n).padStart(2, '0');
const DAY = {
  ymd: `${YY}년 ${MM}월 ${DD}일`, md: `${MM}월 ${DD}일`, dow: '일월화수목금토'[DOW] + '요일', time: `${HH < 12 ? '오전' : '오후'} ${HH % 12 || 12}시${MI ? ` ${MI}분` : ''}`,
  dots: `${YY}. ${MM}. ${DD}`, short: `${MM}.${DD}`, plate: `${YY}. ${p2(MM)}. ${p2(DD)} ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][DOW]} ${HH % 12 || 12}:${p2(MI)} ${HH < 12 ? 'AM' : 'PM'}`,
};
DAY.long = `${DAY.ymd} ${DAY.dow} ${DAY.time}`;
const ADDR = C.venue.address, MAP_URL = C.venue.map;
const NAME = { bride: P.bride.name, groom: P.groom.name }, other = who => who === 'bride' ? 'groom' : 'bride';
// 문구의 빈칸: {b} {g} 이름 · {B} {G} 성까지 · {bRole} {gRole} · 날짜({ymd} {md} {dow} {time}) · {floor} {hall}. 글자 뒤의 (과/와)(이/가)는 받침이 있으면 앞, 없으면 뒤
const VARS = { b: NAME.bride, g: NAME.groom, B: P.bride.full, G: P.groom.full, bRole: P.bride.role, gRole: P.groom.role, floor: C.venue.floor, hall: C.venue.hall, ...DAY };
const fill = s => s.replace(/\{(\w+)\}/g, (_, k) => VARS[k] ?? '').replace(/(.)\(([^/()]*)\/([^/()]*)\)/g, (_, c, a, b) => c + (c >= '가' && c <= '힣' && (c.charCodeAt(0) - 0xac00) % 28 ? a : b));
const lines = s => fill(s).split('\n').flatMap((l, i) => i ? [html`<br />`, l] : [l]); // a text of the config as it is printed: \n = a line break
const BY = { bride: fill('{g}(이/가) 찍은 {b}'), groom: fill('{b}(이/가) 찍은 {g}') }; // the version shows this person; the other one holds the camera
const LETTERS = { bride: P.bride.letter, groom: P.groom.letter };
const SIDE = { bride: P.bride.role + '측', groom: P.groom.role + '측' }; // whose guest

// The roll: 12 frames in the order the shutter takes them, across three pictures.
//   garden = assets/opening/<who>-idle.gif (6 s loop), <who>-film.gif (8 s: walk in → camera, then holds), <who>.png (first frame),
//            <who>-shot.png (the film's frame at 5.6 s), <who>-give.gif (4.2 s: the camera is handed to the guest) and <who>-back.gif
//            (3.3 s: the guest hands it back, once their photos are sent). 240×520 art px, shown full-bleed at a whole scale.
//   room   = assets/room/room.gif (6 s loop) over room.png, 184×184 art px at 2 CSS px each: the two stand in the middle. Each other
//            room frame has its own loop of the same room, room-<frame id>.gif over room-<frame id>.png (its first frame, the one
//            the print is cut from): the two doing that frame's thing (art/room/main.js ?shot=<id>).
//   road   = assets/road/road.gif (16 s loop) over road.png, 184×120 art px at 2 CSS px each; over it couple-<frame id>.png
//            (the pose the pair holds for that frame's photo) and couple-walk.gif (72×68, top on picture row 41, feet on
//            row 107), couple-shadow.png (50×7), the flowers (FLOWERS), and at the last stop couple-wed.png (wedding clothes), then couple-gaze.png (turned to each other).
// box  = the subject in art px [x, y, w, h] of its picture (room boxes are the same numbers as HOT in art/room/main.js): the tap target
// shot = in a room frame's own picture, the two and the thing together: what the focus marks and the print frames
// tx   = where a contact-sheet cell, too narrow for the shot, starts its cut (art px from the left): on whole faces, not through one
// stop = where the middle of the pair stands on the road, art px from the picture's left edge
// mark = circled on the contact sheet: the frames a guest needs
const ROLL = [
  { id: 'garden', scene: 'garden', box: [96, 240, 54, 96] },
  { id: 'couple', scene: 'room', box: [67, 87, 67, 91] },
  { id: 'calendar', scene: 'room', box: [15, 18, 29, 43], shot: [18, 21, 100, 103], mark: 1 },
  { id: 'camera', scene: 'room', box: [141, 34, 25, 21], shot: [40, 92, 102, 80] },
  { id: 'letter', scene: 'room', box: [143, 55, 20, 25], shot: [83, 55, 97, 88], tx: 81 },
  { id: 'plate', scene: 'room', box: [2, 106, 61, 58], shot: [4, 75, 58, 66] },
  { id: 'mailbox', scene: 'room', box: [97, 50, 30, 33], shot: [64, 50, 102, 88], tx: 92, mark: 1 },
  { id: 'envelope', scene: 'room', box: [141, 82, 27, 17], shot: [71, 92, 56, 66], mark: 1 },
  { id: 'station', scene: 'road', box: [0, 40, 70, 70], stop: 32 },
  { id: 'mall', scene: 'road', box: [56, 28, 70, 82], stop: 90 },
  { id: 'lift', scene: 'road', box: [108, 40, 70, 70], stop: 140 },
  { id: 'hall', scene: 'road', box: [112, 8, 72, 104], stop: 156, mark: 1 },
].map(r => ({ ...r, title: r.id === 'garden' ? BY : C.roll[r.id].title, line: r.id === 'garden' ? '' : fill(C.roll[r.id].line) }));
const LAST = 'hall'; // never exposed here: it is taken on the day
// 꽃길: flowers open where the pair has walked, larger the further they go (a 5 px blossom at the station, 13 px at the hall): a row
// behind them (ground row 102) and a row at the road's edge in front of their feet (118). [x of the stem in art px, ground row,
// kind = a row of assets/road/flowers.png (15×24 art px cells, 5 across: nothing, sprout, bud, half open, bloom; styles.css .fl
// has the same numbers), seconds into the walk at which the pair reaches it]
const REACH = 14, STOPS = ROLL.filter(r => r.stop).map(r => r.stop); // a flower opens REACH px ahead of the pair's middle
const FLOWERS = [
  [6, 102, 0], [17, 102, 1], [27, 102, 2], [40, 102, 3], [53, 102, 4], [64, 102, 6], [75, 102, 5], [86, 102, 7], [97, 102, 4], [108, 102, 9], [118, 102, 11], [128, 102, 8], [139, 102, 10], [150, 102, 9], [160, 102, 11], [170, 102, 8],
  [3, 118, 1], [10, 118, 0], [22, 118, 3], [33, 118, 2], [45, 118, 3], [58, 118, 12], [69, 118, 15], [80, 118, 13], [92, 118, 14], [103, 118, 12], [113, 118, 19], [123, 118, 17], [134, 118, 16], [144, 118, 18], [154, 118, 17], [165, 118, 16],
].map(([x, base, kind]) => { const j = STOPS.findIndex(st => x <= st + REACH), from = j ? STOPS[j - 1] : -REACH; return [x, base, kind, (x - from - REACH) / (STOPS[j] - from) * 1.1]; });
const PIC = { garden: who => [`assets/opening/${who}-shot.png`, 240, 520], room: (who, id) => [roomPic(id) + '.png', 184, 184], road: () => ['assets/road/road.png', 184, 120] };
const READY_AT = 4600; // ms into the film: the camera is up from 4.5 s
const GRAB_AT = 2600, GIVE_MS = 4300; // ms into <who>-give.gif (4.2 s, plays once): the guest's hand closes on the camera · the clip is over. The hand comes up from the bottom right, so 건너뛰기 sits bottom-left meanwhile
const HAND_AT = 1600, BACK_MS = 5000; // ms into <who>-back.gif (3.3 s, plays once; art/opening/back.py: the give clip backwards): the camera is in their hands again · the clip is over and its plate has been read
// 찰칵 (App.click): [seconds in, band Hz, Q, seconds long, gain] per knock
const CLICK = [[0, 4200, 1.5, 0.035, 1.05], [0, 1500, 3, 0.03, 1.3], [0.01, 7500, 0.8, 0.09, 0.16], [0.1, 2600, 2, 0.05, 1.3], [0.1, 700, 3, 0.07, 2.3]]; // together they peak near 0.7
// 배경음 (App.bgm): the canon's eight chords, `beat` seconds each, three times round. MIDI notes: bass = the ground, arp = the chord
// broken low-mid-high-mid, top = the first voice, low = the second (it joins the second time round), run = the eighth notes of the third
const BGM = { beat: 1.2, gain: 0.7, // the notes peak at 0.45, so the music at 0.32: with a shutter over it the sum stays under 1
  bass: [50, 45, 47, 42, 43, 50, 43, 45], arp: [[62, 66, 69], [61, 64, 69], [59, 62, 66], [57, 61, 66], [59, 62, 67], [57, 62, 66], [59, 62, 67], [57, 61, 64]],
  top: [78, 76, 74, 73, 71, 69, 71, 73], low: [74, 73, 71, 69, 67, 66, 67, 64], run: [74, 78, 81, 79, 78, 74, 78, 76, 74, 71, 74, 81, 79, 83, 81, 79] };
// its notes as [seconds in, MIDI note, gain, seconds it rings, wave]
const bgmNotes = () => Array.from({ length: 24 }, (_, i) => {
  const b = BGM.beat, t = i * b, c = i % 8, round = i >> 3;
  return [[t, BGM.bass[c], 0.12, b * 1.5, 'sine'], ...[0, 1, 2, 1].map((k, j) => [t + j * b / 4, BGM.arp[c][k], 0.06, 0.8, 'triangle']),
    ...(round < 2 ? [[t, BGM.top[c], 0.2, 1.8, 'triangle']] : [0, 1].map(j => [t + j * b / 2, BGM.run[c * 2 + j], 0.18, 1.2, 'triangle'])),
    ...(round === 1 ? [[t, BGM.low[c], 0.12, 1.8, 'triangle']] : [])];
}).flat();
const roomPic = id => 'assets/room/room' + (id === 'couple' ? '' : '-' + id); // + .gif (6 s loop) or .png (its first frame)
// 캘린더: 구글은 일정 만들기 링크, 삼성·애플은 wedding.ics 파일을 연다 (같은 날짜·장소가 그 파일에도 적혀 있다: 스튜디오가 설정에서 함께 쓴다)
const utc = h => new Date(Date.UTC(YY, MM - 1, DD, HH - C.utcOffset + h, MI)).toISOString().replace(/[-:]|\.\d+/g, '');
const GCAL = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${P.bride.full} · ${P.groom.full} 결혼식`, dates: `${utc(0)}/${utc(C.hours)}`, location: ADDR });
const URLQ = new URLSearchParams(location.search), Q = ['bride', 'groom'].includes(URLQ.get('v')) ? URLQ.get('v') : null;
const FRESH = { at: 0, stage: 'idle', ready: false, got: false, shot: {}, print: null, flash: 0, walking: false, back: false, wed: 0, sent: 0, letterFrom: null, acc: {}, copied: null };

const no = i => String(i + 1).padStart(2, '0');
const title = (f, who) => f.title[who] || f.title;
// 도트 한 칸은 기기 픽셀로 정수 칸이어야 굵기가 고르다. k CSS px 로 그린 한 칸은 k × devicePixelRatio 기기 픽셀인데, 그 배율이 정수가
// 아닌 휴대폰(안드로이드에 흔한 2.625, 2.75)에서는 5.25 가 되어 어떤 칸은 5, 어떤 칸은 6 으로 나온다. snap(k) 를 곱하면 정수가 된다:
// 들어가는 가장 큰 정수 (up: 덮는 가장 작은 정수). 배율이 정수인 화면(아이폰, 갤럭시 S)에서는 1 이라 아무것도 바뀌지 않는다
const DPR = window.devicePixelRatio || 1, snap = (k, up) => (up ? Math.ceil(k * DPR - 1e-3) : Math.max(1, Math.floor(k * DPR + 1e-3))) / (k * DPR);
const box2 = ([x, y, w, h], p = 0) => `left:${x * 2 - p}px;top:${y * 2 - p}px;width:${w * 2 + p * 2}px;height:${h * 2 + p * 2}px`;

const Slot = ({ id, placeholder }) => PHOTOS[id]
  ? html`<img src=${PHOTOS[id]} alt=${placeholder} style="display:block;width:100%;height:100%;object-fit:cover" />`
  : html`<div class="empty">${placeholder}</div>`;

// A frame as a photo: its picture cropped to a W×H CSS px window on the subject, at the largest whole scale ≤ kmax that holds it.
// A subject taller than the window keeps its top (the heads).
const Shot = ({ f, who, W, H, kmax }) => {
  const [src, pw, ph] = PIC[f.scene](who, f.id), [x, y, w, h] = f.shot || f.box;
  const k0 = Math.max(Math.ceil(Math.max(W / pw, H / ph)), Math.min(kmax, Math.floor(W / w), Math.floor(H / h))), k = k0 * snap(k0);
  const ox = Math.round(Math.max(0, Math.min(pw - W / k, w * k > W && f.tx != null ? f.tx : x + w / 2 - W / k / 2)));
  const oy = Math.round(Math.max(0, Math.min(ph - H / k, h * k > H ? y : y + h / 2 - H / k / 2)));
  const put = (px, py, w2, h2) => `position:absolute;max-width:none;left:${(px - ox) * k}px;top:${(py - oy) * k}px;width:${w2 * k}px;height:${h2 * k}px`;
  return html`<div style="position:relative;overflow:hidden;width:${W}px;height:${H}px">
    <img class="px" src=${src} alt="" style=${put(0, 0, pw, ph)} />
    ${f.stop && [102, 0, 118].map(row => row ? FLOWERS.map(([fx, base, kind]) => base === row && fx <= f.stop + REACH && html`<i class="px" style=${put(fx - 7, base - 23, 15, 24) + `;background:url(assets/road/flowers.png) ${-60 * k}px ${-kind * 24 * k}px/${75 * k}px ${480 * k}px`}></i>`)
      : html`<img class="px" src="assets/road/couple-shadow.png" alt="" style=${put(f.stop - 22, 102, 50, 7)} /><img class="px" src="assets/road/couple-${f.id}.png" alt="" style=${put(f.stop - 36, 41, 72, 68)} />`)}
  </div>`;
};

const whenWhere = () => html`
  <dl class="kv">
    <dt>날짜</dt><dd>${DAY.long}</dd>
    <dt>장소</dt><dd>${C.venue.hall}<small>${C.venue.area}</small></dd>
  </dl>`;

class App extends Component {
  // rsvpSide: whose guest. A link sent out as ?v=bride|groom answers it already; the plain link asks
  // ?send (예식장에 붙여 둘 주소): 밀착 인화 위에 마지막 컷의 인화지, 곧 사진 보내기가 바로 열린다
  state = { ...FRESH, who: Q || CONFIG.who, rsvp: null, rsvpSide: Q, rsvpName: '', rsvpGuests: 1, rsvpBusy: false, rsvpErr: false, rsvpDone: false,
    ...(URLQ.has('send') && { stage: 'roll', at: ROLL.length, print: LAST }) };
  componentDidMount() {
    // the garden's two clips as blobs: a fresh object URL per play restarts a GIF from its first frame
    this.clips = {};
    for (const w of ['bride', 'groom']) for (const c of ['film', 'give']) this.load(w, c);
    if (this.state.print === LAST) this.load(this.state.who, 'back'); // ?send opens on the last print
    for (const r of ROLL) if (r.scene === 'room') for (const ext of ['.png', '.gif']) new Image().src = roomPic(r.id) + ext; // so a change of focus cuts to a picture that is already here
    new Image().src = 'assets/road/couple-gaze.png'; // and so does the turn at the last stop
    addEventListener('keydown', e => e.key === 'Escape' && this.state.print && this.close());
    document.addEventListener('visibilitychange', () => this.ac && (document.hidden || this.state.mute ? this.ac.suspend() : this.ac.resume())); // no music from a tab put away
  }

  load(w, c) { if (!this.clips[w + c]) fetch(`assets/opening/${w}-${c}.gif`).then(r => r.ok && r.blob()).then(b => { if (b) this.clips[w + c] = b; }).catch(() => {}); }

  ensureAudio() { try { this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)(); if (!this.state.mute) this.ac.resume(); } catch (e) {} }
  // 소리 끄기·켜기: the whole context stops, so the music holds its place
  sound() { const mute = !this.state.mute; this.setState({ mute }); if (this.ac) mute ? this.ac.suspend() : this.ac.resume(); }
  // 찰칵: two knocks of a shutter, the bright one (찰), a breath of hiss, and 0.1 s later the lower, harder one (칵). A knock is a burst
  // of noise through a band-pass, the pitch of what got hit: it sounds struck, where bare noise only hisses
  click() {
    if (!this.ac || !CONFIG.soundOn || this.state.mute) return;
    const ac = this.ac, t = ac.currentTime, knock = (t0, hz, q, dur, gain) => {
      const n = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
      const src = ac.createBufferSource(); src.buffer = n;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
      const g = ac.createGain(); g.gain.value = gain;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t0);
    };
    CLICK.forEach(([at, ...k]) => knock(t + at, ...k));
  }

  // 배경음: 파헬벨의 캐논 세 바퀴를 오르골 소리로. Drawn once into a buffer (BGM) that loops; it starts with the first touch
  bgm() {
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (this.music || !this.ac || !CONFIG.soundOn || !Off) return;
    this.music = true;
    const ac = this.ac, sr = ac.sampleRate, len = BGM.beat * BGM.top.length * 3, off = new Off(1, Math.round(sr * (len + 2)), sr); // + 2 s: the last notes ring out
    for (const [t, midi, gain, dur, type] of bgmNotes()) {
      const o = off.createOscillator(), g = off.createGain();
      o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(off.destination); o.start(t); o.stop(t + dur);
    }
    off.startRendering().then(buf => {
      const d = buf.getChannelData(0), n = Math.round(sr * len);
      for (let i = n; i < d.length; i++) d[i - n] += d[i]; // what still rings when the loop ends rings on over its start
      const src = ac.createBufferSource(), g = ac.createGain();
      src.buffer = buf; src.loop = true; src.loopEnd = len;
      g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(BGM.gain, ac.currentTime + 1.5); // and it comes in softly
      src.connect(g); g.connect(ac.destination); src.start();
    }).catch(() => {});
  }

  // 뾰로롱: five quick rising notes
  chime() {
    if (!this.ac || !CONFIG.soundOn || this.state.mute) return;
    [1047, 1319, 1568, 2093, 2637].forEach((hz, i) => {
      const t = this.ac.currentTime + i * 0.07, o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + 0.36);
    });
  }

  play(clip) {
    if (this.clipSrc) URL.revokeObjectURL(this.clipSrc);
    const b = this.clips[this.state.who + clip];
    this.clipSrc = b ? URL.createObjectURL(b) : `assets/opening/${this.state.who}-${clip}.gif?${Date.now()}`;
  }
  // idle garden → the film: the one in this version walks in and lifts a camera; the shutter shows once the camera is up
  start() {
    this.ensureAudio(); this.bgm(); this.play('film');
    this.setState({ stage: 'film', ready: false });
    this.readyT = setTimeout(() => this.setState({ ready: true }), 9000); // the film never reported its load
  }
  // 카메라 받기: they hold the camera out, the guest's hand takes it, and the roll goes on in the room
  give() {
    this.play('give');
    this.setState({ stage: 'give', print: null, got: false });
    this.giveT = setTimeout(() => this.took(), 9000); // the clip never reported its load
  }
  took() {
    clearTimeout(this.giveT); clearTimeout(this.grabT);
    this.setState({ stage: 'roll' }); this.go(ROLL.findIndex(r => !this.state.shot[r.id]));
  }
  // 카메라 돌려주기: the photos are sent (send.js told us how many), so the guest's hand gives the camera back to the one it came
  // from, and the roll ends on the contact sheet
  giveBack(n) {
    this.play('back');
    this.setState({ at: 0, stage: 'return', print: null, got: false, sent: n });
    this.giveT = setTimeout(() => this.gaveBack(), 9000); // the clip never reported its load
  }
  gaveBack() {
    clearTimeout(this.giveT); clearTimeout(this.grabT);
    this.setState({ stage: 'roll' }); this.go(ROLL.length);
  }
  clipLoaded() {
    const st = this.state.stage;
    if (st === 'film') { clearTimeout(this.readyT); this.readyT = setTimeout(() => this.setState({ ready: true }), READY_AT); }
    if (st === 'give' || st === 'return') { // the moment the camera changes hands (the click), then the end of the clip
      const [at, ms, then] = st === 'give' ? [GRAB_AT, GIVE_MS, () => this.took()] : [HAND_AT, BACK_MS, () => this.gaveBack()];
      clearTimeout(this.giveT); clearTimeout(this.grabT);
      this.grabT = setTimeout(() => { this.click(); this.setState({ got: true }); }, at);
      this.giveT = setTimeout(then, ms);
    }
  }
  shoot() {
    const f = ROLL[this.state.at];
    if (f.id === LAST) return this.state.wed === 2 && this.open(LAST); // its print comes by itself once the two have changed (go): until then the shutter waits
    this.ensureAudio(); this.click(); this.setState({ flash: 1 });
    setTimeout(() => this.open(f.id, { flash: 0 }), 240);
  }
  // the print of a frame; opening it exposes the frame
  open(id, more) {
    clearTimeout(this.readyT);
    if (id === LAST) this.load(this.state.who, 'back'); // the last print holds the way to send photos: have the clip they end on ready
    this.setState(s => ({ ...more, stage: 'roll', print: id, letterFrom: s.who, shot: id === LAST ? s.shot : { ...s.shot, [id]: true } }));
  }
  // to frame n; ROLL.length is the contact sheet. Between two road frames the pair walks.
  go(n) {
    const a = ROLL[this.state.at], b = ROLL[n], walk = !!(a && b && a.stop && b.stop && a !== b);
    clearTimeout(this.walkT); clearTimeout(this.wedT); scrollTo(0, 0);
    this.setState({ at: n, print: null, walking: walk, back: walk && b.stop < a.stop, wed: 0 });
    if (walk) this.walkT = setTimeout(() => this.setState({ walking: false, back: false }), 1100);
    // at the last stop, as they arrive: 뾰로롱 into wedding clothes (wed 1), they turn to each other and smile (wed 2), and only then
    // the last print comes out, by itself: a print over the picture would hide the change
    const then = (ms, fn) => { this.wedT = setTimeout(fn, ms); };
    if (b && b.id === LAST) then(walk ? 1200 : 400, () => { this.chime(); this.setState({ wed: 1 }); then(1300, () => { this.setState({ wed: 2 }); then(1500, () => this.open(LAST)); }); });
  }
  // put the print away. The one just taken winds the film on to the first frame not taken yet; a reprint just closes.
  close() {
    const s = this.state, f = ROLL[s.at];
    if (!f || f.id !== s.print) return this.setState({ print: null });
    if (f.id === 'garden') return this.give();
    this.go(f.id === LAST ? ROLL.length : ROLL.findIndex(r => !s.shot[r.id]));
  }
  // the answer goes to api/rsvp.js; it counts as sent only when the server says so
  sendRsvp() {
    const s = this.state;
    this.setState({ rsvpBusy: true, rsvpErr: false });
    fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ attend: s.rsvp, side: s.rsvpSide, name: s.rsvpName, guests: s.rsvpGuests }) })
      .then(r => r.ok ? this.setState({ rsvpDone: true, rsvpBusy: false }) : Promise.reject(r.status))
      .catch(() => this.setState({ rsvpErr: true, rsvpBusy: false }));
  }
  copy(text, key) { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => {}); this.setState({ copied: key }); }

  render() {
    const s = this.state, f = ROLL[s.at];
    return html`${f ? this.camera(f) : this.sheet()}${s.print && this.print(ROLL.find(r => r.id === s.print))}`;
  }

  // ── the camera: one frame of the roll in the viewfinder ──
  camera(f) {
    const s = this.state, live = s.stage === 'roll';
    const seen = r => r !== f && r.scene === 'room' && s.shot[r.id]; // a room frame already taken: it twinkles, and a tap brings its print back
    const lit = r => seen(r) && r.id !== 'couple'; // the two stand in the middle only in their own frame: no sparkle over the empty spot
    const flowers = row => FLOWERS.map(([x, base, kind, at]) => base === row && x <= f.stop + REACH && html`<i key=${row + '-' + x} class="fl px" style="left:${x * 2 - 14}px;top:${(base - 23) * 2}px;background-position-y:${-kind * 48}px;animation-delay:${at}s"></i>`);
    // ponytail: read on render only; 2 covers every phone, a taller window gets 3. Snapped down if the picture still covers the screen, else up
    const k0 = Math.max(2, Math.ceil(innerHeight / 520)), dn = k0 * snap(k0), k = 240 * dn >= Math.min(innerWidth, 430) && 520 * dn >= innerHeight ? dn : k0 * snap(k0, true);
    const clip = s.stage === 'idle' ? `assets/opening/${s.who}-idle.gif` : live ? `assets/opening/${s.who}-shot.png` : this.clipSrc;
    const pic = roomPic(f.id);
    return html`
  <div class="cam">
    ${f.scene === 'garden' && html`<img key=${clip} src=${clip} alt="" onLoad=${() => this.clipLoaded()} class="px bleed" style="width:${240 * k}px;height:${520 * k}px;margin:${-260 * k}px 0 0 ${-120 * k}px;background:url(assets/opening/${s.who}${s.stage === 'give' ? '-shot' : ''}.png) center/100% 100%" />`}
    <div class="bar" style="visibility:${live ? 'visible' : 'hidden'}">
      <span>${NAME[s.at ? s.who : other(s.who)]}의 카메라</span>
      <span>${no(s.at)}/${ROLL.length}${CONFIG.soundOn && html`<button class="chip" aria-label="소리" aria-pressed=${!s.mute} style="opacity:${s.mute ? 0.4 : 1}" onClick=${() => this.sound()}>♪</button>`}<button class="chip" onClick=${() => this.go(ROLL.length)}>밀착 인화</button></span>
    </div>
    <div class="mid">
      ${f.scene === 'room' && html`
        <div class="finder" style="height:368px;flex-shrink:1;zoom:${snap(2)}">
          <div class="scene" style="height:368px;left:calc(50% - 184px);top:clamp(100% - 368px, 50% - ${(f.shot || f.box)[1] * 2 + (f.shot || f.box)[3]}px, 0px)">
            <img key=${f.id} class="px" src=${pic + '.gif'} alt="두 사람의 방" style="width:368px;height:368px;background:url(${pic}.png) 0 0/100% 100%" />
            ${ROLL.map((r, i) => r.scene === 'room' && html`<button key=${r.id} class=${'hot' + (lit(r) ? ' seen' : '')} aria-label=${r.title + (seen(r) ? ' 다시 보기' : '')} onClick=${() => r === f ? this.shoot() : seen(r) ? this.open(r.id) : this.go(i)} style=${box2(r.box, 4) + ';--i:' + i}></button>`)}
            <div class="focus" style=${box2(f.shot || f.box, 4)}></div>
          </div>
        </div>`}
      ${f.scene === 'road' && html`
        <div class="finder" style="height:240px;zoom:${snap(2)}">
          <div class="scene" style="height:240px;left:calc(50% - 184px + min(0px, 100% - 368px) * ${(f.stop - 32) / 124 - 0.5})">
            <img class="px" src="assets/road/road.gif" alt="역에서 예식장까지 가는 길" style="width:368px;height:240px;background:url(assets/road/road.png) 0 0/100% 100%" />
            ${flowers(102)}
            <div class=${'pair' + (s.wed ? ' wed' : '')} style="left:${(f.stop - 36) * 2}px">
              <img class="px" src="assets/road/couple-shadow.png" alt="" style="left:28px;top:122px;width:100px;height:14px" />
              <div style="position:absolute;inset:0;transform:${s.back ? 'scaleX(-1)' : 'none'}">
                <img class="px old" src="assets/road/couple-${f.id}.png" alt="" style="opacity:${s.walking ? 0 : 1}" />
                <img class="px" src="assets/road/couple-walk.gif" alt="" style="opacity:${s.walking ? 1 : 0}" />
                ${f.id === LAST && html`<img class="px new" src="assets/road/couple-${s.wed === 2 ? 'gaze' : 'wed'}.png" alt="" />`}
              </div>
              ${s.wed > 0 && [[8, 26], [126, 12], [66, -8], [136, 66], [-2, 78], [44, 50], [104, 96], [70, 124], [24, 108]].map(([x, y], i) => html`<i key=${i} class="spark" style="left:${x}px;top:${y}px;--i:${i}"></i>`)}
            </div>
            ${flowers(118)}
            <div class="focus" style=${box2(f.box)}></div>
          </div>
        </div>`}
      ${live && f.scene !== 'garden' && html`
        <div class="cap"><b>No.${no(s.at)} · ${f.title}</b>${f.line}${f.scene === 'room' && html`<small>아래 동그란 촬영 버튼을 눌러 마저 촬영을 진행해주세요 !<br />다른 물건을 눌러 직접 초점을 옮길 수도 있어요 !</small>`}</div>`}
    </div>
    ${s.stage === 'idle' && html`
      <button class="touch" onClick=${() => this.start()}>
        <span class="plate" style="top:7%"><small>WEDDING INVITATION</small><strong>${P.bride.full} <em>&</em> ${P.groom.full}</strong>${DAY.plate}</span>
        <span class="plate go" style="bottom:8%"><strong>TOUCH</strong><small>소리가 함께 재생돼요</small></span>
      </button>`}
    ${s.stage === 'film' && html`<button class="chip skip" onClick=${() => this.open('garden')}>건너뛰기</button>`}
    ${s.stage === 'give' && html`
      ${s.got && html`<span class="plate" style="top:7%"><strong>${NAME[s.who]}의 카메라를 받았어요 !</strong>남은 필름 ${ROLL.length - 1}컷</span>`}
      <button class="chip skip" style="right:auto;left:6px" onClick=${() => this.took()}>건너뛰기</button>`}
    ${s.stage === 'return' && html`
      ${s.got && html`<span class="plate" style="top:7%"><strong>카메라를 돌려줬어요 !</strong>${NAME[s.who]}에게 사진 ${s.sent}장 · 고맙습니다</span>`}
      <button class="chip skip" style="right:auto;left:6px" onClick=${() => this.gaveBack()}>건너뛰기</button>`}
    ${live && html`<div class="strip">${ROLL.map((r, i) => html`<button key=${r.id} class=${(s.shot[r.id] ? 'on' : '') + (i === s.at ? ' cur' : '')} aria-label=${`${i + 1}번 컷 ${title(r, s.who)}`} aria-current=${i === s.at} onClick=${() => i !== s.at && this.go(i)}></button>`)}</div>`}
    ${(live || (s.stage === 'film' && s.ready)) && html`
      <div class="rel">
        ${!live && html`<span class="hint">셔터를 눌러 주세요</span>`}
        <button class=${'shutter' + (f.id === LAST ? ' wait' : '')} aria-label=${f.id === LAST ? '마지막 컷 안내' : '셔터'} onClick=${() => this.shoot()}>${f.id === LAST && DAY.short}</button>
      </div>`}
    <div class="flash" style="opacity:${s.flash};transition:opacity ${s.flash ? 0 : 0.4}s"></div>
  </div>`;
  }

  // what a frame looks like once taken: the first one is the real photograph when there is one, the rest are the dot scene
  pic(f, W, H, kmax) {
    const who = this.state.who, id = 'shot-' + who;
    return f.id === 'garden' && PHOTOS[id] ? html`<${Slot} id=${id} placeholder=${title(f, who)} />` : html`<${Shot} f=${f} who=${who} W=${W} H=${H} kmax=${kmax} />`;
  }

  // ── a print: the photo just taken, and under it what that frame has to say ──
  print(f) {
    const s = this.state, cur = ROLL[s.at] === f;
    return html`
  <div class="dim" onClick=${() => this.close()}>
    <article key=${f.id} class="print" role="dialog" aria-modal="true" aria-label=${title(f, s.who)} onClick=${e => e.stopPropagation()}>
      <div class=${'photo' + (f.id === LAST ? ' blank' : '')}>
        ${f.id === LAST ? DAY.dots : this.pic(f, 312, 200, 4)}
      </div>
      <div class="no">No.${no(ROLL.indexOf(f))} · ${title(f, s.who)}</div>
      <div class="body">${this.body(f)}</div>
      <button class="btn go" onClick=${() => this.close()}>
        ${!cur ? '닫기' : f.id === 'garden' ? '카메라 받기 ▶' : f.id === LAST ? '밀착 인화 보기 ▶' : '필름 감기 ▶'}
      </button>
    </article>
  </div>`;
  }

  body(f) {
    const s = this.state, set = o => () => this.setState(o), on = b => b ? 'on' : '';
    const dday = Math.max(0, Math.ceil((WEDDING - new Date()) / 86400000));
    // 찍은 사진을 담아 카메라 돌려주기 (send.js): 예식 날부터는 마지막 컷의 맨 위로 올라온다. 다 보내지면 giveBack 이 이어진다
    const after = new Date() >= new Date(WEDDING).setHours(0, 0, 0, 0), send = C.guestPhotos !== false && html`<${Send} name=${s.rsvpName} sent=${s.sent} onSent=${n => this.giveBack(s.sent + n)} />`; // guestPhotos: false = no CLOUDINARY_URL, so no way to send
    switch (f.id) {
      case 'garden': return html`
        <h1>${P.bride.full}<br />그리고 ${P.groom.full}</h1>
        <p>${lines(C.text.invite)}</p>
        ${whenWhere()}
        <p class="note">${lines(C.text.inviteNote)}</p>`;
      case 'couple': return html`
        <p>${lines(C.text.couple)}</p>
        <div class="grid2 tall">${[1, 2].map(i => html`<div key=${i} class="tile"><${Slot} id=${'ph-' + i} placeholder=${'두 사람 사진 ' + i} /></div>`)}</div>`;
      case 'calendar': return html`
        <div class="dday">D-${dday}<small>${DAY.long}</small></div>
        <div class="month">
          ${['일', '월', '화', '수', '목', '금', '토'].map(w => html`<b key=${w}>${w}</b>`)}
          ${Array.from({ length: new Date(YY, MM - 1, 1).getDay() }, () => html`<span></span>`)}
          ${Array.from({ length: new Date(YY, MM, 0).getDate() }, (_, d) => html`<span class=${on(d === DD - 1)}>${d + 1}</span>`)}
        </div>
        <small>내 캘린더에 저장하기</small>
        <div class="btns">
          <a class="btn" href=${GCAL} target="_blank" rel="noopener">구글 캘린더</a>
          <a class="btn" href="wedding.ics">삼성·애플 캘린더</a>
        </div>`;
      case 'camera': return html`
        <p>${lines(C.text.hobby)}</p>
        <div class="grid2 wide">${[1, 2, 3, 4].map(i => html`<div key=${i} class="tile"><${Slot} id=${'cam-' + i} placeholder=${'함께 찍은 사진 ' + i} /></div>`)}</div>`;
      case 'letter': return html`
        <div class="tabs">
          <button class=${on(s.letterFrom === 'bride')} onClick=${set({ letterFrom: 'bride' })}>${fill('{b}(이/가) {g}에게')}</button>
          <button class=${on(s.letterFrom === 'groom')} onClick=${set({ letterFrom: 'groom' })}>${fill('{g}(이/가) {b}에게')}</button>
        </div>
        <p class="paper">${LETTERS[s.letterFrom]}</p>
        ${C.text.letterDraft && html`<small class="todo">${C.text.letterDraft}</small>`}`;
      case 'plate': return html`
        <p>${lines(C.text.meal)}</p>
        <div class="grid2">${WHO.map(w => html`
          <div key=${w} class="paper"><b>${P[w].role} ${P[w].full}</b><small>좋아하는 것</small>${P[w].taste.like || '(좋아하는 음식)'}<small>못 먹는 것</small>${P[w].taste.dislike || '(못 먹는 음식)'}</div>`)}
        </div>
        ${C.text.mealNote && html`<p class="note">${lines(C.text.mealNote)}</p>`}
        ${WHO.some(w => !P[w].taste.like || !P[w].taste.dislike) && html`<small class="todo">음식 취향은 아직 자리만 잡아두었어요.</small>`}`;
      case 'mailbox': return html`
        <p>${lines(C.text.rsvp)}</p>
        ${C.rsvp !== false && (s.rsvpDone ? html`<p class="note">전달됐어요. 고맙습니다.</p>` : html`
          <div class="tabs">
            ${WHO.map(w => html`<button key=${w} class=${on(s.rsvpSide === w)} onClick=${set({ rsvpSide: w })}>${SIDE[w]} 하객</button>`)}
          </div>
          <div class="tabs">
            <button class=${on(s.rsvp === 'yes')} onClick=${set({ rsvp: 'yes' })}>참석</button>
            <button class=${on(s.rsvp === 'no')} onClick=${set({ rsvp: 'no' })}>불참</button>
          </div>
          <div class="row">
            <input value=${s.rsvpName} onInput=${e => this.setState({ rsvpName: e.target.value })} placeholder="이름" aria-label="이름" maxlength="30" autocomplete="name" />
            ${s.rsvp !== 'no' && html`<div class="step">
              <button aria-label="한 명 줄이기" onClick=${set({ rsvpGuests: Math.max(1, s.rsvpGuests - 1) })}>−</button>
              <span>${s.rsvpGuests}명</span>
              <button aria-label="한 명 늘리기" onClick=${set({ rsvpGuests: Math.min(10, s.rsvpGuests + 1) })}>+</button>
            </div>`}
          </div>
          ${s.rsvpErr && html`<p class="note">전달하지 못했어요. 잠시 뒤 다시 눌러 주세요.</p>`}
          <button class="btn" disabled=${!s.rsvp || !s.rsvpSide || !s.rsvpName.trim() || s.rsvpBusy} onClick=${() => this.sendRsvp()}>${s.rsvpBusy ? '넣는 중…' : '우체통에 넣기'}</button>`)}
        <div class="btns">${WHO.map(w => TEL[w] && html`
          <a key=${w} class="btn" href=${'tel:' + TEL[w].replace(/[^\d+]/g, '')}>${P[w].role}에게 전화<small>${TEL[w]}</small></a>`)}
        </div>`;
      case 'envelope': return html`
        <p>${lines(C.text.gift)}</p>
        ${WHO.map(side => html`
          <div key=${side} class="acct">
            <button aria-expanded=${!!s.acc[side]} onClick=${set({ acc: { ...s.acc, [side]: !s.acc[side] } })}>${SIDE[side]}<small>${s.acc[side] ? '닫기' : '열기'}</small></button>
            ${s.acc[side] && P[side].accounts.map((a, i) => html`
              <div key=${a.holder} class="row"><span><small>${a.holder}</small>${a.bank || '(은행)'} ${a.number || '000-0000-0000'}</span><button class="chip" onClick=${() => this.copy(a.number || '000-0000-0000', side + i)}>${s.copied === side + i ? '복사됨' : '복사'}</button></div>`)}
          </div>`)}
        ${WHO.some(w => P[w].accounts.some(a => !a.bank || !a.number)) && html`<small class="todo">계좌 정보는 자리만 잡아두었어요.</small>`}`;
      case 'lift': return html`
        <p>${f.line}</p>
        <div class="paper">
          <b>주차 안내</b>
          <dl class="kv">
            ${C.parking.map(([k, v, more]) => html`<dt>${k}</dt><dd>${v}${more && html`<small>${more}</small>`}</dd>`)}
          </dl>
        </div>`;
      case LAST: return html`
        <p>${lines(C.text.last)}</p>
        ${after && send}
        <div class="dday">D-${dday}</div>
        ${whenWhere()}
        ${this.links()}
        ${!after && send}`;
      default: return html`<p>${f.line}</p>`;
    }
  }
  links() {
    return html`
      <div class="btns">
        <button class="btn" onClick=${() => this.open('calendar')}>캘린더 저장</button>
        <a class="btn" href=${MAP_URL} target="_blank" rel="noopener">지도 앱</a>
        <button class="btn" onClick=${() => this.copy(ADDR, 'addr')}>${this.state.copied === 'addr' ? '복사됨' : '주소 복사'}</button>
      </div>`;
  }

  // ── the contact sheet: the whole roll on one page, and the page a guest in a hurry needs ──
  sheet() {
    const s = this.state, o = other(s.who);
    const reset = who => () => { scrollTo(0, 0); this.setState({ ...FRESH, who }); };
    return html`
  <div class="sheet">
    <header>
      <small>CONTACT SHEET</small>
      <h1>밀착 인화</h1>
      <p>컷을 누르면 인화지가 나와요.</p>
    </header>
    ${[0, 4, 8].map(a => html`
      <div key=${a} class="film">${ROLL.slice(a, a + 4).map((r, i) => html`
        <button key=${r.id} class=${'cell' + (r.mark ? ' mark' : '')} aria-label=${`${a + i + 1}번 컷 ${title(r, s.who)}`} onClick=${() => this.open(r.id)}>
          ${s.shot[r.id] ? this.pic(r, 72, 54, 2) : r.id === LAST && DAY.short}
          <span>${no(a + i)}</span>
        </button>`)}
      </div>`)}
    <p class="legend">동그라미 친 컷에 날짜 · 참석 · 마음 전하실 곳 · 예식장이 있어요.</p>
    <h2>${P.bride.full} 그리고 ${P.groom.full}</h2>
    ${whenWhere()}
    ${this.links()}
    <div class="btns">
      <button class="btn" onClick=${() => this.open('mailbox')}>참석 알리기</button>
      <button class="btn" onClick=${() => this.open('envelope')}>마음 전하실 곳</button>
      <button class="btn" onClick=${() => this.open(LAST)}>${s.sent ? '사진 더 보내기' : '카메라 돌려주기'}</button>
    </div>
    <footer>
      ${/* the room once more, whole: built in 3D and drawn as pixels (art/pixel3d, export.py). A still for those who asked for less motion.
           It is a picture of the first couple in the first room: the config's `model` is off for any other look (the studio sets it) */''}
      ${C.model && html`<picture class="model"><source srcset="assets/room/model.png" media="(prefers-reduced-motion: reduce)" /><img class="px" src="assets/room/model.gif" alt="두 사람이 서 있는 방의 모형" width="176" height="177" loading="lazy" style="zoom:${2 * snap(2)}" /></picture>`}
      <p>${lines(C.text.footer)}</p>
      <button onClick=${() => this.go(ROLL.findIndex(r => !s.shot[r.id]))}>카메라로 돌아가기</button>
      <button onClick=${reset(o)}>${NAME[o]}의 카메라로 다시 보기</button>
      <button onClick=${reset(s.who)}>처음부터 다시</button>
      ${CONFIG.soundOn && this.ac && html`<button onClick=${() => this.sound()}>소리 ${s.mute ? '켜기' : '끄기'}</button>`}
    </footer>
  </div>`;
  }
}

// ── 두 사람 전용 (?host#열쇠): 우체통에 들어온 답장을 꺼내 본다. 열쇠 = api/rsvp.js 의 HOST_KEY. 주소의 # 뒤는 서버로 가지 않는다 ──
class Host extends Component {
  state = { key: decodeURIComponent(location.hash.slice(1)), list: null, err: '', side: null };
  componentDidMount() { if (this.state.key) this.load(); }
  load() {
    this.setState({ err: '' });
    fetch('/api/rsvp', { headers: { 'x-host-key': this.state.key } }).then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(list => this.setState({ list: list.reverse() }), e => this.setState({ err: e === 401 ? '열쇠가 맞지 않아요.' : '불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.' }));
  }
  render() {
    const { key, list, err, side } = this.state;
    if (!list) return html`
  <div class="sheet">
    <header><small>FOR THE TWO</small><h1>우체통 열기</h1><p>두 사람만 아는 열쇠를 넣어 주세요.</p></header>
    <form class="row" onSubmit=${e => { e.preventDefault(); this.load(); }}>
      <input type="password" value=${key} onInput=${e => this.setState({ key: e.target.value })} placeholder="열쇠" aria-label="열쇠" />
      <button class="chip">열기</button>
    </form>
    ${err && html`<p class="note">${err}</p>`}
  </div>`;
    const come = w => list.reduce((n, r) => n + (r.attend === 'yes' && (!w || r.side === w) ? r.guests : 0), 0), rows = list.filter(r => !side || r.side === side);
    return html`
  <div class="sheet">
    <header><small>FOR THE TWO</small><h1>우체통</h1><p>답장 ${list.length}통 · 오시는 분 ${come()}명 (${SIDE.bride} ${come('bride')} · ${SIDE.groom} ${come('groom')})</p></header>
    <div class="tabs">${[[null, '전체'], ['bride', SIDE.bride], ['groom', SIDE.groom]].map(([w, label]) => html`<button key=${label} class=${side === w ? 'on' : ''} onClick=${() => this.setState({ side: w })}>${label}</button>`)}</div>
    <table class="rsvps">
      ${rows.map(r => html`<tr key=${r.at + r.name}><td>${r.name}</td><td>${SIDE[r.side]}</td><td class=${r.attend}>${r.attend === 'yes' ? `참석 ${r.guests}명` : '불참'}</td><td>${new Date(r.at).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })}</td></tr>`)}
    </table>
    ${!rows.length && html`<p class="legend">아직 들어온 답장이 없어요.</p>`}
    <a class="btn" href=${'album.html#' + encodeURIComponent(key)}>하객 사진 고르기 ▶</a>
    <footer><button onClick=${() => this.load()}>새로 고침</button></footer>
  </div>`;
  }
}

render(html`<${URLQ.has('host') ? Host : App} />`, document.getElementById('app'));
