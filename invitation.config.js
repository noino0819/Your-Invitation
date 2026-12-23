// 이 청첩장의 내용 전부: 두 사람, 날짜, 장소, 글, 두 사람의 생김새, 방의 물건.
// 스튜디오(node studio/serve.mjs → http://127.0.0.1:4173/studio/)가 이 파일을 쓴다. 손으로 고쳐도 된다 (JSON 으로 적을 수 있는 값만).
// 글 안의 {b} {g} 는 두 사람의 이름, {B} {G} 는 성까지, {bRole} {gRole} 은 호칭, {ymd} {md} {dow} {time} 은 날짜, {floor} {hall} 은 장소.
// 이름 뒤의 (과/와) (이/가) 는 받침에 맞는 쪽으로 바뀐다. 줄바꿈은 \n.
// 생김새(look)·방(room)·날짜를 손으로 바꿨다면 그림을 다시 굽는다: node studio/bake.mjs
export default {
  "site": "https://example.com",
  "date": "2027-10-16T12:30",
  "hours": 2,
  "utcOffset": 9,
  "venue": {
    "hall": "도트웨딩홀 3층 필름홀",
    "floor": "3층",
    "address": "서울특별시 픽셀구 도트로 16 도트타워 3층 필름홀",
    "area": "서울 픽셀구 도트로 16 도트타워",
    "map": "https://map.naver.com/p/search/%EB%8F%84%ED%8A%B8%EC%9B%A8%EB%94%A9%ED%99%80"
  },
  "first": "bride",
  "sound": true,
  "people": {
    "bride": {
      "role": "신부",
      "name": "하늘",
      "full": "윤하늘",
      "look": {
        "body": "a",
        "skin": "fair",
        "hair": "bobBangs",
        "hairColor": "brown",
        "glasses": "none",
        "blush": true,
        "top": "knit",
        "topColor": "mustard",
        "bottom": "skirt",
        "bottomColor": "white",
        "shoes": "brown",
        "wed": "dress",
        "wedColor": "white"
      },
      "letter": "바다에게.\n\n처음 만난 날 당신이 내려 준 커피는 솔직히 좀 썼어요. 그런데 다음 주에도, 그다음 주에도 그 맛이 생각났어요.\n\n이제는 내가 물 온도를 맞추고 당신이 잔을 데우죠. 앞으로의 아침도 그렇게 나눠서 준비해요.\n\n하늘",
      "taste": {
        "like": "크림 파스타, 치즈케이크",
        "dislike": "오이"
      },
      "accounts": [
        {
          "holder": "신부 윤하늘",
          "bank": "예시은행",
          "number": "000-0000-000001"
        },
        {
          "holder": "신부 부모님",
          "bank": "예시은행",
          "number": "000-0000-000002"
        }
      ]
    },
    "groom": {
      "role": "신랑",
      "name": "바다",
      "full": "강바다",
      "look": {
        "body": "b",
        "skin": "tan",
        "hair": "part",
        "hairColor": "darkbrown",
        "glasses": "none",
        "blush": false,
        "top": "shirt",
        "topColor": "white",
        "bottom": "pants",
        "bottomColor": "navy",
        "shoes": "white",
        "wed": "suit",
        "wedColor": "navy"
      },
      "letter": "하늘에게.\n\n나는 뭐든 계량하고 시간을 재야 마음이 놓이는 사람인데, 당신 옆에서는 대충 해도 맛있다는 걸 배웠어요.\n\n남은 날들도 당신 속도에 맞춰 천천히 내릴게요.\n\n바다",
      "taste": {
        "like": "평양냉면, 드립 커피",
        "dislike": "고수"
      },
      "accounts": [
        {
          "holder": "신랑 강바다",
          "bank": "예시은행",
          "number": "000-0000-000003"
        },
        {
          "holder": "신랑 부모님",
          "bank": "예시은행",
          "number": "000-0000-000004"
        }
      ]
    }
  },
  "room": {
    "hobby": "coffee",
    "pet": "cat",
    "petColor": "cheese",
    "wall": "white",
    "panel": "blue",
    "cloth": "yellow",
    "rug": "green"
  },
  "model": false,
  "photos": [],
  "samplePhotos": true,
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
      "title": "커피",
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
      "title": "픽셀역",
      "line": "2호선 픽셀역 3번 출구. 예식장까지 걸어서 3분이에요."
    },
    "mall": {
      "title": "도트타워",
      "line": "출구에서 가로수 길을 따라 곧장 걸으면 도트타워 정문이에요."
    },
    "lift": {
      "title": "엘리베이터",
      "line": "엘리베이터로 3층. 자가용은 지하 주차장에 두고 올라오세요."
    },
    "hall": {
      "title": "필름홀",
      "line": "마지막 한 컷은 남겨 둘게요. {md}, {floor}에서 찍어 주세요."
    }
  },
  "text": {
    "invite": "주말 아침마다 같은 주전자로 커피를 내리던 두 사람이\n이제 평생의 아침을 함께 맞기로 했습니다.\n오셔서 그 첫 장면을 함께 담아 주세요.",
    "inviteNote": "카메라는 여러분께 건네 드릴게요.\n남은 필름에 두 사람이 함께 나오게 찍어 주세요!",
    "couple": "{bRole} {B}(과/와) {gRole} {G}.\n이름처럼 늘 서로를 마주 보는 두 사람입니다.",
    "hobby": "두 사람이 가장 오래 함께한 취미는 커피입니다.\n주말 아침이면 한 사람은 원두를 갈고, 한 사람은 물을 올립니다.",
    "letterDraft": "",
    "meal": "식사는 예식 후 같은 층에서 이어집니다. 두 사람의 취향은 이렇습니다.",
    "mealNote": "천천히 드시고 가세요. 디저트 옆에 두 사람이 고른 원두로 내린 커피도 있어요.",
    "rsvp": "참석 여부를 알려 주시면 자리를 준비하는 데 큰 도움이 됩니다.",
    "gift": "멀리서 마음을 전하고 싶으신 분들을 위해 계좌를 남깁니다.",
    "last": "이 필름의 마지막 한 컷은 비워 둡니다. 두 사람이 같은 프레임 안에 서는 날, {floor}에 오셔서 찍어 주세요.",
    "footer": "{ymd}, 두 사람이 같은 프레임 안에 섭니다."
  },
  "parking": [
    [
      "위치",
      "도트타워 지하 2~3층 주차장",
      "B홀 엘리베이터가 예식장과 가까워요"
    ],
    [
      "요금",
      "하객 3시간 무료",
      ""
    ],
    [
      "등록",
      "3층 접수대 옆에서 주차 등록",
      "나가실 때 주차권을 내 주세요"
    ],
    [
      "내비",
      "도트로 16 도트타워",
      "또는 \"도트웨딩홀\""
    ]
  ]
};
