import { html, Component } from 'https://cdn.jsdelivr.net/npm/htm@3.1.1/preact/standalone.module.js';

// 하객이 찍은 사진 보내기 = 처음에 받은 카메라를 돌려주기: 마지막 컷의 인화지 안에 놓인다. 고른 사진이 다 가면 onSent(장수) 를 부르고,
// app.js 가 카메라를 돌려주는 장면으로 잇는다. props: name 이름 칸의 처음 값 · sent 이번 방문에 이미 보낸 장수. 사진은 이 브라우저에서 줄인 뒤, api/photos.js 가 준 표로
// Cloudinary 에 바로 올라간다 (표 한 장 = 사진 한 장). 받은 사진은 두 사람만 album.html 에서 본다.
const EDGE = 2400, QUALITY = 0.85; // 긴 변 px · JPEG 품질: 12 MB 원본이 0.7 MB 쯤 된다. 화면과 A4 인화까지는 충분하다
const MOST = 30; // 한 번에 보내는 장수 (api/photos.js 의 MOST 와 같다)

// 다시 그려 저장하므로 찍은 위치 같은 EXIF 도 함께 빠진다. 브라우저가 못 여는 파일은 여기서 던진다
const shrink = async file => {
  const img = new Image(); img.src = URL.createObjectURL(file);
  try {
    await img.decode();
    const k = Math.min(1, EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('toBlob')), 'image/jpeg', QUALITY));
  } finally { URL.revokeObjectURL(img.src); }
};

export class Send extends Component {
  state = { name: this.props.name || '', busy: false, done: 0, of: 0, sent: 0, note: '' };
  async send(picked) {
    const files = picked.slice(0, MOST);
    if (!files.length || this.state.busy) return;
    this.setState({ busy: true, done: 0, of: files.length, note: '' });
    try {
      const r = await fetch('/api/photos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ n: files.length, name: this.state.name }) });
      if (!r.ok) throw r.status;
      const { to, tickets } = await r.json();
      let ok = 0;
      for (const [i, file] of files.entries()) {
        try {
          const form = new FormData();
          for (const k in tickets[i]) form.append(k, tickets[i][k]);
          form.append('file', await shrink(file));
          if ((await fetch(to, { method: 'POST', body: form })).ok) ok++;
        } catch (e) {} // 이 한 장만 건너뛴다
        this.setState({ done: i + 1 });
      }
      const left = picked.length - ok;
      const sent = this.state.sent + ok; // 이 인화지를 연 뒤로 보낸 장수
      if (ok && !left && this.props.onSent) this.t = setTimeout(() => this.props.onSent(sent), 1200); // "N장을 보냈어요"를 읽을 틈을 주고 넘어간다. 못 보낸 사진이 있으면 여기 남는다
      this.setState(s => ({ sent: s.sent + ok, note: left ? `${left}장은 보내지 못했어요. 그 사진만 다시 골라 보내 주세요.${picked.length > MOST ? ` (한 번에 ${MOST}장까지)` : ''}` : '' }));
    } catch (e) {
      this.setState({ note: e === 507 ? '필름이 가득 찼어요. 두 사람이 사진을 정리하면 다시 보낼 수 있어요.' : '지금은 보낼 수 없어요. 잠시 뒤 다시 눌러 주세요.' });
    }
    this.setState({ busy: false });
  }
  componentWillUnmount() { clearTimeout(this.t); }
  render(p, s) {
    return html`
      <p>그날 찍은 사진을 담아 카메라를 두 사람에게 돌려주세요. 보낸 사진은 두 사람만 볼 수 있어요.</p>
      <div class="row"><input value=${s.name} onInput=${e => this.setState({ name: e.target.value })} placeholder="보내는 분 이름" aria-label="보내는 분 이름" maxlength="30" autocomplete="name" /></div>
      <input ref=${el => this.pick = el} type="file" accept="image/*" multiple hidden onChange=${e => { const picked = [...e.target.files]; e.target.value = ''; this.send(picked); }} />
      <button class="btn" disabled=${s.busy} onClick=${() => this.pick.click()}>${s.busy ? `보내는 중 ${s.done} / ${s.of}` : s.sent || p.sent ? '사진 더 보내기' : '사진 골라 카메라 돌려주기'}</button>
      ${s.sent > 0 && html`<p class="note">${s.sent}장을 보냈어요. 고맙습니다 !</p>`}
      ${s.note && html`<p class="note">${s.note}</p>`}
      <small style="margin-top:8px">한 번에 ${MOST}장까지 · 사진은 긴 변 ${EDGE}px 로 줄여서 보내요</small>`;
  }
}
