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

// ───────── palette (token hexes mirrored from styles.css — canvas can't read CSS vars) ─────────
const T = { text:'#201e1d', n100:'#f9f4ed', n200:'#eee7db', n300:'#dcd3c4', n400:'#c0b6a5', n500:'#a19786', n600:'#82796a', n700:'#645c50', n800:'#474238', n900:'#2e2b25',
  a100:'#fff2eb', a200:'#ffe1d0', a300:'#ffc6a5', a400:'#f6a06b', a500:'#d67f48', a600:'#b2622d', a700:'#8c491a',
  s300:'#ccdbb2', s500:'#8fa073', s700:'#56633f', s800:'#3d472b' };
const PAL = { K:T.n800, k:T.text, W:T.n100, w:T.n300, g:T.n500, G:T.n600, A:T.a500, r:T.a600, a:'#f4c2a8', b:T.a200, o:T.a400, L:T.s800, S:T.s500, t:T.s700, s:T.s300, y:T.a100, O:'#2a2622', c:'#f8e7c6', u:'#c99e6a', v:'#a67c4e' };
// shade letter used on right/bottom edges when polishing
const SHADE = { W:'w', A:'r', S:'t', b:'o', o:'A', g:'G', K:'k', s:'S', k:'K', t:'T', p:'P', f:'F', h:'H' };

// ───────── pixel-art helpers: 2× upscale, then rim shading + 1px outline ─────────
const up2 = rows => rows.flatMap(r => { const d = [...r].map(ch => ch + ch).join(''); return [d, d]; });
function polish(rows, shade = SHADE, noOutline) {
  const w = rows[0].length, pad = rows.map(r => '.' + r + '.'); pad.unshift('.'.repeat(w + 2)); pad.push('.'.repeat(w + 2));
  const g = pad.map(r => [...r]), H = g.length, W = g[0].length, at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W) ? '.' : g[y][x];
  const out = g.map(r => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = g[y][x];
    if (c !== '.') { if (shade[c] && (at(x + 1, y) === '.' || at(x, y + 1) === '.')) out[y][x] = shade[c]; }
    else if (!noOutline && (at(x + 1, y) !== '.' || at(x - 1, y) !== '.' || at(x, y + 1) !== '.' || at(x, y - 1) !== '.')) out[y][x] = 'O';
  }
  return out.map(r => r.join(''));
}
function spriteURL(rows, scale, pal = PAL) {
  const w = rows[0].length, h = rows.length, c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x * scale, y * scale, scale, scale); } }));
  return c.toDataURL();
}

// ───────── room objects (base art, polished at build time) ─────────
// 부감이 — soft cream blob, tan outline, dot eyes (after the reference)
const BUGAM = ['.....uuuu.....','...uuccccuu...','..uccccccccu..','.uccccccccccu.','.uccccccccccu.','uccccccccccccu','uccckccccckccu','uccccccccccccu','ucacccvccvcacu','uccccccvvccccu','uccccccccccccu','.uccccccccccu.','.uccccccccccu.','..uccccccccu..','...uucuucuu...','....uu..uu....'];
function pad16(rows) { const w = rows[0].length, h = rows.length, top = Math.floor((16 - h) / 2), left = Math.floor((16 - w) / 2); const out = []; for (let y = 0; y < 16; y++) { const r = rows[y - top]; out.push(r ? '.'.repeat(left) + r + '.'.repeat(16 - w - left) : '.'.repeat(16)); } return out; }
// ponytail: sprites are hand-placed pixel rows rendered to data URLs at boot; swap for PNGs in assets/ if the art ever needs an editor
const SPR = {
  camera: ['......KKKK......','.....KKKKKK..AA.','KKKKKKKKKKKKKKKK','KKKKKwwwwwwKKKKK','KGGKwwLLLLwwKGGK','KGGKwLLLLyLwKGGK','KGGKwLLLLLLwKGGK','KGGKwwLLLLwwKGGK','KKKKKwwwwwwKKKKK','KKKKKKKKKKKKKKKK','.KKKKKKKKKKKKKK.'],
  calendar: ['...KK......KK...','AAAAAAAAAAAAAAAA','AAAAAAAAAAAAAAAA','AAAAAAAAAAAAAAAA','WWWWWWWWWWWWWWWW','WgWgWgWgWgWgWgWW','WWWWWWWWWWWWWWWW','WgWgWgWgWgWgWgWW','WWWWWWWWWWWWWWWW','WgWgWgWgWgWgWgWW','WWWWWWWWWWWWWWWW','WgWgWgWgWAAgWgWW','WWWWWWWWWAAWWWWW','wwwwwwwwwwwwwwww'],
  plate: ['................','.....AAAAAA.....','...AAooAAooAA...','..SAAAAAAAAAAS..','.wWWWWWWWWWWWWw.','wWWWWWWWWWWWWWWw','wwwwwwwwwwwwwwww','.wwwwwwwwwwwwww.','..gggggggggggg..'],
  letter: ['WWWWWWWWWWWWWWWW','WwWWWWWWWWWWWWwW','WWwWWWWWWWWWWwWW','WWWwWWWWWWWWwWWW','WWWWwWWWWWWwWWWW','WWWWWwAAWAAwWWWW','WWWWWWAAAAAWWWWW','WWWWWWWAAAWWWWWW','WWWWWWWWAWWWWWWW','WWWWWWWWWWWWWWWW','wwwwwwwwwwwwwwww'],
  mailbox: ['...AAAAAA...','..AAAAAAAA..','.AAAAAAAAAA.','.AAkkkkkkAA.','.AAAAAAAAAA.','.AAAyyyyAAA.','.AAAyyyyAAA.','.AAAAAAAAAA.','..AAAAAAAA..','....GGGG....','....GGGG....','....GGGG....','....GGGG....','...GGGGGG...','..gggggggg..'],
  envelope: ['..SSSSSSSS..','.SSySSSSySS.','WWWWWWWWWWWW','WWWWWAAWWWWW','WWWWAAAAWWWW','WWWWWAAWWWWW','WWWWAWWAWWWW','WWWWAAAAWWWW','WWWWWAAWWWWW','WWWWWWWWWWWW','WWWWWAAWWWWW','WWWWAAAAWWWW','WWWWWAAWWWWW','WWWWWWWWWWWW','WWWWWWWWWWWW','wwwwwwwwwwww'],
  bugam: BUGAM,
  bugamPair: BUGAM.map(r => r + '..' + r),
  couple: ['.kkkkkk....kkkkkk.','kkkkkkkk..kkkkkkkk','kkbkkbkk..kkkkkkkk','kbbbbbbk...bbbbbb.','kbkbbkbk...GkGGkG.','kbbbbbbk...bbbbbb.','kssssssk...rrrrrr.','bssssssb..brrrrrrb','WWWWWWWW...wwwwww.','.WWWWWW....ww..ww.','.b....b....ww..ww.','.KK..KK....gg..gg.'],
  station: ['..GGGGGG..','.GGGGGGGG.','GGWWGGWWGG','GGWWGGWWGG','GGGGGGGGGG','GGGGkkGGGG','GGGGkkGGGG','GGGGkkGGGG','gggggggggg'],
  venue: ['.....AA.....','....AAAA....','...WWWWWW...','..WWWWWWWW..','.WWWWWWWWWW.','WWWWWWWWWWWW','WWsWWkkWWsWW','WWsWWkkWWsWW','WWWWWkkWWWWW','WWWWWkkWWWWW','wwwwwwwwwwww'],
  tree: ['..SSSS..','.SSSSSS.','SSSSSSSS','SSSSSSSS','.SSSSSS.','..SSSS..','...rr...','...rr...','...rr...','..rrrr..'],
};

// ───────── characters: chibi 16×30, hand-placed pixels (selective outline, top-left light), colors from the photos ─────────
const CPAL = {
  bride: { d:'#1c1614', h:'#2e2623', H:'#4b3d36', f:'#f7dcc4', F:'#e2b99b', e:'#2a2220', E:'#ffffff', m:'#c8705f', B:'#f2b1a3', s:'#b7cddd', S:'#93afc3', z:'#6f8a9c', k:'#f4ede1', K:'#ddd3c0', q:'#b9ae98', o:'#3a3230', O:'#1e1a18', c:'#262220', C:'#4d4a48', L:'#d9e3e9', R:'#93afc3' },
  groom: { d:'#171311', h:'#25201d', H:'#3c342f', f:'#f3d6b8', F:'#dbb597', e:'#26201d', E:'#ffffff', m:'#c07a68', B:'#eea896', g:'#4a4340', t:'#8c7b65', T:'#6e604d', b:'#1f1c1a', p:'#cfc1a3', P:'#b1a284', w:'#a9a5a0', W:'#6c6866', c:'#262220', C:'#4d4a48', L:'#d9e3e9', R:'#8c7b65' },
};
const CHAR = {
  bride: {
    // shoulder-length dark hair, middle part, soft closed-lip smile
    head: ['.....dddddd.....','...ddhhhhhhdd...','..dhhhhhhhhhhd..','.dhhhhhhdhhhhhd.','.dhhhhhfdfhhhhd.','.dhhhffffffhhhd.','.dhhffffffffhhd.','.dhhfhhffhhfhhd.','.dhhfEeffEefhhd.','.dhhfeeffeefhhd.','.dhhffffffffhhd.','.dhhfffmmfffhhd.','.dhhhffffffhhhd.','.dhhh.FFFF.hhhd.'],
    stand: ['.dhzssSssSsszhd.','.hSzssSssSsszSh.','.hSzssSssSsszSh.','.hSzssSssSsszSh.','.hSzssSssSsszSh.','.hSzssSssSsszSh.','.hfzzzzzzzzzzfh.','..qkkkkkkkkkkq..','..qkkKkkkkKkkq..','.qkkkKkkkkKkkkq.','.qkkkKkkkkKkkkq.','.qkkkKkkkkKkkkq.','.qqqqqqqqqqqqqq.','....ff....ff....','...ooo....ooo...','...OOO....OOO...'],
    walkB: ['.....ff..ff.....','....ooo..ooo....','....OOO..OOO....'],
    walkC: ['...ff......ff...','..ooo......ooo..','..OOO......OOO..'],
    sit: ['.dhzssSssSsszhd.','.hSzssSssSsszSh.','.hSzssSssSsszSh.','.qkkffkkkkffkkq.','qkkkKkkkkkkKkkkq','qkkkKkkkkkkKkkkq','qqkkkkkkkkkkkkqq','.oo.qqqqqqqq.oo.'],
    eyeCols: [5, 6, 9, 10], blinkMap: { 8: 'f', 9: 'e' }, mouth: [11, 7], blush: [4, 11], camRow: 6,
  },
  groom: {
    // bowl-cut fringe, round thin-rim glasses, wide toothy smile
    head: ['.....dddddd.....','...ddhhhhhhdd...','..dhhhhhhhhhhd..','.dhhhhhhhhhhhhd.','.dhhhhhhhhhhhhd.','.dhhhhhhhhhhhhd.','.dhhffhhffhhffhd','.dhffffffffffhd.','..dfgggffgggfd..','..dgeELggLeEgd..','..dfgggffgggfd..','..dffffffffffd..','..dffffmmffffd..','...dffffffffd...','.....FFFFFF.....'],
    stand: ['...ttbttttbtt...','..TttbttttbttT..','..TttbttttbttT..','..TttttttttttT..','..fttttttttttf..','...TTTTTTTTTT...','...pppppppppp...','...ppppPPpppp...','...pppP..Pppp...','...pppP..Pppp...','...pppP..Pppp...','...pppp..pppp...','...pppp..pppp...','..wwwww..wwwww..','..WWWWW..WWWWW..'],
    walkB: ['....ppp..ppp....','....ppp..ppp....','...wwww..wwww...','...WWWW..WWWW...'],
    walkC: ['..pppp....pppp..','..pppp....pppp..','.wwwww....wwwww.','.WWWWW....WWWWW.'],
    sit: ['..TttbttttbttT..','.TtttbttttbtttT.','.TtttttttttttT..','.ffTTTTTTTTTTff.','.pppppppppppppp.','pppppPppppPppppp','pppppPppppPppppp','ppppp......ppppp','WWWWW......WWWWW'],
    eyeCols: [4, 5, 10, 11], blinkMap: { 9: 'F' }, mouth: [12, 7], blush: [4, 11], camRow: 7, teeth: true,
  },
};
const CAM = ['......cccc......','...fccccccccf...','...fccCCCCccf...','...fccCLLCccf...','...fccCCCCccf...','...fccccccccf...','..RR........RR..','..RR........RR..','..RR........RR..'];

// ───────── scene palettes (concrete / greens / path sampled from each photo) ─────────
const SCENE = {
  bride: { ring: ['#e8e2d3', '#d9d2bf', '#c6bea9', '#aea690'], rim: '#7c7563', sky: '#e3e9b6', canopy: ['#3f6a2a', '#5a8a34', '#7aa843', '#9ec453'], trunk: '#4a3b2a', path: ['#d8cfba', '#c7bda6', '#bdb39c'], plant: ['#2f5a24', '#4c8433', '#79b04a', '#a4cf5e'], rock: '#b9b3a4', joint: null },
  groom: { ring: ['#e4dcc4', '#d3c9aa', '#bfb391', '#a39770'], rim: '#74684a', sky: '#ece5c9', canopy: ['#6b7a37', '#87994a', '#a3b25c', '#c1c778'], trunk: '#5a4a30', path: ['#e0d6b3', '#d3c8a2', '#c4b892'], plant: ['#8f8a4f', '#b3a86a', '#cbbf7e', '#d8cf95'], rock: '#bfae8a', joint: '#b9ab84' },
};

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
  bugam: ['부감이', '두 사람이 함께 좋아하는 부감이. 눌러 보세요.'],
};
const MAP = [
  ['출발 · 신도림역', '1·2호선 신도림역 1·5·6번 출구. 예식장까지 도보 1~2분이에요.', '3%'],
  ['걷기 · 디큐브시티', '출구 왼쪽 물품보관소 방향으로 직진, 오피스2 입구(B1 GS25 우측)로 들어가요.', '38%'],
  ['엘리베이터', '엘리베이터로 41층. 자가용은 더세인트 전용 주차 구역에 두고 올라오세요.', '62%'],
  ['도착 · 파노라마홀', '41층 로비에서 만나요. 2027. 5. 29 토요일 오후 2시 30분.', '76%'],
];
const ADDR = '서울특별시 구로구 경인로 662 디큐브시티 41층 파노라마홀';
const OBJ_DEFS = [['camera', '카메라'], ['calendar', '달력'], ['plate', '식탁'], ['letter', '편지'], ['mailbox', '우체통'], ['envelope', '축의금 봉투'], ['bugam', '부감이']];

class App extends Component {
  state = { phase: 'idle', flipping: false, who: 'bride', found: {}, typed: 0, mapStep: 0, walking: false, flash: 0, shutter: false, canvasOut: false, inviteIn: false, developed: false,
    seenRoom: false, seenPhotos: false, sheet: null, letterFrom: null, rsvp: null, rsvpName: '', rsvpGuests: 1, rsvpDone: false,
    acc: { bride: false, groom: false }, copied: null, squish: 0, imgs: null, addrCopied: false };
  constructor(p) { super(p); this.canvasRef = el => { this.cv = el; }; this.roomRef = el => this.roomEl = el; this.photosRef = el => this.photosEl = el; }
  componentDidMount() {
    const q = new URLSearchParams(location.search).get('v');
    const who = q === 'groom' || q === 'bride' ? q : CONFIG.who;
    const room = ['camera', 'calendar', 'plate', 'letter', 'mailbox', 'envelope'];
    const imgs = {}; for (const k in SPR) imgs[k] = room.includes(k) ? spriteURL(polish(up2(pad16(SPR[k]))), 4) : k.startsWith('bugam') ? spriteURL(polish(up2(k === 'bugam' ? pad16(SPR[k]) : SPR[k]), {}, true), 4) : spriteURL(polish(up2(SPR[k])), 4);
    this.setState({ who, imgs }, () => this.startLoop());
  }
  componentDidUpdate(_, prev) {
    if (this.state.sheet !== prev.sheet) {
      clearInterval(this.typer);
      if (this.state.sheet) {
        const full = DIALOG[this.state.sheet][1];
        this.typer = setInterval(() => { if (this.state.typed >= full.length) return clearInterval(this.typer); this.setState(s => ({ typed: s.typed + 1 })); }, 38);
      }
    }
    if (this.state.phase === 'idle' && prev.phase !== 'idle') requestAnimationFrame(() => this.startLoop());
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
  componentWillUnmount() { this.stopped = true; this.io && this.io.disconnect(); clearInterval(this.typer); }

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

  // ───────── the scene: a hand-built tunnel (no photo remnants), then the real pixel photo appears at the shutter ─────────
  buildScene(who) {
    const S = SCENE[who], W = 72, H = 128, cx = 36, cy = 60, RI = 33;
    const hash = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) % 1000; };
    const grid = Array.from({ length: H }, () => new Array(W));
    const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = c; };
    const inside = (x, y) => Math.hypot(x + .5 - cx, y + .5 - cy) <= RI;
    const horizon = 66;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x + .5 - cx, y + .5 - cy), n = hash(x, y);
      if (d > RI) {
        if (d < RI + 2) grid[y][x] = S.rim;
        else if (d < RI + 3.5) grid[y][x] = S.ring[3];
        else { const lt = ((x - cx) + (y - cy) * 1.2) / 90; let i = lt < -0.35 ? 0 : lt < 0.1 ? 1 : lt < 0.5 ? 2 : 3; if (n < 8) i = Math.min(3, i + 1); grid[y][x] = S.ring[i]; }
      } else if (y < horizon) {
        grid[y][x] = y < 40 ? S.sky : S.canopy[1 + (n % 2)];
      } else {
        const t = (y - horizon) / (RI + cy - horizon), half = 5 + t * 12;
        if (Math.abs(x + .5 - cx) < half) grid[y][x] = S.path[n < 120 ? 2 : n < 300 ? 1 : 0];
        else grid[y][x] = S.plant[n < 200 ? 0 : n < 600 ? 1 : 2];
      }
    }
    // canopy blobs (darker cores, lighter edges)
    [[16, 34, 9], [31, 29, 10], [50, 32, 9], [63, 40, 7], [23, 45, 7], [45, 43, 8], [58, 50, 6], [10, 48, 6]].forEach(([bx, by, r]) => {
      for (let y = by - r; y <= by + r; y++) for (let x = bx - r; x <= bx + r; x++) {
        const d = Math.hypot(x - bx, y - by); if (d > r || !inside(x, y) || y >= horizon) continue;
        const n = hash(x, y, 7); set(x, y, S.canopy[d < r * .45 ? (n < 500 ? 0 : 1) : d < r * .8 ? (n < 300 ? 1 : 2) : (n < 400 ? 2 : 3)]);
      }
    });
    // trunks
    [[19, 42, 64], [41, 38, 64], [57, 50, 64]].forEach(([tx, y0, y1]) => { for (let y = y0; y < y1; y++) if (inside(tx, y)) { set(tx, y, S.trunk); set(tx + 1, y, S.trunk); } });
    // ferns / grass tufts on both sides of the path
    const fern = (fx, fy, dir, len, ci) => { for (let i = 0; i < len; i++) { const x = fx + dir * i, y = fy - i; set(x, y, S.plant[ci]); if (i % 2) { set(x - dir, y, S.plant[ci + 1]); set(x + dir, y - 1, S.plant[ci + 1]); } } };
    [[12, 82, -1, 6, 1], [16, 90, -1, 7, 0], [9, 76, 1, 5, 2], [58, 80, 1, 6, 1], [55, 90, 1, 7, 0], [63, 74, -1, 5, 2], [21, 93, 1, 4, 2], [50, 93, -1, 4, 2]].forEach(a => fern(...a));
    // rocks / path joints
    [[13, 88], [14, 88], [13, 89], [59, 86], [60, 86]].forEach(([x, y]) => inside(x, y) && set(x, y, S.rock));
    if (S.joint) for (let y = 72; y < 94; y += 7) for (let x = 20; x < 52; x++) if (inside(x, y) && grid[y][x] && S.path.includes(grid[y][x])) set(x, y, S.joint);
    // paint to an offscreen canvas
    const c = document.createElement('canvas'); c.width = W * 5; c.height = H * 5; const g = c.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = grid[y][x] || S.ring[1]; g.fillRect(x * 5, y * 5, 5, 5); }
    return c;
  }
  startLoop() {
    const cv = this.cv; if (!cv) return;
    const id = this.loopId = (this.loopId || 0) + 1;
    const g = cv.getContext('2d'), P = 5, cx = 36, cy = 60, RI = 33;
    const who = this.state.who, speed = CONFIG.openingSpeed, C = CHAR[who], pal = CPAL[who], S = SCENE[who];
    const bg = this.buildScene(who);
    this.stopped = false; let fired = false;
    const inside = (x, y) => Math.hypot(x + .5 - cx, y + .5 - cy) <= RI;
    const px = (x, y, c) => { if (inside(x, y)) { g.fillStyle = c; g.fillRect(x * P, y * P, P, P); } };
    const tufts = [[10, 90], [14, 93], [18, 92], [24, 91], [48, 91], [54, 92], [58, 93], [62, 90], [8, 84], [64, 84]];
    const grass = now => tufts.forEach(([x, y], i) => { const s1 = Math.round(Math.sin(now / 420 + i * 1.3)), s2 = Math.round(Math.sin(now / 420 + i * 1.3 + .8) * 1.4); px(x, y, S.plant[1]); px(x + 1, y, S.plant[1]); px(x + s1, y - 1, S.plant[2]); px(x + 1 + s1, y - 1, S.plant[2]); px(x + s2, y - 2, S.plant[3]); px(x + s2, y - 3, S.plant[3]); });
    const drawChar = (gx, footY, pose, f, blink, smile, cam) => {
      let body = pose === 'sit' ? C.sit : C.stand;
      if (pose === 'walk') { const fr = [null, C.walkB, null, C.walkC][f % 4]; if (fr) body = body.slice(0, body.length - fr.length).concat(fr); }
      const rows = C.head.concat(body).map(r => [...r]);
      if (blink) Object.entries(C.blinkMap).forEach(([r, ch]) => C.eyeCols.forEach(c => rows[+r][c] = ch));
      if (smile) { const [mr, mc] = C.mouth; rows[mr - 1][mc - 1] = 'm'; rows[mr - 1][mc + 2] = 'm'; rows[mr][C.blush[0]] = 'B'; rows[mr][C.blush[1]] = 'B'; if (C.teeth) { rows[mr][mc - 1] = 'm'; rows[mr][mc + 2] = 'm'; rows[mr][mc] = 'E'; rows[mr][mc + 1] = 'E'; } }
      if (cam) CAM.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') rows[C.camRow + j][i] = ch; }));
      // draw at 1.5× (each sprite pixel → 1.5 scene cells) so the figure fills the tunnel like the photo
      const Z = 1.5, oy = footY - rows.length * Z + 1, ox = gx;
      g.save(); g.beginPath(); g.arc(cx * P, cy * P, RI * P, 0, Math.PI * 2); g.clip();
      rows.forEach((row, j) => row.forEach((ch, i) => { if (ch !== '.' && pal[ch]) { const x0 = ox + i * Z, y0 = oy + j * Z; g.fillStyle = pal[ch]; g.fillRect(Math.round(x0 * P), Math.round(y0 * P), Math.round((x0 + Z) * P) - Math.round(x0 * P), Math.round((y0 + Z) * P) - Math.round(y0 * P)); } }));
      g.restore();
    };
    const heart = (x, y) => ['.o.o.', 'ooooo', 'ooooo', '.ooo.', '..o..'].forEach((r, j) => [...r].forEach((ch, i) => ch === 'o' && px(x + i, y + j, '#d9705f')));
    const hearts = (gx, y, k) => [[gx - 5, y - 4], [gx + 24, y - 8], [gx + 8, y - 13]].forEach(([x, yy], i) => { if (i <= k) heart(x, yy); });
    const next = () => document.hidden ? setTimeout(tick, 40) : requestAnimationFrame(tick);
    const foot = 92, X = 24, tick = () => {
      if (this.stopped || this.loopId !== id) return;
      const ph = this.state.phase; if (ph !== 'idle' && ph !== 'opening') return;
      const now = performance.now();
      g.drawImage(bg, 0, 0); grass(now);
      if (ph === 'idle') { next(); return; }
      const t = (now - this.openT0) * speed;
      if (t < 2400) { const p = t / 2400, x = Math.round(70 - (70 - X) * p); drawChar(x, foot - (Math.floor(t / 180) % 2), 'walk', Math.floor(t / 180), false, false, false); }
      else if (t < 3000) drawChar(X, foot, 'stand', 0, t > 2700 && t < 2850, false, false);
      else if (t < 4200) drawChar(X, foot, 'sit', 0, t > 3600 && t < 3750, false, false);
      else if (t < 5300) { drawChar(X, foot, 'sit', 0, false, true, false); hearts(X, foot - 30, Math.floor((t - 4200) / 350)); }
      else {
        drawChar(X, foot, 'sit', 0, false, false, true);
        if (t >= 6100 && !fired) { fired = true; this.shutter(); this.setState({ flash: 1, shutter: true });
          setTimeout(() => this.setState({ flash: 0 }), 260);
          setTimeout(() => this.setState({ canvasOut: true, shutter: false }), 900 / speed);
          setTimeout(() => this.setState({ phase: 'invite' }), 1600 / speed); }
      }
      next();
    };
    tick();
  }

  renderVals() {
    const s = this.state, imgs = s.imgs || {}, isB = s.who === 'bride';
    const onTab = on => on ? { bg: 'var(--color-accent)', fg: 'var(--color-neutral-100)' } : { bg: 'transparent', fg: 'var(--color-neutral-800)' };
    const openSheet = key => () => this.setState({ sheet: key, letterFrom: s.who, squish: 0, typed: 0, wasNew: !s.found[key], found: { ...s.found, [key]: true } });
    const foundCount = Object.keys(s.found).length, allFound = foundCount === OBJ_DEFS.length;
    const firstUnfound = OBJ_DEFS.findIndex(([k]) => !s.found[k]);
    const objects = OBJ_DEFS.map(([k, label], i) => ({ key: k, label, img: imgs[k], open: openSheet(k), delay: (i * 90) + 'ms', opacity: s.seenRoom ? 1 : 0, transform: s.seenRoom ? 'translateY(0)' : 'translateY(-28px)', badge: s.found[k] ? 'scale(1)' : 'scale(0)', hint: (s.seenRoom && i === firstUnfound) ? 1 : 0 }));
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
    const bugamLines = ['…', '팡팡팡', '두두두', '(말랑)'];
    const reset = { seenRoom: false, seenPhotos: false, inviteIn: false, developed: false, canvasOut: false, sheet: null };
    return {
      isOpening: s.phase === 'opening', isInvite: s.phase === 'invite',
      isScene: s.phase === 'idle' || s.phase === 'opening', idleOpacity: s.phase === 'idle' ? 1 : 0,
      who: s.who, whoLabel: isB ? '신부 버전' : '신랑 버전', otherName: isB ? '승민' : '찬주',
      pageTransform: s.flipping ? 'rotateY(90deg)' : 'rotateY(0deg)',
      tapScene: () => { if (s.phase !== 'idle') return; this.ensureAudio(); this.openT0 = performance.now(); this.setState({ phase: 'opening', flash: 0, canvasOut: false }); },
      flip: () => { this.setState({ flipping: true }); setTimeout(() => this.setState({ who: isB ? 'groom' : 'bride', phase: 'idle', flipping: false, ...reset }), 450); },
      skip: e => { e.stopPropagation(); this.stopped = true; this.setState({ phase: 'invite' }); },
      replay: () => this.setState({ phase: 'idle', ...reset }),
      canvasRef: this.canvasRef, roomRef: this.roomRef, photosRef: this.photosRef,
      canvasTransform: s.canvasOut ? 'scale(1.15)' : 'scale(1)', canvasOpacity: s.canvasOut ? 0 : 1,
      flashOpacity: s.flash, shutterTextOpacity: s.shutter ? 1 : 0, shutterTextTransform: s.shutter ? 'translateY(0)' : 'translateY(10px)',
      inviteOpacity: s.inviteIn ? 1 : 0, developOpacity: s.developed ? 0 : 1,
      shotCaption: isB ? '승민이 찍은 사진' : '찬주가 찍은 사진',
      imgBugamPair: imgs.bugamPair, imgBugamBig: imgs.bugam,
      objects, photos, foundCount, allFound, objTotal: OBJ_DEFS.length, progressWidth: (foundCount / OBJ_DEFS.length * 100) + '%',
      speaker: dlg[0], typedText: dlg[1].slice(0, s.typed), newBadge: s.wasNew ? 'NEW' : '다시 보기',
      imgStation: imgs.station, imgTree: imgs.tree, imgVenue: imgs.venue, imgCouple: imgs.couple,
      mapStepLabel: (s.mapStep + 1) + ' / ' + MAP.length, mapTitle: mp[0], mapText: mp[1], coupleLeft: mp[2],
      bubbleLeft: s.mapStep >= 2 ? 'auto' : mp[2], bubbleRight: s.mapStep >= 2 ? '0' : 'auto', coupleAnim: s.walking ? 'bob .35s ease-in-out infinite' : 'none',
      mapBtn: s.mapStep === MAP.length - 1 ? '처음으로' : '다음으로 걷기',
      mapNext: () => { const n = (s.mapStep + 1) % MAP.length; this.setState({ mapStep: n, walking: true }); clearTimeout(this.walkT); this.walkT = setTimeout(() => this.setState({ walking: false }), 1100); },
      addrLabel: s.addrCopied ? '복사됨' : '주소 복사', copyAddr: () => { navigator.clipboard && navigator.clipboard.writeText(ADDR).catch(() => {}); this.setState({ addrCopied: true }); },
      sheetOpen: !!s.sheet, sheetImg: s.sheet ? imgs[s.sheet] : '', sheetTitle: titles[s.sheet] || '',
      closeSheet: () => this.setState({ sheet: null }), stop: e => e.stopPropagation(),
      isCam: s.sheet === 'camera', isCal: s.sheet === 'calendar', isPlate: s.sheet === 'plate', isLetter: s.sheet === 'letter', isMail: s.sheet === 'mailbox', isEnv: s.sheet === 'envelope', isBugam: s.sheet === 'bugam',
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
      squishBugam: () => this.setState({ squish: (s.squish + 1) % 4 }), bugamTransform: s.squish % 2 ? 'scale(1.15,.85)' : 'scale(1)', bugamLine: bugamLines[s.squish],
    };
  }

  render() {
    const v = this.renderVals();
    return html`
  <!-- ── SCENE: idle tunnel → tap → walk in & shoot ── -->
  ${v.isScene && html`
  <div onClick=${v.tapScene} style="height:100vh;height:100dvh;background:var(--color-neutral-900);position:relative;cursor:pointer;overflow:hidden;transition:transform .45s ease-in;transform:${v.pageTransform}">
    <canvas ref=${v.canvasRef} width="360" height="640" class="px" style="width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s ease,opacity .6s ease;transform:${v.canvasTransform};opacity:${v.canvasOpacity}"></canvas>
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
    <div style="position:absolute;left:0;right:0;top:12%;text-align:center;font-family:var(--font-px);font-size:34px;color:var(--color-neutral-900);pointer-events:none;transition:opacity .3s,transform .3s;opacity:${v.shutterTextOpacity};transform:${v.shutterTextTransform}">찰칵</div>
    ${v.isOpening && html`
      <button class="ghost" onClick=${v.skip} style="position:absolute;right:16px;bottom:24px;border:1px solid var(--color-neutral-700);background:transparent;color:var(--color-neutral-900);border-radius:999px;padding:8px 14px;font-family:var(--font-px);font-size:12px;cursor:pointer">건너뛰기</button>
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
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-4) var(--space-2);margin-top:var(--space-4)">
        ${v.objects.map(o => html`
          <button key=${o.key} class="obj" onClick=${o.open} style="border:0;background:transparent;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 0;border-radius:var(--radius-md);transition:transform .5s cubic-bezier(.2,.9,.3,1.3),opacity .5s ease;transition-delay:${o.delay};opacity:${o.opacity};transform:${o.transform}">
            <span style="width:100%;aspect-ratio:1;display:flex;align-items:flex-end;justify-content:center;background:var(--color-neutral-100);border-radius:var(--radius-md);padding:8px;box-shadow:var(--shadow-sm);position:relative">
              <img class="px" src=${o.img} alt="" style="width:100%;height:100%;object-fit:contain" />
              <span style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:999px;background:var(--color-accent-2);color:var(--color-neutral-100);display:flex;align-items:center;justify-content:center;font-family:var(--font-px);font-size:12px;transition:transform .3s cubic-bezier(.3,1.6,.5,1);transform:${o.badge}">✓</span>
              <span style="position:absolute;top:-4px;left:-4px;font-family:var(--font-px);font-size:14px;color:var(--color-accent);animation:bob 1.2s ease-in-out infinite;opacity:${o.hint}">!</span>
            </span>
            <span style="font-family:var(--font-px);font-size:11px;color:var(--color-neutral-800)">${o.label}</span>
          </button>
        `)}
      </div>
      ${v.allFound && html`
        <div style="margin-top:var(--space-6);background:var(--color-neutral-100);border-radius:var(--radius-md);padding:var(--space-4);box-shadow:var(--shadow-md);display:flex;align-items:center;gap:12px">
          <img class="px" src=${v.imgBugamPair} alt="" style="width:72px;height:auto" />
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
      <div style="position:relative;height:190px;margin-top:var(--space-4)">
        <div style="position:absolute;left:6%;right:6%;top:132px;height:8px;border-radius:999px;background:repeating-linear-gradient(90deg,var(--color-neutral-100) 0 10px,transparent 10px 18px)"></div>
        <img class="px" src=${v.imgStation} alt="" style="position:absolute;left:3%;top:86px;width:52px;height:auto" />
        <img class="px" src=${v.imgTree} alt="" style="position:absolute;left:36%;top:80px;width:34px;height:auto" />
        <img class="px" src=${v.imgTree} alt="" style="position:absolute;left:58%;top:90px;width:28px;height:auto" />
        <img class="px" src=${v.imgVenue} alt="" style="position:absolute;right:2%;top:52px;width:76px;height:auto" />
        <img class="px" src=${v.imgCouple} alt="" style="position:absolute;top:82px;width:64px;height:auto;transition:left 1.1s cubic-bezier(.4,0,.2,1);left:${v.coupleLeft};animation:${v.coupleAnim}" />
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
      <img class="px" src=${v.imgBugamPair} alt="" style="width:132px;height:auto" />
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
        <img class="px" src=${v.sheetImg} alt="" style="width:48px;height:48px;object-fit:contain" />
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

      ${v.isBugam && html`
        <div style="margin:var(--space-4) 0;display:flex;justify-content:center">
          <button onClick=${v.squishBugam} style="border:0;background:transparent;cursor:pointer;transition:transform .25s cubic-bezier(.3,1.6,.5,1);transform:${v.bugamTransform}"><img class="px" src=${v.imgBugamBig} alt="" style="width:150px;height:auto" /></button>
        </div>
        <p style="margin:0;text-align:center;font-family:var(--font-px);font-size:13px;color:var(--color-neutral-700)">${v.bugamLine}</p>
        <p style="margin:var(--space-4) 0 0;font-size:14px;line-height:1.7;color:var(--color-neutral-800)">두 사람이 함께 좋아하는 부감이. 도트로 다시 그려 두었습니다. 눌러 보세요.</p>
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
