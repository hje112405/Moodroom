// ══════════════════════════════
//   APP — 전역 상태 & 화면 전환 & DOM 이벤트
// ══════════════════════════════
//
//  [AI 사용 내역 — app.js]
//  AI 사용 비율: 약 65%
//
//  구현 도움 (AI):
//    - enterRoom / exitRoom 화면 전환 로직 (opacity 페이드 + display 전환 타이밍)
//    - setupDOM: 감정·날씨 버튼을 동적으로 생성하고 이벤트 바인딩하는 패턴
//    - 친구 공명 시스템 전체 흐름:
//        enterFriendRoom (내 방 상태 스냅샷 저장, 랜덤 친구 선택, UI 전환)
//        sendEmpathy (버튼 상태 변경 + 토스트 알림 + 이펙트 트리거)
//        leaveFriendRoom (상태 복원 + 스케치 정리)
//    - syncEmotionButtons / syncWeatherButtons: 상태 → UI 동기화 함수
//    - localStorage를 이용한 감정 로그 저장·불러오기 (saveMood / loadLog)
//    - showToast 유틸 함수 구현
//
//  직접 작업:
//    - 친구 공명 기능 기획 및 상호작용 흐름 설계
//    - 친구 방 진입 시 읽기 전용 처리 방식 결정
//    - 연속 같은 친구 방지 로직 아이디어
//    - 전반적인 UX 시나리오 및 버튼 문구 결정
//
// ══════════════════════════════

// ── 전역 상태 ──────────────────────────────────────
let currentEmotion = emotions[0];
let currentWeather = weathers[0];
let emotionLog     = [];
let rainDrops      = [];
let snowflakes     = [];
let roomTint;
let mainSketch     = null;
// friendSketch는 friend-sketch.js에서 선언 & 관리
let inRoom         = false;

// ── 친구 공명 상태 ─────────────────────────────────
let isFriendRoom   = false;   // 현재 친구 방에 있는지
let currentFriend  = null;    // 현재 방문 중인 친구 객체
let myRoomState    = null;    // 내 방 상태 스냅샷 (복귀용)
let empathySent    = false;   // 공감을 이미 보냈는지


// ══════════════════════════════
//   화면 전환 (랜딩 ↔ 방)
// ══════════════════════════════

/** 랜딩 → 방 입장 */
function enterRoom() {
  if (inRoom) return;
  inRoom = true;

  const landing = document.getElementById('landing');
  landing.style.opacity = '0';

  setTimeout(function() {
    landing.style.display = 'none';
    document.getElementById('roomApp').style.display = 'block';
    document.getElementById('ui').style.display      = 'block';

    setTimeout(function() {
      document.getElementById('roomApp').style.opacity = '1';
    }, 30);

    startRoomSketch(); // room-sketch.js
    setupDOM();
  }, 500);
}

/** 방 → 랜딩 복귀 */
function exitRoom() {
  // 친구 방에 있으면 먼저 내 방으로 복귀
  if (isFriendRoom) leaveFriendRoom();

  inRoom = false;
  document.getElementById('roomApp').style.opacity = '0';

  setTimeout(function() {
    document.getElementById('roomApp').style.display = 'none';
    document.getElementById('ui').style.display      = 'none';

    if (mainSketch) { mainSketch.remove(); mainSketch = null; }
    if (friendSketch) { friendSketch.remove(); friendSketch = null; }

    const landing = document.getElementById('landing');
    landing.style.display  = 'flex';
    landing.style.opacity  = '0';
    setTimeout(function() { landing.style.opacity = '1'; }, 30);
  }, 450);
}

document.getElementById('backBtn').addEventListener('click', exitRoom);


// ══════════════════════════════
//   DOM — 버튼 렌더링 & 이벤트
// ══════════════════════════════

function setupDOM() {
  const ew = document.getElementById('emotionButtons');
  if (ew.children.length) return; // 중복 방지

  // 감정 버튼
  emotions.forEach((e, idx) => {
    const btn = document.createElement('button');
    btn.className   = 'emoji-btn' + (idx === 0 ? ' active' : '');
    btn.textContent = e.icon;
    btn.title       = e.name;
    btn.onclick     = () => { if (!isFriendRoom) selectEmotion(e, btn); };
    ew.appendChild(btn);
  });

  // 날씨 버튼
  const ww = document.getElementById('weatherButtons');
  weathers.forEach((w, idx) => {
    const btn = document.createElement('button');
    btn.className   = 'weather-btn' + (idx === 0 ? ' active' : '');
    btn.textContent = w.icon;
    btn.title       = w.name;
    btn.onclick     = () => { if (!isFriendRoom) selectWeather(w, btn); };
    ww.appendChild(btn);
  });

  document.getElementById('saveBtn').onclick      = saveMood;
  document.getElementById('resonanceBtn').onclick = enterFriendRoom;
  document.getElementById('empathyBtn').onclick   = sendEmpathy;
  document.getElementById('leaveFriendBtn').onclick = leaveFriendRoom;
}


// ── 감정 선택 ───────────────────────────────────────
function selectEmotion(e, btn) {
  currentEmotion = e;
  document.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('bgmText').textContent = e.bgm;
  document.getElementById('spotifyLink').href =
    'https://open.spotify.com/search/' + encodeURIComponent(e.bgm);
}

// ── 날씨 선택 ───────────────────────────────────────
function selectWeather(w, btn) {
  currentWeather = w;
  document.querySelectorAll('.weather-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ── 버튼 싱크 (감정/날씨 상태 → UI 반영) ─────────────
function syncEmotionButtons() {
  document.querySelectorAll('.emoji-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === currentEmotion.icon);
  });
  document.getElementById('bgmText').textContent = currentEmotion.bgm;
  document.getElementById('spotifyLink').href =
    'https://open.spotify.com/search/' + encodeURIComponent(currentEmotion.bgm);
}

function syncWeatherButtons() {
  document.querySelectorAll('.weather-btn').forEach(btn => {
    const w = weathers.find(w => w.icon === btn.textContent);
    btn.classList.toggle('active', w && w.name === currentWeather.name);
  });
}


// ══════════════════════════════
//   감정 기록 (localStorage)
// ══════════════════════════════

function saveMood() {
  if (isFriendRoom) return; // 친구 방에서는 기록 불가
  const comment = document.getElementById('comment').value.trim();
  const now     = new Date();
  emotionLog.push({
    time:    now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    emotion: currentEmotion.icon,
    score:   currentEmotion.score,
    comment,
  });
  if (emotionLog.length > 8) emotionLog.shift();
  try { localStorage.setItem('moodroomLog', JSON.stringify(emotionLog)); } catch(e) {}
}

function loadLog() {
  try {
    const s = JSON.parse(localStorage.getItem('moodroomLog'));
    if (Array.isArray(s)) emotionLog = s;
  } catch(e) { emotionLog = []; }
}


// ══════════════════════════════
//   친구 공명 시스템
// ══════════════════════════════

/** 친구 방 입장 */
function enterFriendRoom() {
  // 현재 내 방 상태 저장 (처음 입장할 때만)
  if (!isFriendRoom) {
    myRoomState = {
      emotion: currentEmotion,
      weather: currentWeather,
      comment: document.getElementById('comment').value,
    };
  }

  // 친구 랜덤 선택 (연속으로 같은 친구 나오지 않게)
  let pool = currentFriend
    ? friends.filter(f => f.name !== currentFriend.name)
    : friends;
  currentFriend = pool[Math.floor(Math.random() * pool.length)];

  isFriendRoom  = true;
  empathySent   = false;

  // 친구 감정/날씨로 캔버스 전환 (페이드)
  const roomApp = document.getElementById('roomApp');
  roomApp.classList.add('friend-entering');

  setTimeout(function() {
    // 캔버스 상태 전환
    const fe = emotions.find(e => e.icon === currentFriend.emotionIcon);
    const fw = weathers.find(w => w.name === currentFriend.weatherName);
    if (fe) currentEmotion = fe;
    if (fw) currentWeather = fw;

    // 친구 캐릭터 p5 스케치 오버레이 시작
    startFriendSketch(currentFriend);

    // 코멘트 textarea
    document.getElementById('comment').value = currentFriend.comment;
    document.getElementById('comment').readOnly = true;

    roomApp.classList.remove('friend-entering');
  }, 300);

  // ── UI 상태 전환 ──
  // 브랜드 패널
  document.querySelector('.brand').classList.add('friend-mode');
  document.querySelector('.brand h1').textContent =
    currentFriend.name + '의 Moodroom 🏠';
  document.querySelector('.brand p').textContent =
    '친구의 감정 방에 들어왔어. 공감을 남기고 내 방으로 돌아갈 수 있어.';

  // 기본 버튼 숨기고 친구 방 버튼 표시
  document.getElementById('saveBtn').style.display      = 'none';
  document.getElementById('resonanceBtn').textContent   = '다른 친구 방 가기';

  document.getElementById('friendActionRow').classList.add('visible');
  document.getElementById('empathyBtn').classList.remove('sent');
  document.getElementById('empathyBtn').textContent = '💛 공감 보내기';
  document.getElementById('empathyBtn').disabled    = false;

  // 상태 메시지
  const status = document.getElementById('friendStatus');
  status.innerHTML =
    currentFriend.name + '의 방에 들어왔어 🏠<br>' +
    currentFriend.emotionIcon + ' <em>"' + currentFriend.comment + '"</em>';
  status.classList.add('visible');

  // 감정/날씨 패널 — 읽기 전용 표시
  document.getElementById('emotionButtons').parentElement.classList.add('friend-mode-lock');
  document.getElementById('weatherButtons').parentElement.classList.add('friend-mode-lock');

  syncEmotionButtons();
  syncWeatherButtons();
}


/** 공감 보내기 */
function sendEmpathy() {
  if (!isFriendRoom || !currentFriend || empathySent) return;
  empathySent = true;

  // 버튼 상태 변경
  const btn = document.getElementById('empathyBtn');
  btn.classList.add('sent');
  btn.textContent = '✓ 공감했어';
  btn.disabled    = true;

  // 상태 메시지 업데이트
  document.getElementById('friendStatus').innerHTML =
    currentFriend.name + '에게 공감을 남겼어 💛<br>' +
    '"나도 네 감정에 공명해"';

  // 토스트 알림
  showToast('💛 ' + currentFriend.name + '에게 공감을 보냈어!');

  // friend-sketch에 공감 이펙트 트리거
  if (typeof triggerEmpathyEffect === 'function') triggerEmpathyEffect();
}


/** 내 방으로 복귀 */
function leaveFriendRoom() {
  if (!isFriendRoom || !myRoomState) return;

  isFriendRoom  = false;
  currentFriend = null;
  empathySent   = false;

  // 상태 복원
  currentEmotion = myRoomState.emotion;
  currentWeather = myRoomState.weather;
  document.getElementById('comment').value    = myRoomState.comment;
  document.getElementById('comment').readOnly = false;

  // 친구 캐릭터 스케치 제거
  if (typeof stopFriendSketch === 'function') stopFriendSketch();

  // ── UI 복원 ──
  document.querySelector('.brand').classList.remove('friend-mode');
  document.querySelector('.brand h1').textContent = 'Moodroom 🏠';
  document.querySelector('.brand p').textContent  =
    '오늘의 감정이 캐릭터와 방의 분위기로 바뀌는 감정 시각화 일기.';

  document.getElementById('saveBtn').style.display    = '';
  document.getElementById('resonanceBtn').textContent = '친구 공명';

  document.getElementById('friendActionRow').classList.remove('visible');
  document.getElementById('friendStatus').classList.remove('visible');

  document.getElementById('emotionButtons').parentElement.classList.remove('friend-mode-lock');
  document.getElementById('weatherButtons').parentElement.classList.remove('friend-mode-lock');

  syncEmotionButtons();
  syncWeatherButtons();
}


// ── 토스트 유틸 ────────────────────────────────────
function showToast(msg) {
  const toast = document.getElementById('empathyToast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(function() { toast.classList.remove('show'); }, 2400);
}
