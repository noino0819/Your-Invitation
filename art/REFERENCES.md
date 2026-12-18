# 픽셀아트 레퍼런스

2026-12-17 에 "보면서 괜찮다 생각했던 것"으로 모은 인스타그램 글 여섯 개. 지금 당장 쓰는 것은 없고, 나중에 그림을 손보거나 새로 만들 때 꺼내 쓰려고 정리해 둔다.

- 본 방법: 크롬으로 열어 릴스는 정지 화면 5~10장과 본문을 읽었다. 소리는 듣지 않았다.
- "본문" 은 올린 사람의 주장이다. 따로 확인한 것은 "확인함" 이라고 적었고, 나머지는 쓰기 전에 원문을 확인한다.
- 링크된 도구·모델·앱은 하나도 열거나 깔지 않았다.
- 무엇이 좋았는지(기법인지, 분위기인지, 도구인지)는 아직 적혀 있지 않다. 쓸 때 그것부터 정한다.

## 무엇을 하려 할 때 어느 것을 보나

| 하려는 것 | 볼 것 |
| --- | --- |
| 3D 로 만든 장면을 도트처럼 보이게 | 3 (기법 4단계), 1 (도구) |
| 도트 그림을 AI 로 뽑기 | 2 |
| 화면 분위기·색 잡기 | 4 (한 색조), 6 (픽셀 글꼴 + 파스텔 카드) |
| 손으로 도트 그리는 앱 | 5, 4 (둘 다 Pixquare) |
| 움직이는 도트 캐릭터 | 5 (양 애니메이션) |

## 1. 2D 픽셀 → 3D → 다시 픽셀 (chickxel)

https://www.instagram.com/reel/DgXWD_vgLW3/ · 11-30 · 41초

- 본문: 2D 픽셀을 상하좌우 네 방향에서 그려 3D 모델로 만들고, 그것을 다시 픽셀 아트로 바꾼다. 해시태그 #CHICKXEL #2Dto3D #PixelArtTools
- 화면(도구 UI 는 한국어):
  - 왼쪽은 격자 캔버스와 레이어 목록, 오른쪽은 "3D 미리보기"(회전 손잡이, 해 아이콘으로 빛 방향, 정면/비스듬히/옆/위/재생)
  - "픽셀 다듬기": 가장자리 다듬기, 색 수, 반투명 없애기
  - "외곽선": 겉 / 바깥에 / 안쪽 겹침, 오브젝트 경계
  - 예시는 갈색 상자·가구, 이끼 낀 돌 아치
- 모르는 것: 도구 이름(CHICKXEL 은 해시태그로 추정), 받는 곳, 가격, 내보내기 형식
- 여기서 쓴다면: 소품 하나를 여러 방향·여러 빛으로 뽑을 때. "색 수 줄이기 → 반투명 없애기 → 외곽선" 순서는 도구 없이도 따라 할 수 있는 마무리 순서다.

## 2. 도트 그림 AI "RD Flow 64" (q_deep_runner)

https://www.instagram.com/reel/DgPCsp_x9lp/ · 11-26 · 52초

- 본문:
  - 처음부터 64×64 칸에 점을 골라 찍어서 중간색이 없다
  - 542MB 로 FLUX 보다 44배 작고, 그래픽카드 없이 CPU 로도 돈다
  - 투명 배경, 색 팔레트 지정 가능
  - 브라우저 체험판은 가입 없이 무료 (화면에 보인 주소: retrodiffusion.ai/rd-flow)
  - 모델은 비상업용이지만 만든 그림은 게임에 넣어 팔아도 된다
  - 길게 설명할수록 잘 그리고, 글자는 못 그린다
  - 출처: Hugging Face `Retro-Diffusion/rd-flow-64`
- 화면: 일반 그림 AI 결과를 1024 → 64 로 줄이면 "2,132색, 색이 번진 가짜 도트" 가 된다는 비교. 팔레트 선택지는 PICO-8, Game Boy, Sweetie 16, Endesga 32, Lospec 찾아보기
- 쓰기 전에 확인할 것: 라이선스 원문(모델 비상업 / 결과물 상업 이용), 실제 모델 크기, 로컬 실행 방법
- 여기서 쓴다면: 64×64 라 소품·아이콘 크기다. 이 청첩장의 인물(키 96 px, 정해진 화풍)이나 장면 한 장을 대신하지는 못한다. 팔레트를 `styles.css` 의 색으로 지정할 수 있는지가 관건이다.

## 3. 3D 를 도트처럼 보이게 하는 4단계 (vibecoder_han, Three.js)

https://www.instagram.com/reel/DgKLN2FR8pQ/ · 11-25 · 30초

1. **작게 그리고 크게 키운다.** 320 픽셀로 렌더링해서 6배로 키운다. 키울 때 색을 섞지 않는다 (화면 표시: "180 × 320 → 6배")
2. **빛을 세 단계로 끊는다.** 밝기를 3칸으로 나누면 손으로 칠한 도트처럼 보인다
3. **외곽선과 모서리 빛.** 깊이가 크게 바뀌는 곳은 어둡게, 면이 꺾이는 곳은 밝게
4. **카메라를 픽셀 격자에 맞춘다.** 한 칸 단위로만 옮기고, 남은 차이는 화면을 밀어서 메운다

- 화면: 등대와 집이 있는 로우폴리 섬. 왼쪽 위에 "X Hanmin Kim" 표시가 있어 원 출처는 X 의 다른 사람일 수 있다
- 모르는 것: 코드 공개 여부. 3·4단계는 화면 글자를 읽지 못해 본문으로만 확인했다
- 여기서 쓴다면:
  - 1·3단계는 three.js 에 이미 들어 있다. `three/addons/postprocessing/RenderPixelatedPass.js` 의 `new RenderPixelatedPass(pixelSize, scene, camera, { normalEdgeStrength, depthEdgeStrength })` (기본값 0.3 / 0.4, `setPixelSize()` 있음). three@0.170.0 에서 확인하고 시험 페이지에서 돌려 봄 (2026-12-18).
  - 2단계는 `MeshToonMaterial` 에 3칸짜리 `gradientMap`(NearestFilter)을 주는 것이 가장 짧은 길이다 (시험 페이지에서 돌려 봄).
  - 4단계는 직접 짠다: 카메라 위치를 art px 단위로 반올림하고, 버린 소수 부분만큼 캔버스를 CSS 로 민다.
  - 1·2단계는 이 저장소가 이미 지키는 규칙과 같다 (1 art px = 2 CSS px 정수배, 그림자는 큰 덩어리 2~3단). 새로 얻는 것은 3·4단계다.
  - 해 본 것 (2026-12-18): `art/pixel3d/index.html`. 두 사람의 방을 상자·원기둥으로 다시 짓고, 네 단계와 4번의 한 색조를 하나씩 켜고 끄는 단추를 붙인 시험 페이지다. 청첩장에는 연결하지 않았다. 그림 파일을 읽으므로 로컬 서버로 연다 (저장소 뿌리에서 `python3 -m http.server`, `/art/pixel3d/`).
  - 인물: 3D 로 다시 만들지 않고 길 장면의 도트 그림(`assets/road/couple-*.png`)을 그대로 방 안에 세웠다. 카메라를 향해 선 판에 붙이고 정수 칸에 맞춰 놓아 도트가 한 칸도 바뀌지 않는다(서 있는 그림의 2,320칸이 원본과 같은 것을 확인). 방보다 뒤에 그려 외곽선 단계가 인물을 건드리지 않고, 방의 물건이 앞에 있으면 가려진다. 그림을 누르면 포즈가 바뀐다.
  - 방의 크기는 인물에 맞췄다: 64 px 인물이 벽 높이의 73% 가 되도록 벽 5.4, 식탁 1.7. 인물 앞에는 아무것도 두지 않고, 머리 뒤 모서리에도 화분을 두지 않았다(잎이 머리에서 자라는 것처럼 보인다).
  - 해 보고 안 것: 2단계는 면의 기울기만 끊어서는 모자라다. 전등 빛이 멀어지며 약해지는 것도 세 단계로 끊어야 벽에 매끈한 그러데이션이 남지 않는다(`stepLight`).

## 4. 작품 "pixel nostalgia" (pixquare.app, 그린 사람 @silly_potato_)

https://www.instagram.com/p/DgZqUJNE7QJ/ · 12-01

- 화면: 어두운 방, 식물에 둘러싸인 옛 CRT 모니터. 초록·올리브 한 가지 색조이고, 앱 UI 도 같은 올리브 테마
- 여러 장짜리 글인데 첫 장만 봤다
- 여기서 쓴다면: 한 색조로 묶는 분위기 참고. 이 청첩장의 방(밤, 전등 하나, 식물)과 소재가 겹친다.

## 5. 양 애니메이션 (pixquare.app)

https://www.instagram.com/p/DgWVp22kz1W/?img_index=2 · 11-29 · 모아 둔 것은 2번째 장

- 본문: 그림은 Tiny Swords 에셋 팩(@pixelfrogstudio), 앱은 Pixquare (iOS 용 픽셀아트 그리기 앱)
- 화면(2번째 장): 분홍 테마 UI, 체크무늬 캔버스 위의 양
  - Brush: Brush type, Pixel-perfect, Stabilizer, Water color, Pressure sensitivity, Contour, No dithering, Stroke type
  - 메뉴: Color replace, Color adjustment, Levels adjustment, Outline, Text, Custom objects, Color helper, Anti-aliasing, Post-processing, Color remap, Liquify, Modifiers, Presets
- 여기서 쓴다면: 앱은 iOS 전용이라 기기가 맞아야 한다. 이 저장소의 그림은 지금 코드(Pixelcore)와 Aseprite 로 만든다.

## 6. (곁다리) 게임 만들 때 깔아 두는 클로드 스킬 5개 (nahuc.hu)

https://www.instagram.com/reel/DgHRRFMhg_j/ · 11-23 · 22초

- caveman(답 짧게), unslop(화면 AI 티 빼기), humanizer(글 말투 다듬기), ui-ux-pro-max(색·글꼴 고르기), 여론수집(요즘 반응 모으기)
- 스킬은 이름과 한 줄 설명만 봤다. 영상 자체가 픽셀 글꼴 + 파스텔 카드 스타일이다.
