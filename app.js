import { html, render, Component } from 'https://cdn.jsdelivr.net/npm/htm@3.1.1/preact/standalone.module.js';

// ───────── what the couple edits ─────────
const CONFIG = { who: 'bride', openingSpeed: 1, soundOn: true }; // ?v=bride|groom in the URL overrides `who`
// Photo per slot id. Empty string = placeholder tile. Put files under assets/.
const PHOTOS = {
  'shot-bride': '', 'shot-groom': '',            // 폴라로이드 (신부 버전 / 신랑 버전)
  'ph-1': '', 'ph-2': '', 'ph-3': '',            // 필름 세 장
  'cam-1': '', 'cam-2': '', 'cam-3': '', 'cam-4': '', // 카메라 시트의 함께 찍은 사진
};
const Slot = ({ id, placeholder }) => PHOTOS[id]
  ? html`<img src=${PHOTOS[id]} alt="" style="width:100%;height:100%;object-fit:cover" />`
  : html`<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-family:var(--font-px);font-size:11px;color:var(--color-neutral-600)">${placeholder}</div>`;

// Quest 1 room: assets/room/room.gif (6 s loop) over room.png (its first frame), 184×150 art px shown at 2 CSS px each. Rendered from art/home (Pixelcore).
// tap boxes in art px [x, y, w, h]: the same numbers as HOT in art/home/main.js
const ROOM = { camera: [131, 32, 24, 18], calendar: [85, 19, 27, 34], plate: [20, 86, 50, 36], letter: [111, 24, 20, 24], mailbox: [145, 100, 24, 44], envelope: [136, 64, 24, 17], couple: [78, 76, 50, 64] };
// a piece of the room picture as an icon, k CSS px per art px
const roomCrop = (key, k) => { const [x, y, w, h] = ROOM[key]; return `width:${w * k}px;height:${h * k}px;flex:none;background:url(assets/room/room.png) ${-x * k}px ${-y * k}px/${184 * k}px ${150 * k}px`; };
// opening: assets/opening/<who>-idle.gif (6 s loop), <who>-film.gif (8 s: walk in → camera, then holds), <who>.png (first frame).
// 240×520 art px, shown at an exact integer scale so every dot stays square. Rendered from art/garden (Pixelcore).
const SHOT_AT = 5900; // ms into the film: the camera is up from 4.5 s, the last heart from 5.3 s

const WEDDING = new Date(2027, 4, 29, 14, 30);
const LETTERS = {
  bride: '승민에게.\n\n카메라를 든 사람은 늘 사진 밖에 있잖아요. 당신을 찍는 동안 나는 계속 사진 밖에 있었는데, 어느 날부터 같은 프레임에 들어가고 싶어졌어요.\n\n같은 것을 좋아하는 사람과 같은 방향을 오래 보고 싶습니다. 5월에 봐요.\n\n찬주',
  groom: '찬주에게.\n\n집 안 가구 자리를 몇 번씩 옮기는 사람이라, 어디에 무엇이 있어야 편한지 오래 생각하는 편이에요. 그런데 당신 자리는 처음부터 고민이 없었어요.\n\n앞으로 우리 집의 빛이 잘 드는 자리는 항상 당신 몫입니다.\n\n승민',
};
const DIALOG = {
  camera: ['카메라', '두 사람이 제일 오래 함께한 취미예요. 서로를 찍다가, 같은 프레임에 들어가고 싶어졌어요.'],
  calendar: ['달력', '5월 29일 토요일, 오후 2시 30분. 동그라미 쳐 두었어요.'],
  plate: ['식탁', '예식 후 식사가 이어져요. 두 사람의 입맛은 여기에.'],
  letter: ['편지', '서로에게 쓴 편지예요. 조용히 읽어 주세요.'],
  mailbox: ['우체통', '참석 여부를 넣어 주시면 자리를 준비할게요.'],
  envelope: ['축의금 봉투', '멀리서 마음을 전하고 싶은 분들을 위해.'],
  couple: ['두 사람', '이 방에 사는 찬주와 승민이에요. 눌러 보세요.'],
};
// Quest 2 road: assets/road/road.png (184×84 art px at 2 CSS px each), couple-stand.png and couple-walk.gif (56×56, feet at y 54) over it. Rendered from art/home/road.js.
// the third value: where the two stand, art px from the picture's left edge (STOPS in road.js)
const MAP = [
  ['출발 · 신도림역', '1·2호선 신도림역 1·5·6번 출구. 예식장까지 도보 1~2분이에요.', 28],
  ['걷기 · 디큐브시티', '출구 왼쪽 물품보관소 방향으로 직진, 오피스2 입구(B1 GS25 우측)로 들어가요.', 70],
  ['엘리베이터', '엘리베이터로 41층. 자가용은 더세인트 전용 주차 구역에 두고 올라오세요.', 114],
  ['도착 · 파노라마홀', '41층 로비에서 만나요. 2027. 5. 29 토요일 오후 2시 30분.', 146],
];
const ADDR = '서울특별시 구로구 경인로 662 디큐브시티 41층 파노라마홀';
const OBJ_DEFS = [['camera', '카메라'], ['calendar', '달력'], ['plate', '식탁'], ['letter', '편지'], ['mailbox', '우체통'], ['envelope', '축의금 봉투'], ['couple', '두 사람']];

class App extends Component {
  state = { phase: 'idle', flipping: false, who: 'bride', found: {}, typed: 0, mapStep: 0, walking: false, flash: 0, shutter: false, canvasOut: false, inviteIn: false, developed: false,
    seenRoom: false, seenPhotos: false, sheet: null, letterFrom: null, rsvp: null, rsvpName: '', rsvpGuests: 1, rsvpDone: false,
    acc: { bride: false, groom: false }, copied: null, squish: 0, addrCopied: false };
  constructor(p) { super(p); this.roomRef = el => this.roomEl = el; this.photosRef = el => this.photosEl = el; }
  componentDidMount() {
    const q = new URLSearchParams(location.search).get('v');
    const who = q === 'groom' || q === 'bride' ? q : CONFIG.who;
    this.setState({ who });
    // the film as a blob: a fresh object URL per play restarts the GIF from its first frame
    this.film = {};
    for (const w of ['bride', 'groom']) fetch(`assets/opening/${w}-film.gif`).then(r => r.ok && r.blob()).then(b => { if (b) this.film[w] = b; }).catch(() => {});
  }
  componentDidUpdate(_, prev) {
    if (this.state.sheet !== prev.sheet) {
      clearInterval(this.typer);
      if (this.state.sheet) {
        const full = DIALOG[this.state.sheet][1];
        this.typer = setInterval(() => { if (this.state.typed >= full.length) return clearInterval(this.typer); this.setState(s => ({ typed: s.typed + 1 })); }, 38);
      }
    }
    if (this.state.phase === 'invite' && prev.phase !== 'invite') {
      requestAnimationFrame(() => this.setState({ inviteIn: true, developed: true }));
      this.io && this.io.disconnect();
      this.io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        if (e.target === this.roomEl) this.setState({ seenRoom: true });
        if (e.target === this.photosEl) this.setState({ seenPhotos: true });
      }), { threshold: 0.25 });
      setTimeout(() => { this.roomEl && this.io.observe(this.roomEl); this.photosEl && this.io.observe(this.photosEl); }, 50);
    }
  }
  componentWillUnmount() { this.io && this.io.disconnect(); clearInterval(this.typer); }

  ensureAudio() { try { this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)(); this.ac.resume(); } catch (e) {} }
  shutter() {
    if (!this.ac || !CONFIG.soundOn) return;
    const ac = this.ac, burst = (t0, dur, gain, hp) => {
      const n = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const src = ac.createBufferSource(); src.buffer = n;
      const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
      const g = ac.createGain(); g.gain.value = gain;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t0);
    };
    burst(ac.currentTime, 0.05, 0.5, 2500); burst(ac.currentTime + 0.09, 0.08, 0.7, 1200);
  }

  // the film reached the camera pose: shutter, flash, then the invitation
  shoot() {
    if (this.fired || this.state.phase !== 'opening') return;
    this.fired = true; const speed = CONFIG.openingSpeed;
    this.shutter(); this.setState({ flash: 1, shutter: true });
    setTimeout(() => this.setState({ flash: 0 }), 260);
    setTimeout(() => this.setState({ canvasOut: true, shutter: false }), 900 / speed);
    setTimeout(() => this.setState({ phase: 'invite' }), 1600 / speed);
  }

  renderVals() {
    const s = this.state, isB = s.who === 'bride';
    const onTab = on => on ? { bg: 'var(--color-accent)', fg: 'var(--color-neutral-100)' } : { bg: 'transparent', fg: 'var(--color-neutral-800)' };
    const openSheet = key => () => this.setState({ sheet: key, letterFrom: s.who, squish: 0, typed: 0, wasNew: !s.found[key], found: { ...s.found, [key]: true } });
    const foundCount = Object.keys(s.found).length, allFound = foundCount === OBJ_DEFS.length;
    const firstUnfound = OBJ_DEFS.findIndex(([k]) => !s.found[k]);
    const objects = OBJ_DEFS.map(([k, label], i) => ({ key: k, label, open: openSheet(k), box: (([x, y, w, h]) => `left:${x * 2 - 4}px;top:${y * 2 - 4}px;width:${w * 2 + 8}px;height:${h * 2 + 8}px`)(ROOM[k]), badge: s.found[k] ? 'scale(1)' : 'scale(0)', hint: (s.seenRoom && i === firstUnfound) ? 1 : 0 }));
    const dlg = s.sheet ? DIALOG[s.sheet] : ['', ''];
    const mp = MAP[s.mapStep];
    const photos = [['ph-1', '첫 필름', '260px', 'flex-start', '첫 번째 사진'], ['ph-2', '둘째 필름', '240px', 'flex-end', '두 번째 사진'], ['ph-3', '셋째 필름', '280px', 'center', '세 번째 사진']].map(([id, caption, width, align, placeholder], i) => ({ id, caption, width, align, placeholder, delay: (i * 220) + 'ms', opacity: s.seenPhotos ? 1 : 0, transform: s.seenPhotos ? `translateY(0) rotate(${[-2, 2, -1][i]}deg)` : 'translateY(-80px) rotate(0deg)' }));
    const dday = Math.max(0, Math.ceil((WEDDING - new Date()) / 86400000));
    const first = new Date(2027, 4, 1).getDay(), cells = [];
    for (let i = 0; i < first; i++) cells.push({ d: '', bg: 'transparent', fg: 'transparent' });
    for (let d = 1; d <= 31; d++) cells.push({ d: String(d), bg: d === 29 ? 'var(--color-accent)' : 'transparent', fg: d === 29 ? 'var(--color-neutral-100)' : 'var(--color-text)' });
    const ics = 'data:text/calendar;charset=utf-8,' + encodeURIComponent('BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:20270529T053000Z\nDTEND:20270529T073000Z\nSUMMARY:이찬주 · 김승민 결혼식\nLOCATION:' + ADDR + '\nEND:VEVENT\nEND:VCALENDAR');
    const lf = s.letterFrom || s.who, lbt = onTab(lf === 'bride'), lgt = onTab(lf === 'groom');
    const ry = onTab(s.rsvp === 'yes'), rn = onTab(s.rsvp === 'no');
    const acctRows = side => [{ holder: side === 'bride' ? '신부 이찬주' : '신랑 김승민', bank: '(은행)', number: '000-0000-0000' }, { holder: side === 'bride' ? '신부 부모님' : '신랑 부모님', bank: '(은행)', number: '000-0000-0000' }].map((r, i) => ({ ...r, copyLabel: s.copied === side + i ? '복사됨' : '복사', copy: () => { navigator.clipboard && navigator.clipboard.writeText(r.number).catch(() => {}); this.setState({ copied: side + i }); } }));
    const accounts = ['bride', 'groom'].map(side => ({ side: side === 'bride' ? '신부측' : '신랑측', open: !!s.acc[side], chev: s.acc[side] ? '닫기' : '열기', rows: acctRows(side), toggle: () => this.setState({ acc: { ...s.acc, [side]: !s.acc[side] } }) }));
    const titles = Object.fromEntries(OBJ_DEFS);
    const coupleLines = ['…', '(꾸벅)', '와 주셔서 고마워요', '(손 흔들)'];
    const reset = { seenRoom: false, seenPhotos: false, inviteIn: false, developed: false, canvasOut: false, sheet: null };
    const k = Math.max(2, Math.ceil(innerHeight / 520)); // ponytail: read on render only; 2 covers every phone, a taller window gets 3
    return {
      isOpening: s.phase === 'opening', isInvite: s.phase === 'invite',
      isScene: s.phase === 'idle' || s.phase === 'opening', idleOpacity: s.phase === 'idle' ? 1 : 0,
      clip: s.phase === 'opening' ? this.filmSrc : `assets/opening/${s.who}-idle.gif`, poster: `assets/opening/${s.who}.png`, artW: 240 * k, artH: 520 * k,
      onClipLoad: () => { if (s.phase !== 'opening') return; clearTimeout(this.shotT); this.shotT = setTimeout(() => this.shoot(), SHOT_AT); },
      who: s.who, whoLabel: isB ? '신부 버전' : '신랑 버전', otherName: isB ? '승민' : '찬주',
      pageTransform: s.flipping ? 'rotateY(90deg)' : 'rotateY(0deg)',
      tapScene: () => {
        if (s.phase !== 'idle') return;
        this.ensureAudio(); this.fired = false; clearTimeout(this.shotT);
        if (this.filmSrc) URL.revokeObjectURL(this.filmSrc);
        const b = this.film[s.who]; this.filmSrc = b ? URL.createObjectURL(b) : `assets/opening/${s.who}-film.gif?${Date.now()}`;
        this.setState({ phase: 'opening', flash: 0, canvasOut: false });
      },
      flip: () => { this.setState({ flipping: true }); setTimeout(() => this.setState({ who: isB ? 'groom' : 'bride', phase: 'idle', flipping: false, ...reset }), 450); },
      skip: e => { e.stopPropagation(); this.setState({ phase: 'invite' }); },
      replay: () => this.setState({ phase: 'idle', ...reset }),
      roomRef: this.roomRef, photosRef: this.photosRef,
      canvasTransform: s.canvasOut ? 'scale(1.15)' : 'scale(1)', canvasOpacity: s.canvasOut ? 0 : 1,
      flashOpacity: s.flash, shutterTextOpacity: s.shutter ? 1 : 0, shutterTextTransform: s.shutter ? 'translateY(0)' : 'translateY(10px)',
      inviteOpacity: s.inviteIn ? 1 : 0, developOpacity: s.developed ? 0 : 1,
      shotCaption: isB ? '승민이 찍은 사진' : '찬주가 찍은 사진',
      roomOpacity: s.seenRoom ? 1 : 0, coupleIcon: roomCrop('couple', 1), coupleIcon2: roomCrop('couple', 2),
      objects, photos, foundCount, allFound, objTotal: OBJ_DEFS.length, progressWidth: (foundCount / OBJ_DEFS.length * 100) + '%',
      speaker: dlg[0], typedText: dlg[1].slice(0, s.typed), newBadge: s.wasNew ? 'NEW' : '다시 보기',
      mapStepLabel: (s.mapStep + 1) + ' / ' + MAP.length, mapTitle: mp[0], mapText: mp[1], coupleLeft: (mp[2] - 28) * 2 + 'px', coupleFlip: s.mapBack ? 'scaleX(-1)' : 'none', walkOpacity: s.walking ? 1 : 0, standOpacity: s.walking ? 0 : 1,
      bubbleLeft: s.mapStep >= 2 ? 'auto' : '16px', bubbleRight: s.mapStep >= 2 ? '16px' : 'auto',
      mapBtn: s.mapStep === MAP.length - 1 ? '처음으로' : '다음으로 걷기',
      mapNext: () => { const n = (s.mapStep + 1) % MAP.length; this.setState({ mapStep: n, walking: true, mapBack: n < s.mapStep }); clearTimeout(this.walkT); this.walkT = setTimeout(() => this.setState({ walking: false, mapBack: false }), 1100); },
      addrLabel: s.addrCopied ? '복사됨' : '주소 복사', copyAddr: () => { navigator.clipboard && navigator.clipboard.writeText(ADDR).catch(() => {}); this.setState({ addrCopied: true }); },
      sheetOpen: !!s.sheet, sheetCrop: s.sheet ? roomCrop(s.sheet, ROOM[s.sheet][3] > 50 ? 1 : 2) : '', sheetTitle: titles[s.sheet] || '',
      closeSheet: () => this.setState({ sheet: null }), stop: e => e.stopPropagation(),
      isCam: s.sheet === 'camera', isCal: s.sheet === 'calendar', isPlate: s.sheet === 'plate', isLetter: s.sheet === 'letter', isMail: s.sheet === 'mailbox', isEnv: s.sheet === 'envelope', isCouple: s.sheet === 'couple',
      camSlots: [1, 2, 3, 4].map(i => ({ id: 'cam-' + i, ph: '함께 찍은 사진 ' + i })),
      dday, weekdays: ['일', '월', '화', '수', '목', '금', '토'], calCells: cells, icsHref: ics,
      tastes: [{ name: '신부 이찬주', like: '(좋아하는 음식)', dislike: '(못 먹는 음식)' }, { name: '신랑 김승민', like: '(좋아하는 음식)', dislike: '(못 먹는 음식)' }],
      letterFromBride: () => this.setState({ letterFrom: 'bride' }), letterFromGroom: () => this.setState({ letterFrom: 'groom' }),
      lbBg: lbt.bg, lbFg: lbt.fg, lgBg: lgt.bg, lgFg: lgt.fg, letterText: LETTERS[lf],
      rsvpDone: s.rsvpDone, rsvpNotDone: !s.rsvpDone, rsvpYes: () => this.setState({ rsvp: 'yes' }), rsvpNo: () => this.setState({ rsvp: 'no' }),
      ryBg: ry.bg, ryFg: ry.fg, rnBg: rn.bg, rnFg: rn.fg, rsvpName: s.rsvpName, setRsvpName: e => this.setState({ rsvpName: e.target.value }),
      rsvpGuests: s.rsvpGuests, guestsDec: () => this.setState({ rsvpGuests: Math.max(1, s.rsvpGuests - 1) }), guestsInc: () => this.setState({ rsvpGuests: Math.min(10, s.rsvpGuests + 1) }),
      rsvpSend: () => this.setState({ rsvpDone: true }),
      accounts,
      squishCouple: () => this.setState({ squish: (s.squish + 1) % 4 }), coupleTransform: s.squish % 2 ? 'scale(1.08,.94)' : 'scale(1)', coupleLine: coupleLines[s.squish],
    };
  }

  render() {
    const v = this.renderVals();
    return html`
  <!-- ── SCENE: idle tunnel → tap → walk in & shoot ── -->
  ${v.isScene && html`
  <div onClick=${v.tapScene} style="height:100vh;height:100dvh;background:var(--color-neutral-900);position:relative;cursor:pointer;overflow:hidden;transition:transform .45s ease-in;transform:${v.pageTransform}">
    <img key=${v.clip} src=${v.clip} alt="" onLoad=${v.onClipLoad} class="px" style="position:absolute;left:50%;top:50%;width:${v.artW}px;height:${v.artH}px;max-width:none;margin:${-v.artH / 2}px 0 0 ${-v.artW / 2}px;background:url(${v.poster}) center/100% 100%;transition:transform .6s ease,opacity .6s ease;transform:${v.canvasTransform};opacity:${v.canvasOpacity}" />
    <div style="position:absolute;left:50%;transform:translateX(-50%);top:7%;text-align:center;pointer-events:none;transition:opacity .4s;opacity:${v.idleOpacity};background:color-mix(in srgb,var(--color-neutral-100) 82%,transparent);border-radius:var(--radius-lg);padding:12px 22px">
      <div style="font-family:var(--font-px);font-size:11px;letter-spacing:.14em;color:var(--color-neutral-700)">WEDDING INVITATION</div>
      <div style="font-family:var(--font-px);font-size:22px;color:var(--color-neutral-900);margin-top:6px;white-space:nowrap">이찬주 <span style="color:var(--color-accent-600)">&</span> 김승민</div>
      <div style="font-family:var(--font-px);font-size:12px;color:var(--color-neutral-800);margin-top:4px">2027. 05. 29 SAT 2:30 PM</div>
    </div>
    <div style="position:absolute;left:50%;transform:translateX(-50%);bottom:8%;text-align:center;pointer-events:none;transition:opacity .4s;opacity:${v.idleOpacity};background:color-mix(in srgb,var(--color-neutral-100) 82%,transparent);border-radius:999px;padding:10px 26px">
      <div style="font-family:var(--font-px);font-size:18px;letter-spacing:.2em;color:var(--color-neutral-900);animation:blink 1.4s steps(1) infinite">TOUCH</div>
      <div style="font-family:var(--font-px);font-size:11px;color:var(--color-neutral-700);margin-top:6px">소리가 함께 재생돼요</div>
    </div>
    <div style="position:absolute;inset:0;background:var(--color-neutral-100);pointer-events:none;transition:opacity .35s ease;opacity:${v.flashOpacity}"></div>
    <div style="position:absolute;left:0;right:0;top:12%;text-align:center;font-family:var(--font-px);font-size:34px;color:var(--color-neutral-100);text-shadow:0 2px 0 var(--color-neutral-900);pointer-events:none;transition:opacity .3s,transform .3s;opacity:${v.shutterTextOpacity};transform:${v.shutterTextTransform}">찰칵</div>
    ${v.isOpening && html`
      <button class="ghost" onClick=${v.skip} style="position:absolute;right:16px;bottom:24px;border:1px solid var(--color-neutral-400);background:transparent;color:var(--color-neutral-100);border-radius:999px;padding:8px 14px;font-family:var(--font-px);font-size:12px;cursor:pointer">건너뛰기</button>
    `}
  </div>
  `}

  <!-- ── INVITATION ── -->
  ${v.isInvite && html`
  <div style="padding-bottom:var(--space-8);transition:opacity .8s ease,transform .45s ease-in;opacity:${v.inviteOpacity};transform:${v.pageTransform}">

    <div style="padding:var(--space-8) var(--space-6) var(--space-4)">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <span style="font-family:var(--font-px);font-size:12px;letter-spacing:.12em;color:var(--color-neutral-600)">WEDDING INVITATION</span>
        <div style="display:flex;gap:6px;align-items:center">
          <span style="font-family:var(--font-px);font-size:11px;padding:4px 10px;border-radius:999px;background:var(--color-accent-2-200);color:var(--color-accent-2-800);white-space:nowrap">${v.whoLabel}</span>
          <span style="font-family:var(--font-px);font-size:11px;padding:4px 10px;border-radius:999px;background:var(--color-accent-200);color:var(--color-accent-800);white-space:nowrap">♥ ${v.foundCount}/${v.objTotal}</span>
        </div>
      </div>
      <div style="margin:var(--space-6) auto 0;width:250px;background:var(--color-neutral-100);padding:12px 12px 40px;border-radius:var(--radius-sm);box-shadow:var(--shadow-lg);transform:rotate(-2deg);position:relative">
        <div style="width:226px;height:226px;position:relative;background:var(--color-neutral-300);overflow:hidden;border-radius:4px">
          <${Slot} id="shot-${v.who}" placeholder="방금 찍은 사진" />
          <div style="position:absolute;inset:0;background:var(--color-neutral-800);pointer-events:none;transition:opacity 2.4s ease .3s;opacity:${v.developOpacity}"></div>
        </div>
        <div style="position:absolute;left:0;right:0;bottom:12px;text-align:center;font-family:var(--font-px);font-size:12px;color:var(--color-neutral-700)">${v.shotCaption}</div>
      </div>
      <h1 style="font-family:var(--font-px);font-weight:400;font-size:30px;line-height:1.3;margin:var(--space-8) 0 var(--space-2);text-align:left">이찬주<br />그리고 김승민</h1>
      <p style="margin:0;font-size:15px;line-height:1.7;color:var(--color-neutral-800);text-wrap:pretty">
        같은 곳을 바라보며 셔터를 누르던 두 사람이<br />이제 한 장의 사진 안에 함께 서기로 했습니다.<br />오셔서 그 첫 장면을 함께 담아 주세요.
      </p>
      <div style="margin-top:var(--space-6);display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:14px">
        <span style="font-family:var(--font-px);color:var(--color-accent-700)">날짜</span><span>2027년 5월 29일 토요일 오후 2시 30분</span>
        <span style="font-family:var(--font-px);color:var(--color-accent-700)">장소</span><span>더세인트 41층 파노라마홀<br /><span style="font-size:12px;color:var(--color-neutral-700)">서울 구로구 경인로 662 디큐브시티</span></span>
      </div>
    </div>

    <!-- QUEST 1 -->
    <div ref=${v.roomRef} style="margin:var(--space-6) var(--space-4) 0;background:var(--color-surface);border-radius:var(--radius-lg);padding:var(--space-6) var(--space-4) var(--space-4);position:relative;overflow:hidden">
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px">
        <h2 style="font-family:var(--font-px);font-weight:400;font-size:18px;margin:0">QUEST 1 · 두 사람의 방</h2>
        <span style="font-family:var(--font-px);font-size:11px;color:var(--color-neutral-700);white-space:nowrap">${v.foundCount}/${v.objTotal} 발견</span>
      </div>
      <div style="margin-top:var(--space-3);height:10px;border-radius:999px;background:var(--color-neutral-100);overflow:hidden;box-shadow:inset 0 0 0 2px var(--color-neutral-300)">
        <div style="height:100%;border-radius:999px;background:repeating-linear-gradient(90deg,var(--color-accent) 0 8px,var(--color-accent-400) 8px 10px);transition:width .5s cubic-bezier(.2,.9,.3,1.2);width:${v.progressWidth}"></div>
      </div>
      <div style="font-size:12px;color:var(--color-neutral-700);margin-top:var(--space-2)">방 안의 물건을 모두 찾아보세요. 하나씩 두 사람의 이야기가 열립니다.</div>
      <div style="margin:var(--space-4) calc(-1 * var(--space-4)) 0;height:300px;position:relative;overflow:hidden;transition:opacity .6s ease;opacity:${v.roomOpacity}">
        <div style="position:absolute;left:50%;top:0;width:368px;height:300px;margin-left:-184px">
          <img class="px" src="assets/room/room.gif" alt="두 사람의 방" style="display:block;width:368px;height:300px;max-width:none;background:url(assets/room/room.png) 0 0/100% 100%" />
          ${v.objects.map(o => html`
            <button key=${o.key} onClick=${o.open} aria-label=${o.label} style="position:absolute;${o.box};border:0;padding:0;background:transparent;cursor:pointer;border-radius:var(--radius-md)">
              <span style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:999px;background:var(--color-accent-2);color:var(--color-neutral-100);display:flex;align-items:center;justify-content:center;font-family:var(--font-px);font-size:12px;transition:transform .3s cubic-bezier(.3,1.6,.5,1);transform:${o.badge}">✓</span>
              <span style="position:absolute;top:-10px;left:0;font-family:var(--font-px);font-size:16px;color:var(--color-accent);text-shadow:0 0 0 var(--color-neutral-100),1px 1px 0 var(--color-neutral-100),-1px -1px 0 var(--color-neutral-100),1px -1px 0 var(--color-neutral-100),-1px 1px 0 var(--color-neutral-100);animation:bob 1.2s ease-in-out infinite;opacity:${o.hint}">!</span>
            </button>
          `)}
        </div>
      </div>
      ${v.allFound && html`
        <div style="margin-top:var(--space-6);background:var(--color-neutral-100);border-radius:var(--radius-md);padding:var(--space-4);box-shadow:var(--shadow-md);display:flex;align-items:center;gap:12px">
          <div class="px" style=${v.coupleIcon}></div>
          <div><div style="font-family:var(--font-px);font-size:15px;color:var(--color-accent-700)">QUEST CLEAR!</div><div style="font-size:13px;color:var(--color-neutral-800);margin-top:2px">두 사람의 방을 모두 둘러보셨어요. 아래 길을 따라 예식장으로 가 볼까요?</div></div>
        </div>
      `}
      <div style="position:absolute;left:0;right:0;bottom:0;height:10px;background:var(--color-neutral-400)"></div>
    </div>

    <!-- QUEST 2 -->
    <div style="margin:var(--space-6) var(--space-4) 0;background:var(--color-accent-2-200);border-radius:var(--radius-lg);padding:var(--space-6) var(--space-4) var(--space-4);overflow:hidden">
      <div style="display:flex;align-items:baseline;justify-content:space-between">
        <h2 style="font-family:var(--font-px);font-weight:400;font-size:18px;margin:0">QUEST 2 · 예식장 가는 길</h2>
        <span style="font-family:var(--font-px);font-size:11px;color:var(--color-accent-2-800)">${v.mapStepLabel}</span>
      </div>
      <div style="position:relative;height:244px;margin:var(--space-4) calc(-1 * var(--space-4)) 0;overflow:hidden">
        <div style="position:absolute;left:50%;top:76px;width:368px;height:168px;margin-left:-184px">
          <img class="px" src="assets/road/road.png" alt="신도림역에서 디큐브시티까지 가는 길" style="display:block;width:368px;height:168px;max-width:none" />
          <div style="position:absolute;top:36px;width:112px;height:112px;transition:left 1.1s cubic-bezier(.4,0,.2,1);left:${v.coupleLeft};transform:${v.coupleFlip}">
            <img class="px" src="assets/road/couple-stand.png" alt="" style="position:absolute;left:0;top:0;width:112px;height:112px;opacity:${v.standOpacity}" />
            <img class="px" src="assets/road/couple-walk.gif" alt="" style="position:absolute;left:0;top:0;width:112px;height:112px;opacity:${v.walkOpacity}" />
          </div>
        </div>
        <div style="position:absolute;top:0;left:${v.bubbleLeft};right:${v.bubbleRight};max-width:250px;background:var(--color-neutral-100);border-radius:var(--radius-md);padding:8px 12px;font-size:12px;line-height:1.5;box-shadow:var(--shadow-sm)">
          <div style="font-family:var(--font-px);font-size:12px;color:var(--color-accent-700)">${v.mapTitle}</div>
          <div>${v.mapText}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:var(--space-3)">
        <button class="pxbtn" onClick=${v.mapNext} style="flex:1;border:0;cursor:pointer;border-radius:999px;padding:11px;background:var(--color-accent);color:var(--color-neutral-100);font-family:var(--font-px);font-size:13px">${v.mapBtn}</button>
        <button class="ghost" onClick=${v.copyAddr} style="flex:none;border:1px solid var(--color-accent-2-700);background:transparent;border-radius:999px;padding:0 14px;cursor:pointer;font-family:var(--font-px);font-size:12px;color:var(--color-accent-2-900)">${v.addrLabel}</button>
        <a href="https://map.naver.com/p/search/%EC%8B%A0%EB%8F%84%EB%A6%BC%20%EB%8D%94%EC%84%B8%EC%9D%B8%ED%8A%B8" target="_blank" rel="noopener" style="flex:none;display:inline-flex;align-items:center;border:1px solid var(--color-accent-2-700);border-radius:999px;padding:0 14px;text-decoration:none;font-family:var(--font-px);font-size:12px;color:var(--color-accent-2-900)">지도 앱</a>
      </div>
      <div style="margin-top:var(--space-4);background:var(--color-neutral-100);border-radius:var(--radius-md);padding:var(--space-3) var(--space-4);font-size:12px;line-height:1.7;color:var(--color-neutral-800)">
        <div style="font-family:var(--font-px);color:var(--color-accent-2-800);margin-bottom:4px">주차 안내</div>
        디큐브시티 주차장 진입 → 더세인트 전용 구역(6~8번 기둥 근처가 엘리베이터와 가까워요). 하객 최대 4시간 무료, 41층 로비·접수대 옆에서 주차 등록 후 출차 시 주차권 제출. 내비: "경인로 662 디큐브시티" 또는 "신도림 더세인트".
      </div>
    </div>

    <!-- photos -->
    <div ref=${v.photosRef} style="padding:var(--space-8) var(--space-6) 0">
      <h2 style="font-family:var(--font-px);font-weight:400;font-size:18px;margin:0 0 var(--space-4)">필름 세 장</h2>
      <div style="display:flex;flex-direction:column;gap:var(--space-4)">
        ${v.photos.map(p => html`
          <div key=${p.id} style="background:var(--color-neutral-100);padding:10px 10px 30px;border-radius:var(--radius-sm);box-shadow:var(--shadow-md);transition:transform .7s cubic-bezier(.2,.8,.3,1.2),opacity .5s ease;transition-delay:${p.delay};opacity:${p.opacity};transform:${p.transform};width:${p.width};align-self:${p.align}">
            <div style="width:100%;aspect-ratio:4/3;background:var(--color-neutral-300);border-radius:4px;overflow:hidden" class="washed">
              <${Slot} id=${p.id} placeholder=${p.placeholder} />
            </div>
            <div style="margin-top:8px;font-family:var(--font-px);font-size:11px;color:var(--color-neutral-700)">${p.caption}</div>
          </div>
        `)}
      </div>
    </div>

    <!-- footer -->
    <div style="padding:var(--space-8) var(--space-6) 0;display:flex;flex-direction:column;align-items:center;gap:var(--space-4);text-align:center">
      <div class="px" style=${v.coupleIcon2}></div>
      <p style="margin:0;font-size:13px;color:var(--color-neutral-700)">2027년 5월 29일, 두 사람이 같은 프레임 안에 섭니다.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
        <button class="ghost" onClick=${v.flip} style="border:1px solid var(--color-neutral-400);background:transparent;border-radius:999px;padding:9px 16px;font-family:var(--font-px);font-size:12px;cursor:pointer;color:var(--color-neutral-800)">뒤집어서 ${v.otherName} 쪽 보기</button>
        <button class="ghost" onClick=${v.replay} style="border:1px solid var(--color-neutral-400);background:transparent;border-radius:999px;padding:9px 16px;font-family:var(--font-px);font-size:12px;cursor:pointer;color:var(--color-neutral-800)">오프닝 다시 보기</button>
      </div>
    </div>
  </div>

  <!-- ── SHEET ── -->
  ${v.sheetOpen && html`
  <div onClick=${v.closeSheet} style="position:fixed;inset:0;background:color-mix(in srgb,var(--color-neutral-900) 45%,transparent);z-index:10;display:flex;align-items:flex-end;justify-content:center">
    <div onClick=${v.stop} style="width:100%;max-width:430px;max-height:86vh;overflow:auto;background:var(--color-bg);border-radius:var(--radius-lg) var(--radius-lg) 0 0;padding:var(--space-4) var(--space-6) var(--space-8);box-shadow:var(--shadow-lg)">
      <div style="width:40px;height:5px;border-radius:999px;background:var(--color-neutral-400);margin:0 auto var(--space-4)"></div>
      <div style="display:flex;align-items:center;gap:12px">
        <div class="px" style=${v.sheetCrop}></div>
        <h3 style="font-family:var(--font-px);font-weight:400;font-size:18px;margin:0">${v.sheetTitle}</h3>
        <span style="margin-left:auto;font-family:var(--font-px);font-size:11px;padding:3px 9px;border-radius:999px;background:var(--color-accent-2-200);color:var(--color-accent-2-800)">${v.newBadge}</span>
      </div>
      <div style="margin-top:var(--space-4);background:var(--color-neutral-900);color:var(--color-neutral-100);border-radius:var(--radius-md);padding:12px 14px;box-shadow:inset 0 0 0 3px var(--color-neutral-700),inset 0 0 0 5px var(--color-neutral-900);font-family:var(--font-px);font-size:13px;line-height:1.7;min-height:64px;position:relative">
        <div style="color:var(--color-accent-400);font-size:11px;margin-bottom:2px">${v.speaker}</div>
        <div>${v.typedText}<span style="animation:blink 1s steps(1) infinite">▌</span></div>
        <span style="position:absolute;right:12px;bottom:8px;font-size:11px;color:var(--color-neutral-400);animation:bob 1s ease-in-out infinite">▼</span>
      </div>

      ${v.isCam && html`
        <p style="margin:var(--space-4) 0;font-size:14px;line-height:1.7;color:var(--color-neutral-800)">두 사람이 가장 오래 함께한 취미는 사진입니다. 서로를 찍어 주다가, 어느 날부터 같은 프레임에 들어가고 싶어졌습니다.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          ${v.camSlots.map(s => html`
            <div key=${s.id} class="washed" style="aspect-ratio:1;border-radius:var(--radius-md);overflow:hidden;background:var(--color-neutral-300)"><${Slot} id=${s.id} placeholder=${s.ph} /></div>
          `)}
        </div>
      `}

      ${v.isCal && html`
        <div style="margin:var(--space-4) 0;display:flex;align-items:baseline;gap:10px">
          <span style="font-family:var(--font-px);font-size:34px;color:var(--color-accent)">D-${v.dday}</span>
          <span style="font-size:13px;color:var(--color-neutral-700)">2027년 5월 29일 토요일 오후 2시 30분</span>
        </div>
        <div style="background:var(--color-neutral-100);border-radius:var(--radius-md);padding:var(--space-3);box-shadow:var(--shadow-sm)">
          <div style="font-family:var(--font-px);font-size:13px;margin-bottom:8px">2027년 5월</div>
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px">
            ${v.weekdays.map(w => html`<span key=${w} style="color:var(--color-neutral-600);font-family:var(--font-px)">${w}</span>`)}
            ${v.calCells.map((c, i) => html`
              <span key=${i} style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:999px;background:${c.bg};color:${c.fg};font-family:var(--font-px)">${c.d}</span>
            `)}
          </div>
        </div>
        <a href=${v.icsHref} download="wedding.ics" style="display:inline-flex;margin-top:var(--space-4);border-radius:999px;padding:10px 18px;background:var(--color-accent);color:var(--color-neutral-100);text-decoration:none;font-family:var(--font-px);font-size:13px">내 캘린더에 저장</a>
      `}

      ${v.isPlate && html`
        <p style="margin:var(--space-4) 0;font-size:14px;line-height:1.7;color:var(--color-neutral-800)">식사는 예식 후 같은 층에서 이어집니다. 두 사람의 취향은 이렇습니다.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          ${v.tastes.map(t => html`
            <div key=${t.name} style="background:var(--color-neutral-100);border-radius:var(--radius-md);padding:var(--space-3);box-shadow:var(--shadow-sm)">
              <div style="font-family:var(--font-px);font-size:13px;color:var(--color-accent-700);margin-bottom:6px">${t.name}</div>
              <div style="font-size:12px;color:var(--color-neutral-600)">좋아하는 것</div>
              <div style="font-size:14px;margin-bottom:8px">${t.like}</div>
              <div style="font-size:12px;color:var(--color-neutral-600)">못 먹는 것</div>
              <div style="font-size:14px">${t.dislike}</div>
            </div>
          `)}
        </div>
        <div style="margin-top:var(--space-3);font-size:11px;color:var(--color-neutral-600)">음식 취향은 아직 자리만 잡아두었어요.</div>
      `}

      ${v.isLetter && html`
        <div style="margin:var(--space-4) 0 var(--space-3);display:flex;gap:6px;background:var(--color-surface);border-radius:999px;padding:4px;width:fit-content">
          <button onClick=${v.letterFromBride} style="border:0;cursor:pointer;border-radius:999px;padding:7px 14px;font-family:var(--font-px);font-size:12px;background:${v.lbBg};color:${v.lbFg}">찬주가 승민에게</button>
          <button onClick=${v.letterFromGroom} style="border:0;cursor:pointer;border-radius:999px;padding:7px 14px;font-family:var(--font-px);font-size:12px;background:${v.lgBg};color:${v.lgFg}">승민이 찬주에게</button>
        </div>
        <div style="background:var(--color-neutral-100);border-radius:var(--radius-md);padding:var(--space-4);box-shadow:var(--shadow-sm);font-size:14px;line-height:1.8;white-space:pre-line;text-wrap:pretty">${v.letterText}</div>
        <div style="margin-top:var(--space-3);font-size:11px;color:var(--color-neutral-600)">초안입니다. 두 분의 말로 바꿔 주세요.</div>
      `}

      ${v.isMail && html`
        <p style="margin:var(--space-4) 0;font-size:14px;line-height:1.7;color:var(--color-neutral-800)">참석 여부를 알려 주시면 자리를 준비하는 데 큰 도움이 됩니다.</p>
        ${v.rsvpDone && html`
          <div style="background:var(--color-accent-2-200);color:var(--color-accent-2-900);border-radius:var(--radius-md);padding:var(--space-4);font-family:var(--font-px);font-size:14px">전달됐어요. 고맙습니다.</div>
        `}
        ${v.rsvpNotDone && html`
          <div style="display:flex;gap:6px;background:var(--color-surface);border-radius:999px;padding:4px;width:fit-content">
            <button onClick=${v.rsvpYes} style="border:0;cursor:pointer;border-radius:999px;padding:8px 16px;font-family:var(--font-px);font-size:12px;background:${v.ryBg};color:${v.ryFg}">참석</button>
            <button onClick=${v.rsvpNo} style="border:0;cursor:pointer;border-radius:999px;padding:8px 16px;font-family:var(--font-px);font-size:12px;background:${v.rnBg};color:${v.rnFg}">불참</button>
          </div>
          <div style="display:flex;gap:10px;margin-top:var(--space-3)">
            <input class="pxin" value=${v.rsvpName} onInput=${v.setRsvpName} placeholder="이름" style="flex:1;min-width:0;border:1px solid var(--color-neutral-400);background:var(--color-neutral-100);border-radius:999px;padding:10px 16px;font-size:14px;font-family:var(--font-body)" />
            <div style="display:flex;align-items:center;gap:4px;border:1px solid var(--color-neutral-400);border-radius:999px;padding:2px">
              <button onClick=${v.guestsDec} style="border:0;background:transparent;width:32px;height:32px;border-radius:999px;cursor:pointer;font-size:16px">−</button>
              <span style="font-family:var(--font-px);font-size:14px;min-width:28px;text-align:center">${v.rsvpGuests}명</span>
              <button onClick=${v.guestsInc} style="border:0;background:transparent;width:32px;height:32px;border-radius:999px;cursor:pointer;font-size:16px">+</button>
            </div>
          </div>
          <button class="pxbtn" onClick=${v.rsvpSend} style="margin-top:var(--space-4);width:100%;border:0;cursor:pointer;border-radius:999px;padding:13px;background:var(--color-accent);color:var(--color-neutral-100);font-family:var(--font-px);font-size:14px">우체통에 넣기</button>
        `}
        <div style="display:flex;gap:8px;margin-top:var(--space-4)">
          <a href="tel:010-0000-0000" style="flex:1;text-align:center;border:1px solid var(--color-neutral-400);border-radius:999px;padding:10px;text-decoration:none;color:var(--color-neutral-800);font-family:var(--font-px);font-size:12px">신부에게 전화</a>
          <a href="tel:010-0000-0000" style="flex:1;text-align:center;border:1px solid var(--color-neutral-400);border-radius:999px;padding:10px;text-decoration:none;color:var(--color-neutral-800);font-family:var(--font-px);font-size:12px">신랑에게 전화</a>
        </div>
      `}

      ${v.isEnv && html`
        <p style="margin:var(--space-4) 0;font-size:14px;line-height:1.7;color:var(--color-neutral-800)">멀리서 마음을 전하고 싶으신 분들을 위해 계좌를 남깁니다.</p>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${v.accounts.map(a => html`
            <div key=${a.side} style="background:var(--color-neutral-100);border-radius:var(--radius-md);box-shadow:var(--shadow-sm);overflow:hidden">
              <button onClick=${a.toggle} style="width:100%;border:0;background:transparent;cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:14px var(--space-4);font-family:var(--font-px);font-size:14px;color:var(--color-text)"><span>${a.side}</span><span style="color:var(--color-neutral-600);font-size:12px">${a.chev}</span></button>
              ${a.open && html`
                <div style="padding:0 var(--space-4) var(--space-4);display:flex;flex-direction:column;gap:8px">
                  ${a.rows.map(r => html`
                    <div key=${r.holder} style="display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px">
                      <div><div style="color:var(--color-neutral-600);font-size:11px">${r.holder}</div><div>${r.bank} ${r.number}</div></div>
                      <button onClick=${r.copy} style="border:1px solid var(--color-neutral-400);background:transparent;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:var(--font-px);font-size:11px;color:var(--color-neutral-800)">${r.copyLabel}</button>
                    </div>
                  `)}
                </div>
              `}
            </div>
          `)}
        </div>
        <div style="margin-top:var(--space-3);font-size:11px;color:var(--color-neutral-600)">계좌 정보는 자리만 잡아두었어요.</div>
      `}

      ${v.isCouple && html`
        <div style="margin:var(--space-4) 0;display:flex;justify-content:center">
          <button onClick=${v.squishCouple} aria-label="두 사람" style="border:0;padding:0;background:transparent;cursor:pointer;transition:transform .25s cubic-bezier(.3,1.6,.5,1);transform:${v.coupleTransform}"><div class="px" style=${v.coupleIcon2}></div></button>
        </div>
        <p style="margin:0;text-align:center;font-family:var(--font-px);font-size:13px;color:var(--color-neutral-700)">${v.coupleLine}</p>
        <p style="margin:var(--space-4) 0 0;font-size:14px;line-height:1.7;color:var(--color-neutral-800)">찬주와 승민을 도트로 그려 두었습니다. 눌러 보세요.</p>
      `}

      <button class="ghost" onClick=${v.closeSheet} style="margin-top:var(--space-6);width:100%;border:1px solid var(--color-neutral-400);background:transparent;border-radius:999px;padding:11px;cursor:pointer;font-family:var(--font-px);font-size:13px;color:var(--color-neutral-800)">닫기</button>
    </div>
  </div>
  `}
  `}
    `;
  }
}

render(html`<${App} />`, document.getElementById('app'));
