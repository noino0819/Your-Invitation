// 이 청첩장의 내용 전부: 두 사람, 날짜, 장소, 글, 두 사람의 생김새, 방의 물건.
// 스튜디오(node studio/serve.mjs → http://127.0.0.1:4173/studio/)가 이 파일을 쓴다. 손으로 고쳐도 된다 (JSON 으로 적을 수 있는 값만).
// 글 안의 {b} {g} 는 두 사람의 이름, {B} {G} 는 성까지, {bRole} {gRole} 은 호칭, {ymd} {md} {dow} {time} 은 날짜, {floor} {hall} 은 장소.
// 이름 뒤의 (과/와) (이/가) 는 받침에 맞는 쪽으로 바뀐다. 줄바꿈은 \n.
// 생김새(look)·방(room)·날짜를 손으로 바꿨다면 그림을 다시 굽는다: node studio/bake.mjs
export default {
  "site": "https://your-invitation-ten.vercel.app",
  "date": "2027-05-29T14:30",
  "hours": 2,
  "utcOffset": 9,
  "venue": {
    "hall": "더세인트 41층 파노라마홀",
    "floor": "41층",
    "address": "서울특별시 구로구 경인로 662 디큐브시티 41층 파노라마홀",
    "area": "서울 구로구 경인로 662 디큐브시티",
    "map": "https://map.naver.com/p/search/%EC%8B%A0%EB%8F%84%EB%A6%BC%20%EB%8D%94%EC%84%B8%EC%9D%B8%ED%8A%B8"
  },
  "first": "bride",
  "sound": true,
  "people": {
    "bride": {
      "role": "신부",
      "name": "찬주",
      "full": "이찬주",
      "look": {
        "body": "a",
        "skin": "light",
        "hair": "long",
        "hairColor": "black",
        "glasses": "none",
        "blush": true,
        "top": "cardigan",
        "topColor": "sky",
        "bottom": "skirt",
        "bottomColor": "cream",
        "shoes": "black",
        "wed": "dress",
        "wedColor": "black"
      },
      "letter": "승민에게.\n\n카메라를 든 사람은 늘 사진 밖에 있잖아요. 당신을 찍는 동안 나는 계속 사진 밖에 있었는데, 어느 날부터 같은 프레임에 들어가고 싶어졌어요.\n\n같은 것을 좋아하는 사람과 같은 방향을 오래 보고 싶습니다. 5월에 봐요.\n\n찬주",
      "taste": {
        "like": "",
        "dislike": ""
      },
      "accounts": [
        {
          "holder": "신부 이찬주",
          "bank": "",
          "number": ""
        },
        {
          "holder": "신부 부모님",
          "bank": "",
          "number": ""
        }
      ]
    },
    "groom": {
      "role": "신랑",
      "name": "승민",
      "full": "류승민",
      "look": {
        "body": "b",
        "skin": "light",
        "hair": "short",
        "hairColor": "black",
        "glasses": "black",
        "blush": false,
        "top": "vest",
        "topColor": "black",
        "bottom": "pants",
        "bottomColor": "denim",
        "shoes": "black",
        "wed": "suit",
        "wedColor": "black"
      },
      "letter": "찬주에게.\n\n집 안 가구 자리를 몇 번씩 옮기는 사람이라, 어디에 무엇이 있어야 편한지 오래 생각하는 편이에요. 그런데 당신 자리는 처음부터 고민이 없었어요.\n\n앞으로 우리 집의 빛이 잘 드는 자리는 항상 당신 몫입니다.\n\n승민",
      "taste": {
        "like": "",
        "dislike": ""
      },
      "accounts": [
        {
          "holder": "신랑 류승민",
          "bank": "",
          "number": ""
        },
        {
          "holder": "신랑 부모님",
          "bank": "",
          "number": ""
        }
      ]
    }
  },
  "room": {
    "hobby": "camera",
    "pet": "none",
    "petColor": "white",
    "wall": "cream",
    "panel": "sage",
    "cloth": "blue",
    "rug": "coral"
  },
  "model": true,
  "photos": [
    "shot-bride",
    "shot-groom",
    "ph-1",
    "ph-2",
    "cam-1",
    "cam-2",
    "cam-3",
    "cam-4"
  ],
  "roll": {
    "couple": {
      "title": "두 사람",
      "line": "이 방에 사는 {b}(과/와) {g}(이에요/예요)."
    },
    "calendar": {
      "title": "달력",
      "line": "{md} {dow}, {time}. 동그라미 쳐 두었어요."
    },
    "camera": {
      "title": "카메라",
      "line": "두 사람이 제일 오래 함께한 취미예요."
    },
    "letter": {
      "title": "편지",
      "line": "서로에게 쓴 편지예요. 조용히 읽어 주세요."
    },
    "plate": {
      "title": "식탁",
      "line": "예식 후 식사가 이어져요. 두 사람의 입맛은 여기에."
    },
    "mailbox": {
      "title": "우체통",
      "line": "참석 여부를 넣어 주시면 자리를 준비할게요."
    },
    "envelope": {
      "title": "축의금 봉투",
      "line": "멀리서 마음을 전하고 싶은 분들을 위해."
    },
    "station": {
      "title": "신도림역",
      "line": "1·2호선 신도림역 1·5·6번 출구. 예식장까지 도보 1~2분이에요."
    },
    "mall": {
      "title": "디큐브시티",
      "line": "출구 왼쪽 물품보관소 방향으로 직진, 오피스2 입구(B1 GS25 우측)로 들어가요."
    },
    "lift": {
      "title": "엘리베이터",
      "line": "엘리베이터로 41층. 자가용은 더세인트 전용 주차 구역에 두고 올라오세요."
    },
    "hall": {
      "title": "파노라마홀",
      "line": "마지막 한 컷은 남겨 둘게요. {md}, {floor}에서 찍어 주세요."
    }
  },
  "text": {
    "invite": "같은 곳을 바라보며 셔터를 누르던 두 사람이\n이제 한 장의 사진 안에 함께 서기로 했습니다.\n오셔서 그 첫 장면을 함께 담아 주세요.",
    "inviteNote": "카메라를 든 사람은 늘 서로를 찍어주었습니다.\n남은 필름은 여러분이 직접 두 사람이 함께 나오게 찍어 주세요 !",
    "couple": "{bRole} {B}(과/와) {gRole} {G}.\n꽤나 귀여운 커플입니다.",
    "hobby": "두 사람이 가장 오래 함께한 취미는 사진입니다.\n서로를 찍어 주던 귀여운 커플은, 어느 날부터 같은 프레임에 들어가기로 했답니다.",
    "letterDraft": "초안입니다. 두 분의 말로 바꿔 주세요.",
    "meal": "식사는 예식 후 같은 층에서 이어집니다. 두 사람의 취향은 이렇습니다.",
    "mealNote": "뷔페가 맛있으니까, 꼭 잘 즐겨 주시고 가셨으면 좋겠어요 ~",
    "rsvp": "참석 여부를 알려 주시면 자리를 준비하는 데 큰 도움이 됩니다.",
    "gift": "멀리서 마음을 전하고 싶으신 분들을 위해 계좌를 남깁니다.",
    "last": "이 필름의 마지막 한 컷은 비워 둡니다. 두 사람이 같은 프레임 안에 서는 날, {floor}에 오셔서 찍어 주세요.",
    "footer": "{ymd}, 두 사람이 같은 프레임 안에 섭니다."
  },
  "parking": [
    [
      "위치",
      "디큐브시티 주차장, 더세인트 전용 구역",
      "6~8번 기둥 근처가 엘리베이터와 가까워요"
    ],
    [
      "요금",
      "하객 최대 4시간 무료",
      ""
    ],
    [
      "등록",
      "41층 로비 접수대 옆에서 주차 등록",
      "나가실 때 주차권을 내 주세요"
    ],
    [
      "내비",
      "경인로 662 디큐브시티",
      "또는 \"신도림 더세인트\""
    ]
  ]
};
