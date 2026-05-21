// ══════════════════════════════
//   DATA — 감정 & 날씨 & 친구 정의
// ══════════════════════════════
//
//  [AI 사용 내역 — data.js]
//  AI 사용 비율: 약 30%
//
//  설정 도움 (AI):
//    - 데이터 객체 구조 설계 (icon / name / score / bgm / color 필드 구성)
//    - 친구 데이터에 skinTone·hairColor·shirtColor RGB 값 형식 제안
//
//  직접 작업:
//    - 감정 8종 선정 및 각 감정의 이름·점수·BGM 키워드 결정
//    - 날씨 4종 선정
//    - 친구 캐릭터 5명의 이름·감정·날씨·코멘트 문구 직접 작성
//    - 각 캐릭터 색상 톤 방향성 결정
//
// ══════════════════════════════

const emotions = [
  { icon:'😊', name:'평온',  score:4,   bgm:'cozy calm playlist',         color:[255,222,141] },
  { icon:'🥰', name:'행복',  score:5,   bgm:'happy cute indie playlist',  color:[255,196,173] },
  { icon:'😢', name:'슬픔',  score:2,   bgm:'soft rainy lofi playlist',   color:[162,197,230] },
  { icon:'😤', name:'답답',  score:2.5, bgm:'moody alternative playlist', color:[206,184,219] },
  { icon:'😴', name:'피곤',  score:1.5, bgm:'sleepy ambient playlist',    color:[172,180,214] },
  { icon:'✨', name:'설렘',  score:4.5, bgm:'sparkly pop playlist',       color:[255,213,245] },
  { icon:'🫧', name:'멍함',  score:3,   bgm:'dreamy ambient playlist',    color:[188,226,232] },
  { icon:'🔥', name:'열정',  score:5,   bgm:'energetic study playlist',   color:[255,166,126] },
];

const weathers = [
  { icon:'☀️', name:'sunny'  },
  { icon:'☁️', name:'cloudy' },
  { icon:'🌧️', name:'rain'   },
  { icon:'❄️', name:'snow'   },
];

// ── 친구 데이터 ──────────────────────────────────────
// skinTone: 캐릭터 피부색 RGB, hairColor: 머리카락 RGB
const friends = [
  {
    name: '지우',
    emotionIcon: '🥰',
    weatherName: 'sunny',
    comment: '오늘은 괜히 기분이 좋은 날 ☀️',
    skinTone: [255, 218, 185],
    hairColor: [80, 50, 30],
    shirtColor: [255, 160, 180],
  },
  {
    name: '민준',
    emotionIcon: '🫧',
    weatherName: 'cloudy',
    comment: '아무 생각도 하기 싫은 흐린 날',
    skinTone: [240, 200, 160],
    hairColor: [40, 35, 30],
    shirtColor: [130, 170, 200],
  },
  {
    name: '서연',
    emotionIcon: '😢',
    weatherName: 'rain',
    comment: '비 오는 날엔 왜 이렇게 슬프지',
    skinTone: [255, 224, 196],
    hairColor: [100, 60, 80],
    shirtColor: [160, 140, 200],
  },
  {
    name: '하은',
    emotionIcon: '✨',
    weatherName: 'snow',
    comment: '첫눈이다!! 설레서 못 자겠어',
    skinTone: [250, 215, 190],
    hairColor: [55, 42, 35],
    shirtColor: [200, 230, 210],
  },
  {
    name: '태오',
    emotionIcon: '🔥',
    weatherName: 'sunny',
    comment: '오늘 뭔가 다 될 것 같은 기분',
    skinTone: [230, 185, 150],
    hairColor: [35, 28, 20],
    shirtColor: [255, 140, 100],
  },
];

