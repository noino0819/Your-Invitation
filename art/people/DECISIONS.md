# Decisions

- **Deliverable:** character — 두 사람(신부·신랑) 모델 시트. 오프닝·방·길 장면이 같은 리그(`people.js`)를 쓴다.
- **Budget:** 60 min.
- **Frame:** 600×300 시트, 인물 키 96 px(머리 약 30 px: 눈 5×4 px, 안경테 9×8 px 가 읽히는 최소). 페이지에서는 1 art px = 2 CSS px.
- **Input:** 두 사람이 준 도트 그림 두 장(정면·걷기·인사·쪼그려 카메라)이 화풍·옷·비율의 기준: 3.2등신, 머리 폭 ≈ 0.3 H, 몸에 붙은 팔, 흰자·눈썹·입이 있는 얼굴, 재질당 3–4톤, 어두운 외곽선 1 px. 사진(`reference/`)은 머리 모양의 근거. 그림은 재지 않고 붙이지도 않는다(텍스처 금지): 리그로 다시 그린다.
- **Palette:** SKIN, HAIR, KNIT(가디건), SKIRT(치마·안쪽 상의), VEST(패딩·후드), JEANS, INK(카메라·플랫), SHOE, FACE(속눈썹·눈썹·입·볼·흰자) + PAPER. 강조색 없음.
- **Sound:** 없음.
- **Anchor:** none
- **Views:** front(두 눈·두 다리·발), three-quarter(두 눈, 먼 눈은 좁게), walk(옆: 눈 하나, 코 턱), wave(정면, 가까운 손을 머리 옆으로), camera(정면 쪼그려 앉아 카메라를 눈에).
- **Cells:** 5 × 2, 윗줄 신부 · 아랫줄 신랑, 키 96 px.
- **Parts:** createBiped(head 0.31/0.30, build 0.73, across 1, limb 0.9/0.95, shoulder 0.02). 신부: mane(뒤) · 가디건(골지·단추줄) · skirt + fold · 브이넥(skin + 아이보리) · hair + tress 2 · 카메라. 신랑: hood(뒤) · 조끼(누빔 띠·앞 트임) · 청바지 · hair · 귀 · 안경(얼굴 표시) · 카메라.
- **Loops:** 4 s. 걷기 4걸음, 숨 2번(1 px), 눈 깜빡임 2번, 인사 4번 흔들기.
- **Out of scope:** 뒷모습, 달리기, 그림을 스프라이트로 붙이기.
