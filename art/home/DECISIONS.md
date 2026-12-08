# Decisions

- **Deliverable:** 청첩장 Quest 1·2 그림. (1) `main.js` 두 사람의 방 — 6 s 루프 GIF + 첫 프레임 PNG (`assets/room/`). (2) `road.js` 예식장 가는 길 — 배경 PNG 한 장 + 두 사람의 정지 PNG·걷기 GIF(투명) (`assets/road/`, `python3 key.py` 로 키 색을 뺀다). 모두 1 art px = 2 CSS px.
- **Frame:** 방 184×150, 길 184×84, 두 사람 스프라이트 56×56. 좁은 화면은 양옆 18 px 까지 잘라 보므로 누를 물건은 x 18…166 안.
- **Input:** `reference/` 의 두 사람 사진(머리 모양·안경·차림), 인물 리그는 `art/garden/people.js` 의 사본.
- **Shapes (방):** 창과 커튼, 달력(29일 동그라미), 테이프로 붙인 편지, 선반의 카메라·책·화분, 책상 위 봉투, 식탁과 접시, 빨간 우체통, 러그, 두 사람. 누르는 영역은 `HOT` (app.js 의 `ROOM` 과 같은 숫자).
- **Shapes (길):** 역 출구와 1·2호선 표지, 가로수 둘, 디큐브시티 저층부와 타워(맨 위층만 따뜻한 불빛), 보도와 차도. 멈추는 자리 `STOPS` (app.js 의 `MAP` 셋째 값).
- **Materials / Light:** 면당 2–3 평평한 톤, 무늬·디더 없음. 계산 그림자는 끔: 방의 창빛·그늘은 재질 모양으로, 길 배경은 전부 unlit (하늘 = 카드 배경색 #e1eecc, albedo 뷰로 내보낸다).
- **Motion:** 방 — 숨·눈 깜빡임·커튼, 둘 사이 하트 한 번. 길 — 0.8 s 걷기 한 바퀴.
- **Small figures:** 키 50 px 미만은 카메라·끈을 그리지 않고 안경테를 작고 옅게 (`createPerson(..., { camera: false })`).
- **Out of scope:** 소리, MP4.
