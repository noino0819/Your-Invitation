import { html, render, Component } from 'https://cdn.jsdelivr.net/npm/htm@3.1.1/preact/standalone.module.js';

// 두 사람 전용 (album.html#열쇠): 하객이 보낸 사진을 한 장씩 넘기며 고른다. 오른쪽으로 밀면 고르기, 왼쪽으로 밀면 빼기.
// 열쇠 = 우체통(?host)과 같은 HOST_KEY, 서버는 api/photos.js. 주소의 # 뒤는 서버로 가지 않는다
const TABS = [['new', '새 사진'], ['keep', '고른 사진'], ['drop', '뺀 사진']];
const FAR = 90; // 이만큼(px) 밀면 넘어간다
const thumb = url => url.replace('/upload/', '/upload/c_fill,w_240,h_240,q_auto/'); // ponytail: 작은 그림 한 장 = Cloudinary 변환 1 번 (1,000 번에 1 크레딧), 처음 볼 때만 든다
const by = p => `${p.name || '이름 없음'} · ${new Date(p.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;

class Album extends Component {
  state = { key: decodeURIComponent(location.hash.slice(1)), photos: null, used: null, full: false, tab: 'new', dx: 0, fly: false, big: null, busy: '', err: '' };
  componentDidMount() {
    if (this.state.key) this.load();
    addEventListener('keydown', e => {
      const s = this.state;
      if (e.key === 'Escape') this.setState({ big: null });
      if (!s.photos || s.tab !== 'new' || s.big) return;
      if (e.key === 'ArrowRight') this.swipe('keep'); else if (e.key === 'ArrowLeft') this.swipe('drop'); else if (e.key === 'Backspace') this.undo();
    });
  }
  api(body, cursor) {
    return fetch('/api/photos' + (cursor ? '?cursor=' + encodeURIComponent(cursor) : ''), { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: { 'x-host-key': this.state.key, ...(body && { 'Content-Type': 'application/json' }) } })
      .then(r => r.ok ? r.json() : Promise.reject(r.status));
  }
  async load() {
    this.setState({ err: '', busy: '불러오는 중…' });
    try {
      const first = await this.api(), photos = [...first.photos];
      for (let page = first; page.next;) { page = await this.api(null, page.next); photos.push(...page.photos); }
      photos.sort((a, b) => a.at < b.at ? -1 : 1); // 먼저 온 사진부터 넘긴다
      this.setState({ photos, used: first.used, full: first.full });
    } catch (e) {
      this.setState({ err: e === 401 ? '열쇠가 맞지 않아요.' : e === 503 ? '사진 저장소 설정(CLOUDINARY_URL)을 읽지 못했어요. Vercel 에 넣은 값을 확인해 주세요.' : '불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.' });
    }
    this.setState({ busy: '' });
  }
  // 화면에서 먼저 옮기고 서버에 알린다. 서버가 받지 못하면 제자리로 돌린다
  move(ids, state) {
    const was = new Map(this.state.photos.filter(p => ids.includes(p.id)).map(p => [p.id, p.state]));
    const put = to => this.setState(s => ({ photos: s.photos.map(p => was.has(p.id) ? { ...p, state: to(p) } : p) }));
    put(() => state);
    this.api({ ids, state }).catch(() => { put(p => was.get(p.id)); this.setState({ err: '저장하지 못했어요. 다시 해 주세요.' }); });
  }
  swipe(state) {
    const top = this.state.photos.find(p => p.state === 'new');
    if (!top || this.state.fly) return;
    this.setState({ dx: state === 'keep' ? 500 : -500, fly: true, err: '' }); // 사진이 날아간 뒤에 옮긴다
    setTimeout(() => { this.last = top.id; this.move([top.id], state); this.setState({ dx: 0, fly: false }); }, 200);
  }
  undo() { if (this.last) { this.move([this.last], 'new'); this.last = null; } }
  down = e => { if (this.state.fly) return; this.x0 = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
  drag = e => this.x0 != null && this.setState({ dx: e.clientX - this.x0 });
  up = () => {
    if (this.x0 == null) return;
    const dx = this.state.dx; this.x0 = null;
    Math.abs(dx) > FAR ? this.swipe(dx > 0 ? 'keep' : 'drop') : this.setState({ dx: 0 });
  };
  async purge(n) {
    if (!confirm(`뺀 사진 ${n}장을 완전히 지울까요? 되돌릴 수 없어요.`)) return;
    this.setState({ busy: '지우는 중…', err: '' });
    try { for (let i = 0; i < 20 && (await this.api({ purge: true })).more; i++); } catch (e) { this.setState({ err: '지우지 못했어요. 잠시 뒤 다시 눌러 주세요.' }); }
    await this.load();
  }
  // ponytail: 한꺼번에 받기는 폴더에 쓸 수 있는 브라우저(컴퓨터의 크롬·엣지)에서만. 휴대폰에서는 한 장씩 길게 눌러 저장한다
  async saveAll(list) {
    try {
      const dir = await showDirectoryPicker({ mode: 'readwrite' });
      for (const [i, p] of list.entries()) {
        this.setState({ busy: `받는 중 ${i + 1} / ${list.length}`, err: '' });
        const r = await fetch(p.url);
        if (!r.ok) throw r.status;
        const w = await (await dir.getFileHandle(`${String(i + 1).padStart(4, '0')} ${(p.name || '하객').replace(/[\\/:*?"<>|.]/g, '')}.jpg`, { create: true })).createWritable();
        await w.write(await r.blob()); await w.close();
      }
    } catch (e) { if (e.name !== 'AbortError') this.setState({ err: '받지 못한 사진이 있어요. 다시 눌러 주세요.' }); }
    this.setState({ busy: '' });
  }

  render(_, s) {
    if (!s.photos) return html`
  <div class="sheet">
    <header><small>FOR THE TWO</small><h1>하객 사진 열기</h1><p>두 사람만 아는 열쇠를 넣어 주세요.</p></header>
    <form class="row" onSubmit=${e => { e.preventDefault(); this.load(); }}>
      <input type="password" value=${s.key} onInput=${e => this.setState({ key: e.target.value })} placeholder="열쇠" aria-label="열쇠" />
      <button class="chip" disabled=${!!s.busy}>${s.busy || '열기'}</button>
    </form>
    ${s.err && html`<p class="note">${s.err}</p>`}
  </div>`;
    const of = st => s.photos.filter(p => p.state === st), list = of(s.tab), [top, next] = of('new'), big = s.photos.find(p => p.id === s.big);
    return html`
  <div class="sheet">
    <header><small>FOR THE TWO</small><h1>하객 사진</h1><p>받은 사진 ${s.photos.length}장${s.used != null && ` · 저장 공간 ${Math.round(s.used)}% 사용`}</p></header>
    ${s.full && html`<p class="note">저장 공간이 차서 하객이 사진을 더 보낼 수 없어요. '뺀 사진'을 비우면 다시 받을 수 있어요.</p>`}
    <div class="tabs">${TABS.map(([st, label]) => html`<button key=${st} class=${s.tab === st ? 'on' : ''} onClick=${() => this.setState({ tab: st })}>${label} ${of(st).length}</button>`)}</div>
    ${s.err && html`<p class="note">${s.err}</p>`}
    ${s.tab === 'new' ? html`
      <div class="deck">
        ${next && html`<div key=${next.id} class="card under"><img src=${next.url} alt="" /></div>`}
        ${top ? html`
          <div key=${top.id} class="card" style="transform:translateX(${s.dx}px) rotate(${s.dx / 24}deg);${this.x0 != null ? 'transition:none' : ''}"
            onPointerDown=${this.down} onPointerMove=${this.drag} onPointerUp=${this.up} onPointerCancel=${this.up}>
            <img src=${top.url} alt=${by(top) + ' 사진'} draggable=${false} />
            <span class="by">${by(top)}</span>
            <span class="stamp keep" style="opacity:${s.dx / FAR}">고르기</span>
            <span class="stamp drop" style="opacity:${-s.dx / FAR}">빼기</span>
          </div>` : html`<p class="legend">${s.photos.length ? '새 사진을 모두 봤어요.' : '아직 받은 사진이 없어요.'}</p>`}
      </div>
      <div class="btns">
        <button class="btn" disabled=${!top} onClick=${() => this.swipe('drop')}>← 빼기</button>
        <button class="btn" disabled=${!this.last} onClick=${() => this.undo()}>되돌리기</button>
        <button class="btn go" disabled=${!top} onClick=${() => this.swipe('keep')}>고르기 →</button>
      </div>
      <p class="legend">사진을 오른쪽으로 밀면 고르고, 왼쪽으로 밀면 빼요. 뺀 사진은 지우기 전까지 남아 있어요.</p>` : html`
      <div class="thumbs">${list.map(p => html`<button key=${p.id} aria-label=${by(p) + ' 사진 크게 보기'} onClick=${() => this.setState({ big: p.id })}><img loading="lazy" src=${thumb(p.url)} alt="" /></button>`)}</div>
      ${!list.length && html`<p class="legend">${s.tab === 'keep' ? '아직 고른 사진이 없어요.' : '뺀 사진이 없어요.'}</p>`}
      ${s.tab === 'keep' && list.length > 0 && (window.showDirectoryPicker
        ? html`<button class="btn" disabled=${!!s.busy} onClick=${() => this.saveAll(list)}>${s.busy || `고른 사진 ${list.length}장 폴더에 받기`}</button>`
        : html`<p class="legend">사진을 누르면 크게 보이고, 길게 눌러 저장할 수 있어요. 한꺼번에 받으려면 컴퓨터의 크롬에서 이 주소를 열어 주세요.</p>`)}
      ${s.tab === 'drop' && list.length > 0 && html`<button class="btn" disabled=${!!s.busy} onClick=${() => this.purge(list.length)}>${s.busy || `뺀 사진 ${list.length}장 완전히 지우기`}</button>`}`}
    <footer>
      <button onClick=${() => this.load()}>새로 고침</button>
      <a href=${'./?host#' + encodeURIComponent(s.key)}>우체통 보기</a>
    </footer>
  </div>
  ${big && html`
    <div class="dim" onClick=${() => this.setState({ big: null })}>
      <article class="print" role="dialog" aria-modal="true" aria-label=${by(big)} onClick=${e => e.stopPropagation()}>
        <img src=${big.url} alt=${by(big) + ' 사진'} style="width:100%" />
        <div class="no">${by(big)}</div>
        <div class="btns">${TABS.map(([st, label]) => st !== big.state && html`<button key=${st} class="btn" onClick=${() => { this.move([big.id], st); this.setState({ big: null }); }}>${label}으로</button>`)}</div>
        <button class="btn go" onClick=${() => this.setState({ big: null })}>닫기</button>
      </article>
    </div>`}`;
  }
}

render(html`<${Album} />`, document.getElementById('app'));
