// ══════════════════════════════
//   LANDING — 집 스케치 & 화면 전환
// ══════════════════════════════
//
//  [AI 사용 내역 — landing.js]
//  AI 사용 비율: 약 60%
//
//  구현 도움 (AI):
//    - p5 인스턴스 모드로 독립 캔버스를 생성하고
//      기존 <canvas> 요소를 replaceChild로 교체하는 패턴
//    - 집 일러스트 각 파트(지붕·굴뚝·창문·화분 등) 좌표값 및 색상 계산
//    - 랜딩 텍스트 페이드인 타이밍 구조 (setTimeout + opacity 전환)
//
//  직접 작업:
//    - 집 디자인 컨셉 및 전체 배치 기획
//    - 색상 톤·분위기 결정 및 세부 수치 조정
//    - 클릭 힌트 문구 및 UX 흐름 설계
//
// ══════════════════════════════

/* ── 집 그림 (독립 p5 인스턴스) ── */
new p5(function(p) {
  p.setup = function() {
    let cnv = p.createCanvas(220, 200);
    // 기존 <canvas id="houseCanvas"> 자리에 교체
    let existing = document.getElementById('houseCanvas');
    existing.parentNode.replaceChild(cnv.elt, existing);
    cnv.elt.id = 'houseCanvas';
    p.noLoop();
  };

  p.draw = function() {
    p.clear();

    // 그림자
    p.noStroke(); p.fill(180, 150, 110, 40);
    p.ellipse(110, 188, 148, 18);

    // 지붕
    p.fill(210, 120, 90);
    p.triangle(16, 92, 204, 92, 110, 16);
    p.fill(185, 95, 70);
    p.triangle(16, 92, 110, 16, 110, 54);

    // 굴뚝
    p.fill(160, 90, 70); p.rect(138, 26, 22, 40, 3);
    p.fill(130, 75, 58); p.rect(135, 22, 28, 10, 4);

    // 연기
    p.fill(230, 220, 210, 150);
    p.ellipse(149, 16, 15, 15);
    p.ellipse(155, 6,  11, 11);
    p.ellipse(148, 0,  9,  9);

    // 몸통
    p.fill(245, 225, 195); p.rect(26, 92, 168, 102, 5);

    // 문
    p.fill(165, 115, 80); p.rect(89, 140, 42, 50, 6, 6, 0, 0);
    p.fill(140, 95, 65);  p.ellipse(123, 166, 8, 8);

    // 창문
    drawWin(p, 37,  104, 48, 44);
    drawWin(p, 136, 104, 48, 44);

    // 화분
    p.fill(180, 120, 85); p.rect(30, 182, 16, 8, 3); p.rect(174, 182, 16, 8, 3);
    p.fill(230, 80, 110);  p.ellipse(38,  179, 13, 13);
    p.fill(100, 170, 110); p.ellipse(38,  174, 7,  9);
    p.fill(220, 140, 70);  p.ellipse(182, 179, 13, 13);
    p.fill(100, 170, 110); p.ellipse(182, 174, 7,  9);

    // 현관 길
    p.fill(200, 175, 140, 100);
    p.quad(88, 188, 132, 188, 148, 200, 72, 200);
  };

  function drawWin(p, wx, wy, ww, wh) {
    p.fill(100, 160, 200, 80); p.rect(wx, wy, ww, wh, 8);
    p.stroke(200, 230, 245, 200); p.strokeWeight(2.5); p.noFill();
    p.rect(wx, wy, ww, wh, 8);
    p.line(wx + ww/2, wy + 4,  wx + ww/2, wy + wh - 4);
    p.line(wx + 4,    wy + wh/2, wx + ww - 4, wy + wh/2);
    p.noStroke();
    p.fill(255, 180, 160, 110); p.rect(wx,        wy, ww/2, wh, 8, 0, 0, 0);
    p.fill(255, 200, 180, 70);  p.rect(wx + ww/2, wy, ww/2, wh, 0, 8, 0, 0);
  }
});


/* ── 랜딩 텍스트 페이드인 ── */
window.addEventListener('load', function() {
  setTimeout(function() {
    document.getElementById('moodTxt').style.opacity   = '1';
    document.getElementById('moodTxt').style.transform = 'translateX(0)';
    document.getElementById('roomTxt').style.opacity   = '1';
    document.getElementById('roomTxt').style.transform = 'translateY(0)';
    document.getElementById('clickHint').style.opacity = '1';
    document.getElementById('creditTxt').style.opacity = '1'; // [직접 작업] 크레딧 표시
  }, 200);
});


/* ── 집 클릭 → 방 입장 ── */
document.getElementById('houseCol').addEventListener('click', enterRoom);
