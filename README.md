# 이찬주 ♥ 김승민 — 필름 한 롤 청첩장

화면 전체가 카메라 뷰파인더인 도트 청첩장입니다. 셔터를 눌러 12컷을 찍으면 컷마다 인화지가 나오고, 날짜·오시는 길·참석 답장이 그 인화지에 적혀 있습니다. 다 찍으면 밀착 인화 한 장이 남습니다.

**2027년 5월 29일 토요일 오후 2시 30분 · 더세인트 41층 파노라마홀** (서울 구로구 경인로 662 디큐브시티)

<table>
<tr><th>찬주 버전 · 신부측 하객용</th><th>승민 버전 · 신랑측 하객용</th></tr>
<tr>
<td align="center"><img src="qr/invite-bride.png" width="280" alt="찬주 버전 QR"></td>
<td align="center"><img src="qr/invite-groom.png" width="280" alt="승민 버전 QR"></td>
</tr>
<tr>
<td align="center"><a href="https://your-invitation-ten.vercel.app/?v=bride">your-invitation-ten.vercel.app/?v=bride</a></td>
<td align="center"><a href="https://your-invitation-ten.vercel.app/?v=groom">your-invitation-ten.vercel.app/?v=groom</a></td>
</tr>
</table>

두 버전은 주소의 `v` 값만 다릅니다. 찬주 버전은 찬주가 카메라를 건네주고 참석 답장이 신부측으로 골라져 있으며, 승민 버전은 그 반대입니다. `v` 없이 열면 찬주 버전으로 시작하고 어느 쪽 하객인지는 답장할 때 묻습니다([QR](qr/invite.png)).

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
<td align="center"><img src="docs/give-bride.gif" width="240" alt="찬주가 카메라를 건네는 장면"></td>
<td align="center"><img src="docs/give-groom.gif" width="240" alt="승민이 카메라를 건네는 장면"></td>
</tr>
<tr><td align="center">찬주 버전</td><td align="center">승민 버전</td></tr>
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
<td align="center"><img src="docs/room-camera.gif" width="368" alt="찬주를 찍는 승민"><br>카메라</td>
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
| 달력 | D-day, 5월 달력, **구글 캘린더**에 일정 만들기와 **삼성·애플 캘린더**용 `wedding.ics` |
| 카메라 · 두 사람 | 두 사람의 사진 |
| 편지 | 서로에게 쓴 편지 두 통 |
| 식탁 | 식사 안내와 두 사람의 음식 취향 |
| 우체통 | 참석 여부·이름·인원을 보내는 답장, 신랑·신부에게 **전화 걸기** (번호가 등록된 쪽만) |
| 축의금 봉투 | 마음 전하실 곳, 계좌 **복사** |

### 4. 오시는 길 — 걸어가면 꽃이 핍니다

신도림역에서 디큐브시티, 엘리베이터, 41층 파노라마홀까지 네 컷입니다. 컷을 넘기면 두 사람이 다음 장소로 걸어가고, 지나온 길에 꽃이 핍니다. 마지막 장소에서는 예식 옷으로 바뀝니다.

<p align="center"><img src="docs/road.gif" width="368" alt="신도림역에서 디큐브시티까지 가는 길"></p>

<table>
<tr>
<td><img src="docs/shot-road.png" width="360" alt="길 뷰파인더: 디큐브시티"></td>
<td><img src="docs/shot-road-hall.png" width="360" alt="길 뷰파인더: 파노라마홀, 예식 옷"></td>
</tr>
<tr>
<td><img src="docs/shot-print-lift.png" width="360" alt="엘리베이터 인화지: 주차 안내"></td>
<td><img src="docs/shot-print-last.png" width="360" alt="마지막 컷 인화지: 사진 보내기"></td>
</tr>
<tr><td align="center">주차 안내</td><td align="center">마지막 컷 · 사진 보내기</td></tr>
</table>

### 5. 마지막 한 컷과 밀착 인화

열두 번째 컷은 비워 둡니다. 예식 날 41층에서 찍는 컷이고, 그 인화지에서 하객이 그날 찍은 사진을 두 사람에게 보낼 수 있습니다. 밀착 인화는 찍은 컷을 한 장에 모은 페이지로, 바쁜 하객이 날짜·지도·참석·마음 전하실 곳을 바로 찾는 곳이기도 합니다.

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
| `/?v=bride` | 찬주 버전 (신부측 하객용) |
| `/?v=groom` | 승민 버전 (신랑측 하객용) |
| `/` | 찬주 버전으로 시작, 어느 쪽 하객인지는 답장할 때 묻습니다 |
| `/?send` | 사진 보내기가 바로 열립니다 (예식장에 붙여 둘 주소) |
| `/?host#열쇠` | 두 사람 전용: 참석 답장 |
| `/album.html#열쇠` | 두 사람 전용: 하객 사진 |

QR 은 `qr/` 에 있습니다. 열쇠가 든 두 사람 전용 QR(`qr/host-*.png`)은 저장소와 배포에 올리지 않습니다.

## 내용 고치기

- **이름·날짜·장소·문구** — `app.js` 위쪽의 `WEDDING`, `ADDR`, `NAME`, `LETTERS`, `ROLL` 과 `body()` 의 각 컷. 날짜나 장소를 바꾸면 `wedding.ics` 와 `GCAL` 도 함께 바꿉니다
- **음식 취향** — `app.js` 의 `CONFIG.taste`
- **전화번호** — `private.js` (저장소에는 올리지 않고 배포에만 들어갑니다). 없는 쪽은 전화 버튼이 나오지 않습니다

  ```js
  export default { tel: { bride: '010-0000-0000', groom: '010-0000-0000' } };
  ```

- **두 사람 사진** — `assets/photos/<이름>.jpg` (저장소에는 올리지 않습니다). `shot-bride` · `shot-groom` 은 첫 컷의 인화지, `ph-1` · `ph-2` 는 '두 사람' 컷(3:4), `cam-1` ~ `cam-4` 는 '카메라' 컷(4:3)

## 실행과 배포

빌드 단계가 없는 정적 페이지와 서버 함수 두 개입니다.

```sh
python3 -m http.server 8000     # 화면만 볼 때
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
| `send.js` | 사진 보내기 |
| `album.html` · `album.js` | 두 사람 전용: 하객 사진 고르기 |
| `api/rsvp.js` · `api/photos.js` | 참석 답장, 하객 사진 서버 함수 |
| `assets/` | 화면에 쓰는 도트 그림 (정원 · 방 · 길) |
| `art/` | 그 그림을 만드는 장면 소스 |
| `docs/` · `qr/` | 이 문서의 그림과 QR |
