// 스튜디오: 이 저장소의 청첩장을 자기 것으로 만드는 화면. 두 사람의 생김새와 방을 고르고, 글과 사진을 넣고, 「저장하고 굽기」를 누르면
// 설정(invitation.config.js)과 그 설정대로 다시 그린 그림(assets/)이 저장소에 적힌다. 서버는 studio/serve.mjs, 그림은 bake.js 가 굽는다.
import { html, render, Component } from 'https://cdn.jsdelivr.net/npm/htm@3.1.1/preact/standalone.module.js';
import { CHOICES, DEFAULT_LOOKS, SKINS, HAIRS, CLOTHS, SHOES, RIMS, lookOf } from '/art/people/people.js';
import { ROOM_CHOICES, ROOM_COLORS, PET_COLORS, roomOf } from '/art/room/options.js';
import { bake, save, JOBS } from './bake.js';
import { configFile, icsFile, indexFile, dayOf } from './files.js';

const WHO = ['bride', 'groom'];
const NAMES = {
  body: { a: '갸름하게', b: '듬직하게' },
  hair: { long: '긴 머리', longBangs: '긴 머리 · 앞머리', bob: '단발', bobBangs: '단발 · 앞머리', bun: '올림머리', pony: '묶은 머리', short: '짧은 머리', part: '가르마', crop: '아주 짧게' },
  top: { cardigan: '카디건', vest: '점퍼', knit: '니트', shirt: '셔츠', hoodie: '후드', stripe: '줄무늬' },
  bottom: { skirt: '치마', pants: '바지' }, wed: { dress: '드레스', suit: '정장' }, blush: { true: '있음', false: '없음' },
  hobby: { camera: '카메라', game: '게임', coffee: '커피', book: '책', guitar: '기타' }, pet: { none: '없음', cat: '고양이', dog: '강아지' },
};
// 취미를 바꾸면 그 컷의 제목과 글도 따라간다 (그 뒤에 「글」에서 고칠 수 있다): [컷 제목, 인화지의 글에 들어갈 말]
const HOBBY_TEXT = { camera: ['카메라', '사진'], game: ['게임기', '게임'], coffee: ['커피', '커피'], book: ['책', '책 읽기'], guitar: ['기타', '음악'] };
// 미리보기: [id, 이름, 장면 (art/ 아래 모듈과 매개변수), 그 장면의 도트 크기]
const VIEWS = /** @type {[string, string, string | null, number, number][]} */ ([
  ['look', '생김새', 'people/lab', 420, 248], ['room', '방', 'room/main', 184, 184], ['hobby', '취미 컷', 'room/main&shot=camera', 184, 184],
  ['calendar', '달력 컷', 'room/main&shot=calendar', 184, 184], ['letter', '편지 컷', 'room/main&shot=letter', 184, 184], ['plate', '식탁 컷', 'room/main&shot=plate', 184, 184],
  ['mailbox', '우체통 컷', 'room/main&shot=mailbox', 184, 184], ['envelope', '봉투 컷', 'room/main&shot=envelope', 184, 184],
  ['garden-bride', '정원 · 신부 자리', 'opening/main&who=bride', 240, 520], ['garden-groom', '정원 · 신랑 자리', 'opening/main&who=groom', 240, 520],
  ['page', '청첩장 (저장된 것)', null, 390, 760],
]);
const SLOTS = [['shot-bride', '첫 컷 · 신부 자리 버전 (가로 3:2)'], ['shot-groom', '첫 컷 · 신랑 자리 버전 (가로 3:2)'], ['ph-1', '두 사람 컷 1 (세로 3:4)'], ['ph-2', '두 사람 컷 2 (세로 3:4)'],
  ['cam-1', '취미 컷 1 (가로 4:3)'], ['cam-2', '취미 컷 2'], ['cam-3', '취미 컷 3'], ['cam-4', '취미 컷 4']];
const ROLL = [['couple', '두 사람'], ['calendar', '달력'], ['camera', '취미'], ['letter', '편지'], ['plate', '식탁'], ['mailbox', '우체통'], ['envelope', '봉투'], ['station', '길 1'], ['mall', '길 2'], ['lift', '길 3'], ['hall', '길 4 (마지막 컷)']];
const TEXTS = [['invite', '첫 인화지의 인사말', 4], ['inviteNote', '그 아래 덧붙이는 말', 3], ['couple', '두 사람 컷', 2], ['hobby', '취미 컷', 3], ['meal', '식탁 컷', 2], ['mealNote', '식탁 컷 덧붙이는 말', 2],
  ['rsvp', '우체통 컷 (참석 답장)', 2], ['gift', '봉투 컷 (마음 전하실 곳)', 2], ['last', '마지막 컷', 3], ['footer', '밀착 인화 아래 한 줄', 2], ['letterDraft', '편지 아래 작은 메모 (비우면 안 나옴)', 1]];

const hex = (/** @type {number} */ c) => '#' + c.toString(16).padStart(6, '0'), mid = (/** @type {number[]} */ r) => r[r.length >> 1];
/** what the pictures are drawn from: the rest of the config (names, text) never changes a pixel @param {any} cfg */
const drawn = (cfg) => ({ date: cfg.date, room: cfg.room, people: { bride: { look: cfg.people.bride.look }, groom: { look: cfg.people.groom.look } } });
/** what each group of pictures depends on: a group is baked again when its key has changed since the last save @param {any} cfg */
const keysOf = (cfg) => {
  const L = (/** @type {string} */ w) => JSON.stringify(cfg.people[w].look), both = L('bride') + L('groom');
  return { bride: L('bride'), groom: L('groom'), room: both + JSON.stringify(cfg.room) + cfg.date.slice(0, 10), road: both,
    og: JSON.stringify([cfg.people.bride.role, cfg.people.bride.full, cfg.people.groom.role, cfg.people.groom.full, cfg.date]) };
};
const groupOf = (/** @type {any} */ job) => job.scene === 'opening/main' ? job.q.match(/who=(\w+)/)[1] : job.scene === 'room/main' ? 'room' : 'road';

/** og.png, the picture a shared link shows (1200 × 630): the room's print in the middle, a name on each side. Everything at whole multiples of a dot. @param {any} cfg */
async function ogImage(cfg) {
  const BG = '#2e2b25', PAPER = '#f9f4ed', INK = '#201e1d', ACCENT = '#f6a06b', DIM = '#a19786', day = dayOf(cfg);
  const rows = WHO.map((w, i) => [i ? 1046 : 154, cfg.people[w].role, cfg.people[w].full, i ? day.clock : day.dots]);
  await Promise.all(rows.flat().map(s => document.fonts.load('12px Galmuri11', String(s))));
  const cv = new OffscreenCanvas(1200, 630), c = /** @type {OffscreenCanvasRenderingContext2D} */ (cv.getContext('2d')), k = 3, side = 184 * k, x = (1200 - side) / 2, y = (630 - side) / 2;
  const box = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1, /** @type {string} */ col) => { c.fillStyle = col; c.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); };
  c.imageSmoothingEnabled = false;
  box(0, 0, 1200, 630, BG); box(x - 3, y - 3, x + side + 15, y + side + 15, INK); box(x - 9, y - 9, x + side + 9, y + side + 9, PAPER);
  c.drawImage(await createImageBitmap(await (await fetch('/assets/room/room.png', { cache: 'no-store' })).blob()), x, y, side, side);
  for (const [cx, cy, sx, sy] of [[67, 87, 1, 1], [134, 87, -1, 1], [67, 178, 1, -1], [134, 178, -1, -1]])       // the focus marks on the two (app.js ROLL 'couple')
    for (const [d, col] of /** @type {[number, string][]} */ ([[1, INK], [0, PAPER]])) { const px = x + (cx + d) * k, py = y + (cy + d) * k; box(px, py, px + sx * 6 * k, py + sy * k, col); box(px, py, px + sx * k, py + sy * 6 * k, col); }
  /** s centred on cx at 12 × size px: set at the font's own 12 px, cut to on/off, then enlarged */
  const text = (/** @type {string} */ s, /** @type {number} */ cx, /** @type {number} */ ty, /** @type {number} */ size, /** @type {string} */ col) => {
    c.font = '12px Galmuri11'; const w = Math.max(1, Math.ceil(c.measureText(s).width)), z = Math.min(size, Math.max(2, Math.floor(300 / w)));   // a long name: smaller, to stay inside its band
    const t = new OffscreenCanvas(w, 14), tc = /** @type {OffscreenCanvasRenderingContext2D} */ (t.getContext('2d'));
    tc.font = '12px Galmuri11'; tc.textBaseline = 'top'; tc.fillStyle = col; tc.fillText(s, 0, 1);
    const im = tc.getImageData(0, 0, w, 14); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] >= 128 ? 255 : 0; tc.putImageData(im, 0, 0);
    c.drawImage(t, Math.round(cx - w * z / 2), ty, w * z, 14 * z);
  };
  for (const [cx, role, name, line] of /** @type {[number, string, string, string][]} */ (rows)) { text(role, cx, 186, 3, ACCENT); text(name, cx, 240, 6, PAPER); box(cx - 15, 348, cx + 15, 351, DIM); text(line, cx, 374, 3, DIM); }
  return cv.convertToBlob({ type: 'image/png' });
}

const Picks = ({ value, list, names = {}, set }) => html`<div class="pk">${list.map(k => html`<button key=${String(k)} class=${k === value ? 'on' : ''} onClick=${() => set(k)}>${names[k] ?? String(k)}</button>`)}</div>`;
const Swatches = ({ value, list, color, set }) => html`<div class="sw">${list.map(k => html`
  <button key=${k} title=${k} aria-label=${k} class=${(k === value ? 'on ' : '') + (color(k) === null ? 'none' : '')} style=${color(k) === null ? '' : `background:${hex(color(k))}`} onClick=${() => set(k)}></button>`)}</div>`;
const Row = ({ label, children }) => html`<div class="row"><span>${label}</span><div>${children}</div></div>`;

class Studio extends Component {
  constructor(props) {
    super(props);
    const cfg = structuredClone(props.cfg);
    for (const w of WHO) cfg.people[w].look = lookOf(/** @type {any} */ (w), cfg.people[w].look);
    cfg.room = roomOf(cfg.room);
    this.state = { cfg, tel: { bride: '', groom: '', ...props.tel }, tab: 'people', who: 'bride', view: 'look', shown: JSON.stringify(drawn(cfg)), busy: null, note: '', tick: 0 };
    this.baked = keysOf(cfg);                       // the saved config is taken to match the pictures in assets/ («전부 다시 굽기» when it does not)
    this.tel0 = JSON.stringify(this.state.tel);
    addEventListener('resize', () => this.forceUpdate());
  }
  /** change the config: fn edits a copy @param {(cfg: any) => void} fn */
  edit(fn) {
    this.setState((/** @type {any} */ s) => { const cfg = structuredClone(s.cfg); fn(cfg); return { cfg }; });   // from the state as it will be: two edits in one tick both land
    clearTimeout(this.timer); this.timer = setTimeout(() => this.setState({ shown: JSON.stringify(drawn(this.state.cfg)) }), 300);   // the preview follows once the hand rests
  }
  /** a text field bound to a path of the config, e.g. ['venue', 'hall'] */
  field(label, path, o = {}) {
    const at = (/** @type {any} */ c) => path.slice(0, -1).reduce((a, k) => a[k], c), last = path[path.length - 1], value = at(this.state.cfg)[last];
    const on = (/** @type {any} */ e) => this.edit(c => { at(c)[last] = o.type === 'number' ? +e.target.value : e.target.value; });
    return html`<label class="f"><span>${label}</span>${o.area ? html`<textarea rows=${o.area} value=${value} onInput=${on}></textarea>` : html`<input type=${o.type || 'text'} value=${value} onInput=${on} />`}</label>`;
  }

  /** bake what changed (everything with all = true), then write config, pictures and the files that repeat names and dates */
  async save(all = false) {
    await new Promise(r => setTimeout(r));          // an edit made in this same tick is in the state by now
    const { tel } = this.state, cfg = structuredClone(this.state.cfg), first = /** @type {any} */ ({ ...DEFAULT_LOOKS, room: roomOf() });
    // the 3D model under the contact sheet (assets/room/model.gif) is a picture of the first couple in the first room: any other look goes without it
    cfg.model = ['bride', 'groom', 'room'].every(w => { const a = w === 'room' ? cfg.room : cfg.people[w].look; return Object.keys(first[w]).every(k => a[k] === first[w][k]); });
    const now = keysOf(cfg), was = /** @type {any} */ (all ? {} : this.baked);
    const stale = JOBS.filter(j => now[groupOf(j)] !== was[groupOf(j)]);
    this.setState({ busy: { done: 0, all: 1, name: '준비' }, note: '' });
    try {
      const text = async (/** @type {string} */ f) => { const r = await fetch('/' + f, { cache: 'no-store' }); if (!r.ok) throw new Error(f + ' 을 읽지 못했어요'); return r.text(); };
      const files = /** @type {Map<string, Blob | string>} */ (await bake(cfg, (done, n, name) => this.setState({ busy: { done, all: n, name } }), j => stale.includes(j)));
      const pictures = files.size;
      files.set('invitation.config.js', configFile(cfg)); files.set('wedding.ics', icsFile(await text('wedding.ics'), cfg)); files.set('index.html', indexFile(await text('index.html'), cfg));
      if (JSON.stringify(tel) !== this.tel0) files.set('private.js', `// 전화번호처럼 공개 저장소에 올리지 않는 값 (.gitignore). 스튜디오가 쓴다.\nexport default ${JSON.stringify({ ...this.props.priv, tel }, null, 2)};\n`);
      this.setState({ busy: { done: 1, all: 1, name: '저장' } });
      await save(files);
      if (now.og !== was.og || stale.some(j => j.png === 'assets/room/room.png')) await save(new Map([['og.png', await ogImage(cfg)]]));   // after the room it shows is on disk
      this.baked = now; this.tel0 = JSON.stringify(tel);
      this.setState({ busy: null, tick: Date.now(), note: `저장했어요: 설정과 글 파일, 그림 ${pictures}개${pictures ? '' : ' (그림에 닿는 것은 바뀌지 않았어요)'}. 「청첩장」 미리보기에서 확인해 보세요.` });
    } catch (e) { console.error(e); this.setState({ busy: null, note: '저장하지 못했어요: ' + (/** @type {any} */ (e)?.message || e) }); throw e; }
  }
  /** a photo for a slot: scaled down to 1600 px, written at once; the config lists it from the next save */
  async photo(id, file) {
    if (!file) return;
    try {
      const bmp = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), cv = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
      /** @type {OffscreenCanvasRenderingContext2D} */ (cv.getContext('2d')).drawImage(bmp, 0, 0, cv.width, cv.height);
      await save(new Map([[`assets/photos/${id}.jpg`, await cv.convertToBlob({ type: 'image/jpeg', quality: 0.9 })]]));
      this.edit(c => { if (!c.photos.includes(id)) c.photos.push(id); }); this.setState({ tick: Date.now() });
    } catch (e) { this.setState({ note: '사진을 넣지 못했어요: ' + (/** @type {any} */ (e)?.message || e) }); }
  }
  /** someone else's words out, so nothing of theirs is published by accident: names, letters, accounts, place and phone become blanks to fill in */
  blank() {
    if (!confirm('이름·편지·계좌·장소·전화번호를 빈 양식으로 바꿉니다. 생김새와 방은 그대로 둡니다. 계속할까요?')) return;
    this.edit(c => {
      for (const w of WHO) Object.assign(c.people[w], { name: w === 'bride' ? '신부이름' : '신랑이름', full: w === 'bride' ? '성신부이름' : '성신랑이름', letter: '',
        taste: { like: '', dislike: '' }, accounts: c.people[w].accounts.map((/** @type {any} */ a, /** @type {number} */ i) => ({ holder: `${c.people[w].role} ${i ? '부모님' : '본인'}`, bank: '', number: '' })) });
      c.site = 'https://example.vercel.app'; c.photos = []; delete c.samplePhotos;
      c.venue = { hall: '예식장 이름', floor: '0층', address: '예식장 주소', area: '예식장 주소 (짧게)', map: 'https://map.naver.com/' };
      for (const [k, title] of [['station', '가까운 역'], ['mall', '건물 입구'], ['lift', '엘리베이터'], ['hall', '예식장']]) c.roll[k] = { title, line: k === 'hall' ? '마지막 한 컷은 남겨 둘게요. {md}, {floor}에서 찍어 주세요.' : '오시는 길을 적어 주세요.' };
      c.parking = [['위치', '', ''], ['요금', '', ''], ['등록', '', ''], ['내비', '', '']];
    });
    this.setState({ tel: { bride: '', groom: '' } });
  }

  people() {
    const { cfg, who } = this.state, look = cfg.people[who].look, set = (/** @type {string} */ k) => (/** @type {any} */ v) => this.edit(c => { c.people[who].look[k] = v; });
    const cloth = (/** @type {string} */ k) => mid(CLOTHS[k]);
    return html`
      <div class="who">${WHO.map(w => html`<button key=${w} class=${w === who ? 'on' : ''} onClick=${() => this.setState({ who: w })}>${cfg.people[w].name} <small>(${cfg.people[w].role})</small></button>`)}</div>
      <${Row} label="체형"><${Picks} value=${look.body} list=${CHOICES.body} names=${NAMES.body} set=${set('body')} /><//>
      <${Row} label="피부"><${Swatches} value=${look.skin} list=${CHOICES.skin} color=${(/** @type {string} */ k) => SKINS[k].skin[2]} set=${set('skin')} /><//>
      <${Row} label="머리"><${Picks} value=${look.hair} list=${CHOICES.hair} names=${NAMES.hair} set=${set('hair')} /><//>
      <${Row} label="머리색"><${Swatches} value=${look.hairColor} list=${CHOICES.hairColor} color=${(/** @type {string} */ k) => HAIRS[k][2]} set=${set('hairColor')} /><//>
      <${Row} label="안경"><${Swatches} value=${look.glasses} list=${CHOICES.glasses} color=${(/** @type {string} */ k) => k === 'none' ? null : RIMS[k]} set=${set('glasses')} /><//>
      <${Row} label="볼터치"><${Picks} value=${look.blush} list=${CHOICES.blush} names=${NAMES.blush} set=${set('blush')} /><//>
      <${Row} label="윗옷"><${Picks} value=${look.top} list=${CHOICES.top} names=${NAMES.top} set=${set('top')} /><//>
      <${Row} label="윗옷 색"><${Swatches} value=${look.topColor} list=${CHOICES.topColor} color=${cloth} set=${set('topColor')} /><//>
      <${Row} label="아래옷"><${Picks} value=${look.bottom} list=${CHOICES.bottom} names=${NAMES.bottom} set=${set('bottom')} /><//>
      <${Row} label="아래옷 색"><${Swatches} value=${look.bottomColor} list=${CHOICES.bottomColor} color=${cloth} set=${set('bottomColor')} /><//>
      <${Row} label="신발"><${Swatches} value=${look.shoes} list=${CHOICES.shoes} color=${(/** @type {string} */ k) => mid(SHOES[k])} set=${set('shoes')} /><//>
      <${Row} label="예복"><${Picks} value=${look.wed} list=${CHOICES.wed} names=${NAMES.wed} set=${set('wed')} /><//>
      ${look.wed === 'suit' && html`<${Row} label="정장 색"><${Swatches} value=${look.wedColor} list=${CHOICES.wedColor} color=${cloth} set=${set('wedColor')} /><//>`}
      <p class="help">예복은 길의 마지막 정류장에서 갈아입습니다. 드레스를 입은 쪽이 부케를 듭니다.</p>
      <button class="plain" onClick=${() => this.edit(c => { for (const [k, list] of Object.entries(CHOICES)) c.people[who].look[k] = list[Math.floor(Math.random() * list.length)]; })}>아무렇게나 골라 보기</button>`;
  }
  room() {
    const { cfg } = this.state, room = cfg.room, set = (/** @type {string} */ k) => (/** @type {any} */ v) => this.edit(c => { c.room[k] = v; });
    const hobby = (/** @type {string} */ v) => this.edit(c => { c.room.hobby = v; const [title, word] = /** @type {any} */ (HOBBY_TEXT)[v]; c.roll.camera.title = title; c.text.hobby = `두 사람이 가장 오래 함께한 취미는 ${word}입니다.`; });
    const sw = (/** @type {'wall' | 'panel' | 'cloth' | 'rug'} */ k, /** @type {string} */ label) => html`<${Row} label=${label}><${Swatches} value=${room[k]} list=${ROOM_CHOICES[k]} color=${(/** @type {string} */ n) => /** @type {any} */ (ROOM_COLORS)[k][n][2]} set=${set(k)} /><//>`;
    return html`
      <h2>선반 위의 취미</h2>
      <${Row} label="물건"><${Picks} value=${room.hobby} list=${ROOM_CHOICES.hobby} names=${NAMES.hobby} set=${hobby} /><//>
      <p class="help">고른 물건이 선반에 놓이고, 「취미 컷」에서 두 사람이 그것을 합니다. 바꾸면 그 컷의 제목과 글도 따라 바뀝니다 (「글」에서 고칠 수 있어요).</p>
      <h2>함께 사는 동물</h2>
      <${Row} label="동물"><${Picks} value=${room.pet} list=${ROOM_CHOICES.pet} names=${NAMES.pet} set=${set('pet')} /><//>
      ${room.pet !== 'none' && html`<${Row} label="털 색"><${Swatches} value=${room.petColor} list=${ROOM_CHOICES.petColor} color=${(/** @type {string} */ n) => /** @type {any} */ (PET_COLORS)[n][2]} set=${set('petColor')} /><//>`}
      <h2>방의 색</h2>
      ${sw('wall', '벽')}${sw('panel', '벽 아래 널판')}${sw('cloth', '커튼 · 식탁보')}${sw('rug', '러그')}
      <p class="help">달력은 「글」의 예식 날짜를 따라 그 달이 그려지고 그날에 동그라미가 쳐집니다.</p>`;
  }
  words() {
    const { cfg, tel } = this.state, P = cfg.people;
    return html`
      <p class="help">글 안의 <code>{b}</code> <code>{g}</code> 는 두 사람의 이름, <code>{B}</code> <code>{G}</code> 는 성까지, <code>{md}</code> <code>{ymd}</code> <code>{dow}</code> <code>{time}</code> 은 날짜, <code>{floor}</code> <code>{hall}</code> 은 장소로 바뀝니다.
        이름 뒤에 <code>(과/와)</code> <code>(이/가)</code> 처럼 적으면 받침에 맞는 쪽이 들어갑니다.</p>
      <details open><summary>두 사람</summary>
        ${WHO.map(w => html`<div class="three" key=${w}>${this.field('호칭', ['people', w, 'role'])}${this.field('이름', ['people', w, 'name'])}${this.field('성과 이름', ['people', w, 'full'])}</div>`)}
        <label class="f"><span>주소에 ?v= 가 없을 때 먼저 카메라를 건네는 쪽</span><select value=${cfg.first} onChange=${(/** @type {any} */ e) => this.edit(c => { c.first = e.target.value; })}>${WHO.map(w => html`<option value=${w}>${P[w].name}</option>`)}</select></label>
        <label class="f"><input type="checkbox" checked=${cfg.sound} onChange=${(/** @type {any} */ e) => this.edit(c => { c.sound = e.target.checked; })} /> 배경음 (오르골) 켜기</label>
      </details>
      <details><summary>날짜와 장소</summary>
        ${this.field('예식 날짜와 시각 (예식장의 시각)', ['date'], { type: 'datetime-local' })}
        <div class="two">${this.field('예식 길이 (시간, 캘린더 일정용)', ['hours'], { type: 'number' })}${this.field('세계시와의 차이 (한국 9)', ['utcOffset'], { type: 'number' })}</div>
        <div class="two">${this.field('예식장 이름', ['venue', 'hall'])}${this.field('층', ['venue', 'floor'])}</div>
        ${this.field('주소 (캘린더·지도용, 전체)', ['venue', 'address'])}${this.field('주소 (인화지에 적는 짧은 것)', ['venue', 'area'])}${this.field('지도 링크', ['venue', 'map'])}
        ${this.field('이 청첩장의 배포 주소 (공유 미리보기 그림의 주소가 된다)', ['site'])}
      </details>
      <details><summary>인화지의 글</summary>${TEXTS.map(([k, label, rows]) => this.field(label, ['text', k], { area: rows }))}</details>
      <details><summary>서로에게 쓴 편지</summary>${WHO.map(w => this.field(`${P[w].name}의 편지`, ['people', w, 'letter'], { area: 8 }))}</details>
      <details><summary>입맛과 계좌</summary>
        ${WHO.map(w => html`<div key=${w}><div class="two">${this.field(`${P[w].name} · 좋아하는 것`, ['people', w, 'taste', 'like'])}${this.field('못 먹는 것', ['people', w, 'taste', 'dislike'])}</div>
          ${P[w].accounts.map((/** @type {any} */ _, /** @type {number} */ i) => html`<div class="three" key=${i}>${this.field('예금주', ['people', w, 'accounts', i, 'holder'])}${this.field('은행', ['people', w, 'accounts', i, 'bank'])}${this.field('계좌번호', ['people', w, 'accounts', i, 'number'])}</div>`)}</div>`)}
      </details>
      <details><summary>컷의 제목과 뷰파인더 한 줄</summary>${ROLL.map(([k, label]) => html`<div class="two" key=${k}>${this.field(`${label} · 제목`, ['roll', k, 'title'])}${this.field('한 줄', ['roll', k, 'line'])}</div>`)}</details>
      <details><summary>주차 안내 (길 3 인화지)</summary>${cfg.parking.map((/** @type {any} */ _, /** @type {number} */ i) => html`<div class="three" key=${i}>${this.field('항목', ['parking', i, 0])}${this.field('내용', ['parking', i, 1])}${this.field('덧붙임', ['parking', i, 2])}</div>`)}</details>
      <details><summary>전화번호</summary>
        <p class="help">우체통 인화지의 전화 버튼이 거는 번호입니다. 공개 저장소에 올라가지 않는 private.js 에 따로 적힙니다. 비우면 버튼이 나오지 않습니다.</p>
        <div class="two">${WHO.map(w => html`<label class="f" key=${w}><span>${P[w].name}</span><input value=${tel[w]} onInput=${(/** @type {any} */ e) => this.setState({ tel: { ...tel, [w]: e.target.value } })} /></label>`)}</div>
      </details>
      <details><summary>처음부터 내 것으로</summary>
        <p class="help">받아 온 저장소에는 예시로 지어낸 두 사람의 이름과 편지가 들어 있습니다. 한 번에 빈 양식으로 바꾼 뒤 채워 넣으세요.</p>
        <button class="plain" onClick=${() => this.blank()}>이름·편지·계좌·장소 비우기</button>
      </details>`;
  }
  photos() {
    const { cfg, tick } = this.state;
    return html`
      <p class="help">사진은 고르는 즉시 <code>assets/photos/</code> 에 들어가고 (긴 변 1600 px 로 줄여서), 「저장하고 굽기」를 누르면 청첩장에 걸립니다. 사진이 없는 칸은 도트 그림이나 빈 칸으로 나옵니다.</p>
      ${cfg.samplePhotos && !cfg.photos.length && html`<p class="help">지금은 예시 사진(<code>assets/sample/</code>)이 걸려 있습니다. 내 사진을 하나라도 넣으면 모두 빠집니다. <button class="plain" onClick=${() => this.edit(c => { delete c.samplePhotos; })}>예시 사진 빼기</button></p>`}
      <div class="slots">${SLOTS.map(([id, label]) => html`
        <div class="slot" key=${id}>
          ${cfg.photos.includes(id) ? html`<img src=${`/assets/photos/${id}.jpg?${tick}`} alt=${label} />` : html`<div class="empty">없음</div>`}
          <div>${label}</div>
          <input type="file" accept="image/*" onChange=${(/** @type {any} */ e) => this.photo(id, e.target.files[0])} />
          ${cfg.photos.includes(id) && html`<button class="plain" onClick=${() => this.edit(c => { c.photos = c.photos.filter((/** @type {string} */ p) => p !== id); })}>걸지 않기</button>`}
        </div>`)}</div>`;
  }
  finish() {
    const { busy } = this.state;
    return html`
      <h2>마무리</h2>
      <ol class="steps">
        <li><b>저장하고 굽기</b> — 설정을 적고, 바뀐 생김새·방·날짜에 닿는 그림만 다시 그립니다. 전부 굽는 데 1~2분쯤 걸립니다.</li>
        <li><b>확인</b> — 미리보기의 「청첩장」에서 처음부터 끝까지 찍어 보세요. 새 창: <a href="/?v=bride" target="_blank">신부 자리 버전</a> · <a href="/?v=groom" target="_blank">신랑 자리 버전</a></li>
        <li><b>배포</b> — 터미널에서 <code>npx vercel deploy --prod</code>. 참석 답장과 하객 사진을 받으려면 README 의 「내 청첩장으로 만들기」에 적힌 저장소 연결이 필요합니다.</li>
      </ol>
      <button class="plain" disabled=${!!busy} onClick=${() => this.save(true).catch(() => {})}>그림 전부 다시 굽기</button>
      <p class="help">설정 파일을 손으로 고쳤거나 그림이 설정과 어긋나 보일 때 씁니다. 터미널에서는 <code>node studio/bake.mjs</code>.</p>`;
  }

  render() {
    const { cfg, tab, view, shown, busy, note, tick } = this.state, TABS = [['people', '두 사람'], ['room', '방'], ['words', '글'], ['photos', '사진'], ['finish', '마무리']];
    const [, , scene, w, h] = /** @type {any} */ (VIEWS.find(v => v[0] === view)), box = document.querySelector('.canvas');
    const k = Math.max(1, Math.floor(Math.min(((box?.clientWidth ?? innerWidth - 480) - 16) / w, ((box?.clientHeight ?? innerHeight - 150) - 16) / h)));
    const src = scene ? `scene.html?scene=${scene}#${encodeURIComponent(shown)}` : `/?v=${cfg.first}&t=${tick}`;
    const dirty = JSON.stringify(keysOf(cfg)) !== JSON.stringify(this.baked);
    return html`<div class="studio">
      <header class="bar">
        <h1>청첩장 스튜디오</h1>
        <nav>${TABS.map(([id, label]) => html`<button key=${id} class=${id === tab ? 'on' : ''} onClick=${() => this.setState({ tab: id, view: id === 'people' ? 'look' : id === 'room' ? 'room' : id === 'words' || id === 'finish' ? 'page' : view })}>${label}</button>`)}</nav>
        <span class="grow">${busy ? busy.name : dirty ? '그림에 닿는 것이 바뀌었어요: 저장하면 다시 굽습니다' : ''}</span>
        ${busy && html`<progress max=${busy.all} value=${busy.done}></progress>`}
        <button class="go" disabled=${!!busy} onClick=${() => this.save().catch(() => {})}>저장하고 굽기</button>
      </header>
      <section class="side">${/** @type {any} */ (this)[tab]()}</section>
      <section class="stage">
        <div class="views">${VIEWS.map(([id, label]) => html`<button key=${id} class=${id === view ? 'on' : ''} onClick=${() => this.setState({ view: id })}>${label}</button>`)}</div>
        <div class="canvas"><iframe key=${src} src=${src} title="미리보기" style=${scene ? `width:${w * k}px;height:${h * k}px` : 'width:390px;height:min(760px,100%)'}></iframe></div>
        <div class="note">${note ? html`<b>${note}</b>` : scene ? '미리보기는 지금 고른 대로 바로 그립니다. 청첩장에는 「저장하고 굽기」를 눌러야 들어갑니다.' : '저장된 청첩장입니다. 글을 고쳤다면 저장한 뒤에 보입니다.'}</div>
      </section>
    </div>`;
  }
}

const saved = (await import('/invitation.config.js?' + Date.now())).default, priv = await import('/private.js?' + Date.now()).then(m => m.default, () => ({}));
// a photo the config lists but this folder does not have (assets/photos/ is not in the repository: a fresh clone has none) is taken off the list,
// so its place shows the dot picture or an empty tile instead of a broken image
const has = await Promise.all(saved.photos.map((/** @type {string} */ id) => fetch(`/assets/photos/${id}.jpg`, { method: 'HEAD' }).then(r => r.ok, () => false)));
const cfg = { ...saved, photos: saved.photos.filter((/** @type {string} */ _, /** @type {number} */ i) => has[i]) };
const root = /** @type {HTMLElement} */ (document.getElementById('app'));
root.textContent = '';
/** @type {any} */ let studio;
render(html`<${Studio} cfg=${cfg} priv=${priv} tel=${priv.tel} ref=${(/** @type {any} */ s) => { studio = s; }} />`, root);
// ?bake=all (studio/bake.mjs): bake everything from the saved config, then say so
if (new URLSearchParams(location.search).get('bake') === 'all') studio.save(true).then(() => { /** @type {any} */ (globalThis).baked = studio.state.note; }, (/** @type {any} */ e) => { /** @type {any} */ (globalThis).bakeFailed = String(e?.message || e); });
