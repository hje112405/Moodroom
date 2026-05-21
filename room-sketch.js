// ══════════════════════════════
//   ROOM SKETCH — p5 방 그리기
// ══════════════════════════════
//
//  [AI 사용 내역 — room-sketch.js]
//  AI 사용 비율: 약 70%
//
//  구현 도움 (AI):
//    - p5 인스턴스 모드 내부에서 함수들을 클로저로 구성하는 구조
//    - drawingContext.save() / clip() / roundRect()로
//      창문 안 하늘을 둥근 모서리로 클리핑하는 기법
//    - lerpColor()로 감정 변경 시 벽 색상이 부드럽게 전환되는 로직
//    - 비·눈 파티클 시스템: 정규화 좌표(0~1)로 속도 관리 후 픽셀 변환
//    - 감정별 캐릭터 표정 분기 및 bounce 애니메이션 (Math.sin)
//    - 타임라인 꺾은선 그래프: p.map()으로 score → y좌표 변환
//    - 가구 배치 비율값(w*, h*)으로 반응형 위치 계산
//
//  직접 작업:
//    - 방 전체 구성 요소 기획 (침대·책상·옷장·조명·창문 배치)
//    - 각 가구 디자인 컨셉 및 색상 결정
//    - 감정별 표정 표현 방식 아이디어
//    - 타임라인을 사이드바 하단에 배치하는 레이아웃 결정
//
// ══════════════════════════════

function startRoomSketch() {
  mainSketch = new p5(function(p) {

    // ── Setup ──────────────────────────────────────
    p.setup = function() {
      let cnv = p.createCanvas(window.innerWidth, window.innerHeight);
      cnv.parent('roomApp');
      p.textFont('Gowun Dodum');
      roomTint = p.color(...currentEmotion.color);
      initParticles(p);
      loadLog();
    };

    // ── Draw loop ──────────────────────────────────
    p.draw = function() {
      p.background(255, 247, 223);
      let sw = p.width * 0.27;
      drawRoom(p, sw, 0, p.width - sw, p.height);
      drawTimeline(p, 22, p.height - 180, sw - 44, 140);
    };

    p.windowResized = function() {
      p.resizeCanvas(window.innerWidth, window.innerHeight);
    };


    // ── 파티클 초기화 ───────────────────────────────
    function initParticles(p) {
      rainDrops  = Array.from({ length: 90 }, () => ({
        x: p.random(), y: p.random(),
        speed: p.random(4, 8), len: p.random(8, 18),
      }));
      snowflakes = Array.from({ length: 70 }, () => ({
        x: p.random(), y: p.random(),
        speed: p.random(.45, 1.3), size: p.random(2, 5), phase: p.random(p.TWO_PI),
      }));
    }


    // ══════════════════════════════
    //   방 전체
    // ══════════════════════════════
    function drawRoom(p, x, y, w, h) {
      roomTint = p.lerpColor(roomTint, p.color(...currentEmotion.color), 0.04);
      let floorTop = h * 0.64;

      // 벽 색상 tint
      p.noStroke();
      p.fill(p.red(roomTint), p.green(roomTint), p.blue(roomTint), 72);
      p.rect(x + 20, 28, w - 40, floorTop - 20, 28);

      // 바닥
      p.fill(241, 210, 167);
      p.quad(x+60, floorTop, p.width-60, floorTop, p.width-28, p.height-30, x+28, p.height-30);
      p.stroke(210, 171, 126, 90); p.strokeWeight(1);
      for (let i = 0; i < 7; i++) {
        let yy = p.map(i, 0, 6, floorTop + 18, p.height - 60);
        p.line(x + 44, yy, p.width - 42, yy + i * 3);
      }

      // 가구 배치
      drawWindow  (p, x + w*.15, h*.13,  w*.26, h*.3);
      drawWardrobe(p, x + w*.72, h*.2,   w*.13, h*.4);
      drawDesk    (p, x + w*.5,  h*.42,  w*.22, h*.16);
      drawBed     (p, x + w*.14, h*.5,   w*.28, h*.21);
      drawLamp    (p, x + w*.52, h*.11);
      drawCharacter(p, x + w*.52, h*.54);
    }


    // ── 창문 ───────────────────────────────────────
    function drawWindow(p, wx, wy, ww, wh) {
      p.noStroke(); p.fill(109, 158, 190); p.rect(wx-8, wy-8, ww+16, wh+16, 18);
      // 클리핑으로 하늘 그리기
      p.drawingContext.save();
      p.drawingContext.beginPath();
      p.drawingContext.roundRect(wx, wy, ww, wh, 14);
      p.drawingContext.clip();
      drawWindowSky(p, wx, wy, ww, wh);
      p.drawingContext.restore();
      // 창틀
      p.stroke(255, 255, 255, 190); p.strokeWeight(5); p.noFill();
      p.rect(wx, wy, ww, wh, 14);
      p.line(wx + ww/2, wy + 6,  wx + ww/2, wy + wh - 6);
      p.line(wx + 6,    wy + wh/2, wx + ww - 6, wy + wh/2);
    }

    function drawWindowSky(p, wx, wy, ww, wh) {
      p.noStroke();
      // 날씨별 하늘색
      if      (currentWeather.name === 'rain')   p.fill(91,  128, 161);
      else if (currentWeather.name === 'snow')   p.fill(201, 226, 238);
      else if (currentWeather.name === 'cloudy') p.fill(181, 208, 221);
      else                                       p.fill(147, 210, 241);
      p.rect(wx, wy, ww, wh);

      // 맑음: 태양
      if (currentWeather.name === 'sunny') {
        p.fill(255, 218, 86); p.ellipse(wx + ww*.72, wy + wh*.3, 52, 52);
        p.stroke(255, 230, 128, 160); p.strokeWeight(3);
        for (let a = 0; a < p.TWO_PI; a += p.PI/6)
          p.line(wx+ww*.72 + p.cos(a)*36, wy+wh*.3 + p.sin(a)*36,
                 wx+ww*.72 + p.cos(a)*52, wy+wh*.3 + p.sin(a)*52);
      }

      // 구름 (맑음 / 흐림)
      if (currentWeather.name === 'cloudy' || currentWeather.name === 'sunny') {
        drawCloud(p, wx + ww*.32, wy + wh*.38, 1);
        drawCloud(p, wx + ww*.68, wy + wh*.62, .72);
      }

      // 비
      if (currentWeather.name === 'rain') {
        p.stroke(210, 230, 245, 190); p.strokeWeight(2);
        rainDrops.forEach(d => {
          let px = wx + d.x * ww;
          d.y += d.speed / wh;
          if (d.y > 1.1) d.y = -0.1;
          p.line(px, wy + d.y*wh, px - 6, wy + d.y*wh + d.len);
        });
      }

      // 눈
      if (currentWeather.name === 'snow') {
        p.noStroke(); p.fill(255, 255, 255, 210);
        snowflakes.forEach(s => {
          s.y += s.speed / wh;
          if (s.y > 1.05) s.y = -0.05;
          let px = wx + s.x*ww + Math.sin(p.frameCount*.025 + s.phase) * 12;
          p.ellipse(px, wy + s.y*wh, s.size, s.size);
        });
      }
    }

    function drawCloud(p, x, y, s) {
      p.noStroke(); p.fill(255, 255, 255, 205);
      p.ellipse(x,       y,      48*s, 30*s);
      p.ellipse(x+22*s,  y-8*s,  42*s, 34*s);
      p.ellipse(x+45*s,  y,      50*s, 30*s);
      p.rect(x - 3*s, y - 2*s, 52*s, 17*s, 10*s);
    }


    // ── 침대 ───────────────────────────────────────
    function drawBed(p, x, y, w, h) {
      p.noStroke();
      p.fill(151, 111, 90);  p.rect(x, y - h*.25, w, h*.32, 13); // 프레임
      p.fill(255, 255, 255); p.rect(x, y,          w, h*.42, 8);  // 베개
      p.fill(156, 198, 224); p.rect(x, y + h*.18,  w, h*.6,  11); // 이불
      p.fill(245);
      p.rect(x + w*.05, y + h*-.09, 120, 50, 11);
      p.rect(x + w*.53, y + h*-.09, 120, 50, 11);
    }

    // ── 책상 ───────────────────────────────────────
    function drawDesk(p, x, y, w, h) {
      y += 25;
      p.noStroke();
      p.fill(154, 116, 79); p.rect(x - 40, y + h*.72, w - 20, 20, 4); // 상판
      p.fill(112, 82, 59);                                               // 다리
      p.rect(x - 40,    y + h*.8, 10, h*.6, 4);
      p.rect(x + w - 70, y + h*.8, 10, h*.6, 4);
      p.fill(255, 250, 232); p.rect(x + w*.05, y + 93, w*.45, 55, 4);  // 노트북
      p.fill(95, 123, 142);  p.rect(x + w*.14, y + 149, w*.28, 5, 3);  // 받침
    }

    // ── 옷장 ───────────────────────────────────────
    function drawWardrobe(p, x, y, w, h) {
      p.noStroke();
      p.fill(189, 145, 105); p.rect(x, y, w, h, 16);
      p.fill(203, 162, 121);
      p.rect(x + 8,      y + 12, w/2 - 10, h - 22, 10);
      p.rect(x + w/2 + 2, y + 12, w/2 - 10, h - 22, 10);
      p.fill(111, 82, 61);
      p.ellipse(x + w*.45, y + h*.5, 7, 7);
      p.ellipse(x + w*.58, y + h*.5, 7, 7);
    }

    // ── 스탠드 조명 ─────────────────────────────────
    function drawLamp(p, x, y) {
      p.push(); p.translate(x, y);
      p.noStroke(); p.fill(255, 232, 146, 90); p.ellipse(0, 52, 210, 110); // 빛
      p.fill(255, 209, 90);  p.ellipse(0, 0, 42, 26);                       // 갓
      p.fill(255, 236, 165); p.triangle(-42, 28, 42, 28, 0, 4);
      p.stroke(125, 102, 75, 130); p.line(0, -80, 0, -12);                  // 줄기
      p.pop();
    }


    // ══════════════════════════════
    //   캐릭터
    // ══════════════════════════════
    function drawCharacter(p, x, y) {
      p.push(); p.translate(x, y);
      let bounce = Math.sin(p.frameCount * 0.06) * 3;

      // ── 그림자 ──
      p.noStroke(); p.fill(80, 62, 52, 28);
      p.ellipse(0, 148, 118, 22);

      // ── 몸통 (셔츠) ──
      p.fill(120, 180, 210);
      p.rect(-35, 55 + bounce, 70, 88, 32);

      // ── 얼굴 ──
      p.fill(255, 218, 190);
      p.ellipse(0, 25 + bounce, 70, 74);

      // ── 머리카락 ──
      p.fill(80, 58, 48);
      p.arc(0, 10 + bounce, 76, 68, p.PI, p.TWO_PI);

      // ── 귀 ──
      p.fill(255, 218, 190);
      p.ellipse(-38, 26 + bounce, 14, 18);
      p.ellipse( 38, 26 + bounce, 14, 18);

      // 감정별 표정 & 동작
      p.stroke(80, 58, 48); p.strokeWeight(2.5); p.noFill();

      if (currentEmotion.icon === '😢') {
        p.line(-18, 22+bounce, -8, 20+bounce);
        p.line(  8, 20+bounce, 18, 22+bounce);
        p.arc(0, 48+bounce, 22, 16, p.PI, p.TWO_PI);
        p.noStroke(); p.fill(109, 170, 225, 150); p.ellipse(18, 34+bounce, 5, 10);

      } else if (currentEmotion.icon === '😴') {
        p.line(-20, 25+bounce, -8, 25+bounce);
        p.line(  8, 25+bounce, 20, 25+bounce);
        p.arc(0, 45+bounce, 20, 12, 0, p.PI);
        p.noStroke(); p.fill(90, 90, 130);
        p.textSize(18); p.text('zZ', 30, -5+bounce);

      } else if (currentEmotion.icon === '😤') {
        p.line(-22, 18+bounce, -8, 23+bounce);
        p.line(  8, 23+bounce, 22, 18+bounce);
        p.line(-10, 48+bounce, 10, 48+bounce);

      } else {
        p.point(-15, 25+bounce);
        p.point( 15, 25+bounce);
        p.arc(0, 41+bounce, 28, 18, 0, p.PI);
      }

      // 팔
      p.stroke(255, 218, 190); p.strokeWeight(11);
      if (currentEmotion.icon === '🔥' || currentEmotion.icon === '✨') {
        p.line(-34, 80+bounce, -62, 45+bounce + Math.sin(p.frameCount*.12)*5);
        p.line( 34, 80+bounce,  62, 45+bounce + Math.cos(p.frameCount*.12)*5);
      } else {
        p.line(-34, 82+bounce, -54, 112+bounce);
        p.line( 34, 82+bounce,  54, 112+bounce);
      }

      drawBubble(p, 0, -54 + bounce);
      p.pop();
    }

    // ── 말풍선 ─────────────────────────────────────
    function drawBubble(p, x, y) {
      p.push(); p.translate(x, y);
      p.noStroke(); p.fill(255, 255, 255, 230);
      p.rect(-48, -34, 96, 50, 18);
      p.triangle(-10, 12, 4, 12, -3, 27);
      p.fill(70, 55, 45); p.textAlign(p.CENTER, p.CENTER);
      p.textSize(24); p.text(currentEmotion.icon, 0, -10);
      p.textSize(11); p.text(currentEmotion.name, 0, 11);
      p.pop();
    }


    // ══════════════════════════════
    //   감정 타임라인 (사이드바 하단)
    // ══════════════════════════════
    function drawTimeline(p, x, y, w, h) {
      if (w < 160) return;
      p.push();
      p.noStroke(); p.fill(255, 255, 255, 140); p.rect(x-8, y-10, w+16, h+40, 20);
      p.fill(85, 73, 61); p.textSize(12); p.textStyle(p.BOLD);
      p.text('감정 흐름 타임라인', x, y+2);
      p.textStyle(p.NORMAL);

      let gx = x+10, gy = y+30, gw = w-20, gh = h-44;
      p.stroke(159, 134, 102, 80); p.strokeWeight(1);
      p.line(gx, gy+gh, gx+gw, gy+gh);
      p.line(gx, gy,    gx,    gy+gh);

      if (emotionLog.length === 0) {
        p.noStroke(); p.fill(135, 119, 101); p.textSize(11);
        p.text('기록하기를 누르면 여기에 감정이 쌓여!', gx+6, gy+gh/2);
        p.pop(); return;
      }

      // 꺾은선
      p.noFill(); p.stroke(77, 132, 168); p.strokeWeight(3);
      p.beginShape();
      emotionLog.forEach((d, i) => {
        let px = emotionLog.length === 1
          ? gx + gw/2
          : p.map(i, 0, emotionLog.length-1, gx+8, gx+gw-8);
        let py = p.map(d.score, 1, 5, gy+gh, gy+6);
        p.vertex(px, py);
      });
      p.endShape();

      // 점 & 라벨
      emotionLog.forEach((d, i) => {
        let px = emotionLog.length === 1
          ? gx + gw/2
          : p.map(i, 0, emotionLog.length-1, gx+8, gx+gw-8);
        let py = p.map(d.score, 1, 5, gy+gh, gy+6);
        p.noStroke(); p.fill(255, 255, 255); p.ellipse(px, py, 26, 26);
        p.textAlign(p.CENTER, p.CENTER); p.textSize(14); p.text(d.emotion, px, py);
        p.fill(120, 103, 86); p.textSize(9); p.text(d.time, px, gy+gh+14);
      });

      p.pop();
    }

  }); // end new p5
}
