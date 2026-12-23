# 필름 한 롤 청첩장

화면 전체가 카메라 뷰파인더인 도트 청첩장입니다. 셔터를 눌러 12컷을 찍으면 컷마다 인화지가 나오고, 날짜·오시는 길·참석 답장이 그 인화지에 적혀 있습니다. 다 찍으면 밀착 인화 한 장이 남습니다.

이 저장소에 든 청첩장은 **예시**입니다. 윤하늘·강바다와 도트웨딩홀은 지어낸 이름이고, 주소와 계좌도 실제가 아닙니다. 두 사람의 생김새와 방, 글을 바꿔 자기 청첩장으로 만드는 방법은 [내 청첩장으로 만들기](#내-청첩장으로-만들기)에 있습니다.

같은 청첩장이 두 버전으로 열립니다. `/?v=bride` 는 신부 자리의 사람이 카메라를 건네주고 참석 답장이 신부측으로 골라져 있으며, `/?v=groom` 은 그 반대입니다. `v` 없이 열면 설정의 `first` 쪽으로 시작하고 어느 쪽 하객인지는 답장할 때 묻습니다.

## 한 롤이 흘러가는 순서

### 1. 정원 — 카메라를 건네받습니다

화면을 누르면 한 사람이 걸어 들어와 카메라를 듭니다. 첫 컷을 찍고 **카메라 받기**를 누르면 하객의 손이 뻗어 나가 그 카메라를 건네받고, 남은 11컷은 하객이 찍습니다.

<table>
<tr>
<td><img src="docs/shot-opening.png" width="360" alt="첫 화면: 정원과 이름표"></td>
<td><img src="docs/shot-give.png" width="360" alt="손을 뻗어 카메라를 받는 순간"></td>
</tr>
<tr><td align="center">첫 화면</td><td align="center">카메라를 받는 순간</td></tr>
<tr>
<td align="center"><img src="docs/give-bride.gif" width="240" alt="신부 자리의 사람이 카메라를 건네는 장면"></td>
<td align="center"><img src="docs/give-groom.gif" width="240" alt="신랑 자리의 사람이 카메라를 건네는 장면"></td>
</tr>
<tr><td align="center"><code>?v=bride</code></td><td align="center"><code>?v=groom</code></td></tr>
</table>

### 2. 두 사람의 방 — 컷마다 다른 장면

방 안의 물건마다 한 컷입니다. 초점을 옮기면 두 사람이 그 물건으로 하는 일이 뷰파인더에 나오고, 그 장면이 그대로 찍힙니다. 아래 동그란 셔터를 누르거나 다른 물건을 눌러 초점을 옮깁니다.

<table>
<tr>
<td><img src="docs/shot-room.png" width="360" alt="방 뷰파인더: 달력 컷"></td>
<td><img src="docs/shot-room-letter.png" width="360" alt="방 뷰파인더: 편지 컷"></td>
</tr>
</table>

<table>
<tr>
<td align="center"><img src="docs/room-calendar.gif" width="368" alt="달력을 가리키는 두 사람"><br>달력</td>
<td align="center"><img src="docs/room-camera.gif" width="368" alt="함께 커피를 내리는 두 사람"><br>취미 (예시는 커피)</td>
</tr>
<tr>
<td align="center"><img src="docs/room-letter.gif" width="368" alt="편지를 쓰는 두 사람"><br>편지</td>
<td align="center"><img src="docs/room-plate.gif" width="368" alt="식탁에서 밥을 먹는 두 사람"><br>식탁</td>
</tr>
<tr>
<td align="center"><img src="docs/room-mailbox.gif" width="368" alt="우체통에 편지를 넣는 두 사람"><br>우체통</td>
<td align="center"><img src="docs/room-envelope.gif" width="368" alt="봉투를 든 두 사람"><br>축의금 봉투</td>
</tr>
</table>

### 3. 인화지 — 찍으면 내용이 나옵니다

셔터를 누르면 방금 찍은 사진이 인화되고, 그 아래에 그 컷이 전하는 내용이 적혀 있습니다.

<table>
<tr>
<td><img src="docs/shot-print-calendar.png" width="360" alt="달력 인화지: D-day 와 캘린더 저장"></td>
<td><img src="docs/shot-print-mailbox.png" width="360" alt="우체통 인화지: 참석 답장"></td>
</tr>
<tr><td align="center">달력 · 내 캘린더에 저장</td><td align="center">우체통 · 참석 알리기</td></tr>
</table>

| 컷 | 인화지에 적힌 것 |
| --- | --- |
| 달력 | D-day, 예식이 있는 달의 달력, **구글 캘린더**에 일정 만들기와 **삼성·애플 캘린더**용 `wedding.ics` |
| 취미 · 두 사람 | 두 사람의 사진 |
| 편지 | 서로에게 쓴 편지 두 통 |
| 식탁 | 식사 안내와 두 사람의 음식 취향 |
| 우체통 | 참석 여부·이름·인원을 보내는 답장, 신랑·신부에게 **전화 걸기** (번호가 등록된 쪽만) |
| 축의금 봉투 | 마음 전하실 곳, 계좌 **복사** |

### 4. 오시는 길 — 걸어가면 꽃이 핍니다

역에서 건물 입구, 엘리베이터, 예식장까지 네 컷입니다. 컷을 넘기면 두 사람이 다음 장소로 걸어가고, 지나온 길에 꽃이 핍니다. 마지막 장소에서는 예식 옷으로 바뀝니다.

<p align="center"><img src="docs/road.gif" width="368" alt="역에서 예식장 건물까지 가는 길"></p>

<table>
<tr>
<td><img src="docs/shot-road.png" width="360" alt="길 뷰파인더: 건물 앞"></td>
<td><img src="docs/shot-road-hall.png" width="360" alt="길 뷰파인더: 예식장, 예식 옷"></td>
</tr>
<tr>
<td><img src="docs/shot-print-lift.png" width="360" alt="엘리베이터 인화지: 주차 안내"></td>
<td><img src="docs/shot-print-last.png" width="360" alt="마지막 컷 인화지: 사진 보내기"></td>
</tr>
<tr><td align="center">주차 안내</td><td align="center">마지막 컷 · 사진 보내기</td></tr>
</table>

### 5. 마지막 한 컷과 밀착 인화

열두 번째 컷은 비워 둡니다. 예식 날 예식장에서 찍는 컷이고, 그 인화지에서 하객이 그날 찍은 사진을 두 사람에게 보낼 수 있습니다. 밀착 인화는 찍은 컷을 한 장에 모은 페이지로, 바쁜 하객이 날짜·지도·참석·마음 전하실 곳을 바로 찾는 곳이기도 합니다.

<p align="center"><img src="docs/shot-sheet.png" width="360" alt="밀착 인화"></p>

## 하객이 할 수 있는 것

- **캘린더 저장** — 구글 캘린더 일정 만들기, 삼성·애플 캘린더는 `wedding.ics`
- **지도 앱 · 주소 복사** — 네이버 지도에서 예식장 열기
- **참석 알리기** — 신부측/신랑측, 참석/불참, 이름, 인원(1~10명)
- **전화 걸기** — 휴대폰에서 누르면 번호가 입력된 채로 전화 앱이 열립니다
- **마음 전하실 곳** — 계좌 복사
- **사진 보내기** — 한 번에 30장까지. 사진은 보내기 전에 휴대폰에서 긴 변 2400px 로 줄이고, 찍은 위치 같은 정보는 빠집니다

## 두 사람 전용 페이지

열쇠가 붙은 주소로만 열립니다. 열쇠는 주소의 `#` 뒤에 있어 접속 주소 기록에 남지 않습니다. 아래 화면은 예시 자료로 찍은 것입니다.

<table>
<tr>
<td><img src="docs/shot-host-rsvp.png" width="360" alt="우체통: 참석 답장 목록 (예시 자료)"></td>
<td><img src="docs/shot-host-album.png" width="360" alt="하객 사진 고르기: 사진을 오른쪽으로 밀어 고르는 중 (예시 자료)"></td>
</tr>
<tr><td align="center">우체통 · 참석 답장</td><td align="center">하객 사진 고르기</td></tr>
</table>

- **우체통** (`/?host#열쇠`) — 답장 수와 오시는 인원을 신부측·신랑측으로 나눠 봅니다
- **하객 사진** (`/album.html#열쇠`) — 받은 사진을 한 장씩 넘기며 오른쪽으로 밀면 고르기, 왼쪽으로 밀면 빼기. 고른 사진은 컴퓨터의 크롬에서 폴더로 한꺼번에 받을 수 있고, 뺀 사진은 지우기 전까지 남아 있습니다

## 주소

| 주소 | 열리는 것 |
| --- | --- |
| `/?v=bride` | 신부 자리 버전 (신부측 하객용) |
| `/?v=groom` | 신랑 자리 버전 (신랑측 하객용) |
| `/` | 설정의 `first` 쪽 버전으로 시작, 어느 쪽 하객인지는 답장할 때 묻습니다 |
| `/?send` | 사진 보내기가 바로 열립니다 (예식장에 붙여 둘 주소) |
| `/?host#열쇠` | 두 사람 전용: 참석 답장 |
| `/album.html#열쇠` | 두 사람 전용: 하객 사진 |

하객에게 보낼 QR 은 자기 주소로 만들어 씁니다. 열쇠가 든 두 사람 전용 QR 을 `qr/host-*.png` 로 두면 저장소와 배포에 올라가지 않습니다.

## 내 청첩장으로 만들기

이 저장소를 받아서 두 사람의 생김새와 방을 고르고 글을 채우면 자기 청첩장이 됩니다. 고르는 화면(스튜디오)이 들어 있고, 고른 대로 도트 그림을 전부 다시 그려 줍니다.

<p align="center"><img src="docs/studio.png" width="720" alt="스튜디오: 왼쪽에서 생김새를 고르면 오른쪽에 바로 그려진다"></p>

Node 22 이상, git, 크롬(또는 엣지)이 있으면 됩니다. 설치할 패키지는 없습니다.

가장 쉬운 길은 AI 코딩 도구(Claude Code, Codex, Cursor 등)에 맡기는 것입니다. 빈 폴더에서 도구를 열고 이렇게 말하면, 필요한 것을 물어본 뒤 설정을 채우고 그림을 굽고 배포까지 합니다. 도구가 따르는 순서는 [AGENTS.md](AGENTS.md) 에 있습니다.

```
https://github.com/noino0819/Your-Invitation 을 받아서, AGENTS.md 대로 내 청첩장을 만들어 줘.
```

직접 하려면:

```sh
git clone <이 저장소를 받은 주소> my-invitation && cd my-invitation
node studio/serve.mjs           # → http://127.0.0.1:4173/studio/ 를 크롬에서 엽니다
```

처음 한 번은 그림 엔진([Pixelcore](https://github.com/xikhar/pixelcore), MIT)을 받아 `art/engine/` 에 둡니다.

| 탭 | 하는 일 |
| --- | --- |
| **두 사람** | 두 자리 각각의 체형, 피부, 머리 모양과 색, 안경, 볼터치, 윗옷·아래옷과 색, 신발, 예복(드레스·정장) |
| **방** | 선반 위의 취미(카메라·게임·커피·책·기타)와 그 컷에서 두 사람이 하는 일, 함께 사는 고양이·강아지, 벽·널판·커튼·러그의 색 |
| **글** | 호칭과 이름, 날짜와 장소, 인화지마다의 글, 편지, 입맛, 계좌, 주차 안내, 전화번호. 「이름·편지·계좌·장소 비우기」로 예시의 글을 한 번에 지울 수 있습니다 |
| **사진** | 인화지에 걸 두 사람 사진 여덟 칸. 없는 칸은 도트 그림이나 빈 칸으로 나옵니다 |
| **마무리** | 「저장하고 굽기」: 설정을 적고, 바뀐 것에 닿는 그림만 다시 그립니다. 전부 굽는 데 1~2분쯤 걸립니다 |

<table>
<tr>
<td align="center"><img src="docs/custom-looks.png" width="420" alt="생김새를 달리한 네 사람: 정면, 반측면, 걷기, 인사, 예복"><br>생김새</td>
<td align="center"><img src="docs/custom-rooms.png" width="368" alt="색과 취미, 동물을 달리한 방 네 개"><br>방</td>
</tr>
</table>

미리보기는 고르는 대로 바로 그려지고, 청첩장에는 「저장하고 굽기」를 눌러야 들어갑니다. 달력은 예식 날짜의 그 달이 그려지고 그날에 동그라미가 쳐집니다. 신부·신랑은 자리 이름일 뿐이라 호칭도 옷도 어느 쪽이든 고를 수 있고, 드레스를 입은 쪽이 부케를 듭니다.

### 저장되는 곳

- **`invitation.config.js`** — 이름, 날짜, 장소, 글, 두 사람의 생김새, 방. 청첩장(`app.js`)과 그림 장면(`art/`)이 모두 이 파일 하나를 읽습니다. 손으로 고쳐도 되고, 생김새·방·날짜를 손으로 바꿨다면 `node studio/bake.mjs` 로 그림을 다시 굽습니다
- **`assets/`** — 다시 그린 그림. 장면을 프레임마다 돌려 그대로 읽어 온 것이라 색이 섞이지 않습니다 (GIF · PNG 무손실)
- **`wedding.ics` · `index.html` · `og.png`** — 이름과 날짜를 한 번 더 적는 캘린더 파일, 페이지 제목, 공유 미리보기 그림
- **`private.js`** — 전화번호 (저장소에는 올리지 않고 배포에만 들어갑니다). 없는 쪽은 전화 버튼이 나오지 않습니다
- **`assets/photos/<칸>.jpg`** — 두 사람 사진 (저장소에는 올리지 않습니다). `shot-bride` · `shot-groom` 은 첫 컷의 인화지, `ph-1` · `ph-2` 는 '두 사람' 컷(3:4), `cam-1` ~ `cam-4` 는 취미 컷(4:3). 예시에 걸린 사진은 `assets/sample/` 의 무료 사진이고(출처는 그 폴더의 `CREDITS.md`), 자기 사진을 하나라도 넣으면 모두 빠집니다. 사진 없이 가려면 설정의 `samplePhotos` 줄을 지웁니다

`node studio/check.mjs` 는 저장소의 설정으로 글 파일을 다시 만들었을 때 지금 것과 같은지 확인합니다.

### 내 주소로 올리기

1. 아래 「실행과 배포」대로 Vercel 에 올리고, 받은 주소를 스튜디오 「글 → 날짜와 장소」의 배포 주소에 적은 뒤 다시 저장합니다 (공유 미리보기 그림의 주소가 됩니다)
2. 참석 답장과 하객 사진을 받으려면 아래 표의 환경 변수를 자기 것으로 넣습니다. 받지 않을 것은 `invitation.config.js` 에 `"rsvp": false` · `"guestPhotos": false` 를 적어 그 칸을 끕니다 (켜 둔 채 환경 변수가 없으면 하객이 누를 때 실패합니다)
3. 하객에게는 `/?v=bride` · `/?v=groom` 주소를 보냅니다 (QR 로 만들어 보내도 됩니다)
4. 사진과 전화번호는 저장소에 올라가지 않으므로, Vercel 에 저장소를 연결해 자동 배포하는 대신 그 파일이 있는 폴더에서 `vercel deploy --prod` 로 올립니다

새 머리 모양이나 옷, 방의 물건을 더 그리고 싶다면 `art/people/people.js`(인물)와 `art/room/main.js` · `art/room/options.js`(방)에 선택지를 더하면 스튜디오에 그대로 나옵니다.

## 실행과 배포

빌드 단계가 없는 정적 페이지와 서버 함수 두 개입니다.

```sh
node studio/serve.mjs           # 화면과 스튜디오를 볼 때 (python3 -m http.server 8000 으로도 화면은 열립니다)
vercel dev                      # 참석 답장·사진 보내기까지 볼 때
node check-rsvp.cjs             # api/rsvp.js 확인
node check-photos.cjs           # api/photos.js 확인
vercel deploy --prod            # 지금 폴더를 그대로 배포 (.vercelignore 가 뺄 것을 정합니다)
```

| 환경 변수 | 쓰는 곳 |
| --- | --- |
| `KV_REST_API_URL` · `KV_REST_API_TOKEN` | 참석 답장 저장. Vercel 프로젝트에 Upstash for Redis 를 연결하면 들어옵니다 |
| `HOST_KEY` | 두 사람 전용 페이지의 열쇠 |
| `CLOUDINARY_URL` | 하객 사진 저장. `cloudinary://<api_key>:<api_secret>@<cloud_name>` 모양. 무료 한도의 80 % 를 쓰면 사진 받기를 멈춥니다 |

## 폴더

| 경로 | 내용 |
| --- | --- |
| `index.html` · `app.js` · `styles.css` | 청첩장 |
| `invitation.config.js` | 이 청첩장의 내용: 이름·날짜·글, 두 사람의 생김새, 방 |
| `AGENTS.md` | AI 코딩 도구가 이 저장소로 새 청첩장을 만들 때 따르는 순서 |
| `studio/` | 그 설정을 고르고 그림을 다시 굽는 화면 (배포에는 올라가지 않습니다) |
| `send.js` | 사진 보내기 |
| `album.html` · `album.js` | 두 사람 전용: 하객 사진 고르기 |
| `api/rsvp.js` · `api/photos.js` | 참석 답장, 하객 사진 서버 함수 |
| `assets/` | 화면에 쓰는 도트 그림 (정원 · 방 · 길) |
| `art/` | 그 그림을 만드는 장면 소스 |
| `docs/` | 이 문서의 그림 |
