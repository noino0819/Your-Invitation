# 이 저장소로 새 청첩장 만들기

사람이 "내 청첩장으로 만들어 줘"라고 했을 때 따르는 순서입니다. 다른 일(그림 고치기, 기능 추가)에는 README 를 봅니다.

고치는 파일은 `invitation.config.js` 하나입니다. `app.js` 와 `art/` 는 그 파일을 읽기만 하므로 손대지 않습니다. 그림과 나머지 글 파일(`assets/`, `wedding.ics`, `index.html`, `og.png`)은 손으로 고치지 않고 굽기로 만듭니다.

## 1. 준비

Node 22 이상, git, 크롬(또는 엣지)이 있어야 합니다. 설치할 패키지는 없습니다. 크롬을 못 찾으면 `CHROME=<실행 파일 경로>` 로 알려 줍니다.

## 2. 물어볼 것

한 번에 묶어서 묻고, 모르는 것은 비워 둡니다. 지어내지 않습니다.

- 두 사람의 이름(성 포함)과 호칭, 날짜와 시각, 예식장(이름·층·주소·지도 링크)
- 오시는 길(대중교통, 건물 입구, 층, 주차), 식사 여부
- 서로에게 쓴 편지, 입맛, 축의금 계좌, 전화번호 (없으면 그 칸은 나오지 않거나 비어 보입니다)
- 인화지에 걸 사진 (최대 여덟 장)
- 참석 답장과 하객 사진을 받을지 (4번)

생김새와 방은 말로 받기보다 직접 고르게 하는 편이 빠릅니다. 스튜디오를 띄우고 주소를 알려 줍니다. 「저장하고 굽기」를 누르면 설정 파일과 그림에 들어갑니다.

```sh
node studio/serve.mjs     # → http://127.0.0.1:4173/studio/ (청첩장 미리보기는 http://127.0.0.1:4173/)
```

## 3. 설정 채우기

`invitation.config.js` 맨 위 주석에 글 안에서 쓰는 자리표시(`{b}` `{g}` `{ymd}` `(과/와)` …)가 적혀 있습니다.

예시로 지어낸 두 사람(윤하늘·강바다, 도트웨딩홀)의 내용이 들어 있으니 전부 바꾸거나 비웁니다. 빠뜨리기 쉬운 곳:

- `site` — 배포 주소. 아직 모르면 5번에서 채웁니다
- `people.*.letter` · `taste` · `accounts` — 받지 못했으면 빈 문자열로
- `roll.station` · `mall` · `lift` · `hall` — 역에서 예식장까지 가는 길. 제목과 글만 바뀌고 그림(역 → 건물 → 엘리베이터 → 홀)은 그대로입니다
- `roll.camera` · `text.invite` · `inviteNote` · `hobby` · `last` · `footer` — 예시의 커피 취미에 맞춘 글입니다. `room.hobby` 에 맞게 고칩니다
- `text.letterDraft` — 편지 아래에 붙는 작은 글. 편지를 아직 받지 못해 임시로 적어 두었을 때만 씁니다
- `venue` · `parking`
- `photos` — 파일이 있는 칸만 적습니다 (아래)

**생김새(`people.*.look`)와 방(`room`)** 에 적을 수 있는 값은 `art/people/people.js` 의 `CHOICES`(와 바로 위 `SKINS` · `HAIRS` · `CLOTHS` · `SHOES` · `RIMS` 의 열쇠), `art/room/options.js` 의 `ROOM_CHOICES` 입니다. 우리말 이름은 `studio/studio.js` 의 `NAMES` 에 있습니다. 목록에 없는 값은 오류 없이 기본값으로 돌아가므로, 구운 뒤 설정 파일에 내가 적은 값이 남아 있는지 봅니다.

**사진**은 `assets/photos/<칸>.jpg` 로 넣고(긴 변 1600 px 이하 JPEG) 그 칸 이름을 `photos` 에 적습니다. `shot-bride` · `shot-groom` 은 첫 컷, `ph-1` · `ph-2` 는 '두 사람' 컷(세로 3:4), `cam-1` ~ `cam-4` 는 취미 컷(가로 4:3)입니다. 칸 모양에 맞춰 가운데가 잘립니다. 저장소의 예시에는 예시 사진(`assets/sample/`, 설정의 `"samplePhotos": true`)이 걸려 있습니다. `photos` 에 자기 사진을 하나라도 적으면 예시 사진은 모두 빠지고, 사진 없이 만들 때는 `samplePhotos` 줄을 지웁니다.

**전화번호**는 `private.js` 에 적습니다. 없는 쪽은 전화 버튼이 나오지 않습니다.

```js
export default { tel: { bride: '010-0000-0000', groom: '010-0000-0000' } };
```

## 4. 참석 답장과 하객 사진

둘 다 서버 열쇠가 있어야 움직입니다. 열쇠 없이 켜 두면 하객이 누를 때 실패하므로, 쓰지 않을 것은 설정에서 끕니다.

| 기능 | 끄기 | 켜려면 (Vercel 환경 변수) |
| --- | --- | --- |
| 참석 답장 | `"rsvp": false` (우체통 컷에 글과 전화 버튼만 남습니다. `text.rsvp` · `roll.mailbox.line` 을 맞게 고칩니다) | `KV_REST_API_URL` · `KV_REST_API_TOKEN`: 프로젝트에 Upstash for Redis 를 연결하면 들어옵니다 (`vercel integration add upstash` 또는 대시보드 Storage). `HOST_KEY`: 두 사람만 아는 긴 무작위 값 (`openssl rand -hex 16`) |
| 하객 사진 | `"guestPhotos": false` | `CLOUDINARY_URL`: cloudinary.com 무료 계정의 `cloudinary://<api_key>:<api_secret>@<cloud_name>`. 그리고 `HOST_KEY` |

받은 답장은 `/?host#<HOST_KEY>` 에서 봅니다. 가입과 약관 동의는 사람이 직접 합니다. 열쇠는 저장소에 적지 않고 `vercel env add <이름> production` 으로만 넣습니다.

## 5. 굽고, 보여 주고, 올리기

```sh
node studio/bake.mjs      # 설정대로 그림 30개와 wedding.ics · index.html · og.png 를 다시 만듭니다 (2분쯤)
node studio/check.mjs     # ok 가 나와야 합니다
```

`assets/room/room.png` 과 `og.png` 를 직접 열어 보고, 사람에게 `http://127.0.0.1:4173/` 을 끝까지 넘겨 보게 한 뒤 올립니다.

```sh
vercel deploy --prod --yes     # 로그인(vercel login)은 사람이 합니다
```

1. 처음 올리면 주소가 나옵니다. 그 주소를 `site` 에 적고 한 번 더 굽고 올립니다 (공유 미리보기 그림의 주소라서)
2. 환경 변수를 넣었으면 다시 올려야 적용됩니다
3. 올린 주소를 열어 끝까지 넘겨 보고, 답장을 켰으면 하나 넣어 `/?host#<HOST_KEY>` 에 보이는지 사람과 함께 확인합니다
4. 하객에게 보낼 주소는 `/?v=bride` (신부 자리 쪽 하객) · `/?v=groom` 입니다

## 하지 않는 것

- `private.js` · `assets/photos/` · `.env*` · 열쇠를 커밋하지 않습니다. 그래서 Vercel 에 저장소를 연결한 자동 배포 대신 이 폴더에서 `vercel deploy` 로 올립니다
- `invitation.config.js` 에는 계좌번호가 들어갑니다. 공개 저장소에 올리기 전에 사람에게 묻습니다 (올리지 않아도 배포됩니다)
- `art/tools/deploy.sh` 는 이 저장소를 만든 쪽의 배포 방식에 맞춘 것입니다. 쓰지 않습니다
- 3D 방 모형(`model`)은 굽기가 알아서 켜고 끕니다. 손으로 바꾸지 않습니다
