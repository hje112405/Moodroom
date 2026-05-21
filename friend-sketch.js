// ══════════════════════════════
//   FRIEND SKETCH — 친구 캐릭터 오버레이
//   roomApp 위에 독립 p5 인스턴스로 렌더링.
//   - 내 캐릭터(중앙)와 나란히, 친구 캐릭터는 오른쪽에 배치
//   - 공감 버튼 시 하트 파티클 이펙트 발동
// ══════════════════════════════
//
//  [AI 사용 내역 — friend-sketch.js]
//  AI 사용 비율: 약 75%
//
//  구현 도움 (AI):
//    - 투명 캔버스 오버레이: p.clear() + pointer-events:none으로
//      메인 스케치 위에 클릭을 통과시키며 겹치는 기법
//    - 친구 캐릭터 본체 드로잉 (그림자·몸통·얼굴·머리·귀·팔)
//    - 감정 아이콘별 표정 분기 (🥰 하트눈, ✨ 반짝이, 🫧 반쯤 감긴 눈 등)
//    - bezierVertex()로 하트 모양 그리기
//    - 공감 이펙트: 파티클 spawn → 중력 적용 → alpha 감소 → 제거 사이클
//    - 전역 플래그(empathyTriggered)로 외부(app.js)에서
//      draw 루프 안 이펙트를 안전하게 트리거하는 패턴
//    - windowResized에서 cx/cy 재계산으로 반응형 위치 유지
//
//  직접 작업:
//    - 친구 캐릭터를 오른쪽에 배치하는 레이아웃 기획
//    - 공감 이펙트를 하트 파티클로 표현하자는 아이디어
//    - 각 친구의 외형 색상(피부·머리·셔츠) 방향성 결정
//    - 이름 태그 디자인 컨셉
//
// ══════════════════════════════

let friendSketch     = null;   // p5 인스턴스 (외부에서 remove 가능하도록)
let empathyParticles = [];     // 하트 파티클 배열
let empathyTriggered = false;  // 이펙트 트리거 플래그


/** app.js의 enterFriendRoom()에서 호출 */
function startFriendSketch(friend) {
  // 이미 실행 중이면 제거 후 재시작
  if (friendSketch) { friendSketch.remove(); friendSketch = null; }

  empathyParticles = [];
  empathyTriggered = false;

  friendSketch = new p5(function(p) {

    // 캐릭터 위치 (오른쪽, 내 캐릭터의 반대편)
    let cx, cy;

    // ── Setup ──────────────────────────────────────
    p.setup = function() {
      let cnv = p.createCanvas(window.innerWidth, window.innerHeight);
      cnv.parent('roomApp');          // roomApp 위에 쌓임
      cnv.style('position', 'absolute');
      cnv.style('top', '0');
      cnv.style('left', '0');
      cnv.style('pointer-events', 'none'); // 클릭 통과
      p.textFont('Gowun Dodum');

      // 내 캐릭터(중앙 ~52% 지점)의 오른쪽 공간에 배치
      let sw = p.width * 0.27;  // 사이드바 폭
      let roomW = p.width - sw;
      cx = sw + roomW * 0.78;   // 오른쪽 영역
      cy = p.height * 0.54;
    };

    p.windowResized = function() {
      p.resizeCanvas(window.innerWidth, window.innerHeight);
      let sw = p.width * 0.27;
      let roomW = p.width - sw;
      cx = sw + roomW * 0.78;
      cy = p.height * 0.54;
    };

    // ── Draw loop ──────────────────────────────────
    p.draw = function() {
      p.clear(); // 배경 투명 — 메인 스케치가 비쳐야 함

      // 공감 이펙트 트리거 처리
      if (empathyTriggered) {
        spawnHearts(p, cx, cy);
        empathyTriggered = false;
      }

      drawFriendCharacter(p, cx, cy, friend);
      drawNameTag(p, cx, cy, friend.name);
      updateHearts(p);
    };


    // ══════════════════════════════
    //   친구 캐릭터 본체
    // ══════════════════════════════
    function drawFriendCharacter(p, x, y, f) {
      p.push(); p.translate(x, y);

      // 내 캐릭터와 위상 다르게 (0.5 오프셋)
      let bounce = Math.sin(p.frameCount * 0.06 + 1.8) * 3;

      // ── 그림자 ──
      p.noStroke(); p.fill(80, 62, 52, 28);
      p.ellipse(0, 148, 118, 22);

      // ── 몸통 (셔츠) ──
      p.fill(...f.shirtColor);
      p.rect(-35, 55 + bounce, 70, 88, 32);

      // ── 얼굴 ──
      p.fill(...f.skinTone);
      p.ellipse(0, 25 + bounce, 70, 74);

      // ── 머리카락 ──
      p.fill(...f.hairColor);
      p.arc(0, 10 + bounce, 76, 68, p.PI, p.TWO_PI);

      // ── 귀 ──
      p.fill(...f.skinTone);
      p.ellipse(-38, 26 + bounce, 14, 18);
      p.ellipse( 38, 26 + bounce, 14, 18);

      // ── 표정 — 감정별 ──
      p.stroke(80, 58, 48); p.strokeWeight(2.5); p.noFill();
      const icon = f.emotionIcon;

      if (icon === '😢') {
        p.line(-18, 22+bounce, -8, 20+bounce);
        p.line(  8, 20+bounce, 18, 22+bounce);
        p.arc(0, 48+bounce, 22, 16, p.PI, p.TWO_PI);
        p.noStroke(); p.fill(109, 170, 225, 160);
        p.ellipse(17, 34+bounce, 5, 10);

      } else if (icon === '😴') {
        p.line(-20, 25+bounce, -8, 25+bounce);
        p.line(  8, 25+bounce, 20, 25+bounce);
        p.arc(0, 45+bounce, 20, 12, 0, p.PI);
        p.noStroke(); p.fill(90, 90, 130);
        p.textSize(18); p.text('zZ', 32, -5+bounce);

      } else if (icon === '😤') {
        p.line(-22, 18+bounce, -8, 23+bounce);
        p.line(  8, 23+bounce, 22, 18+bounce);
        p.line(-10, 48+bounce, 10, 48+bounce);

      } else if (icon === '🥰') {
        // 반짝이는 하트 눈
        p.noStroke();
        p.fill(220, 80, 120);
        drawHeart(p, -18, 18+bounce, 8);
        drawHeart(p,  10, 18+bounce, 8);
        p.stroke(80, 58, 48); p.strokeWeight(2.5); p.noFill();
        p.arc(0, 42+bounce, 28, 18, 0, p.PI);

      } else if (icon === '✨') {
        p.point(-15, 25+bounce);
        p.point( 15, 25+bounce);
        p.arc(0, 41+bounce, 28, 18, 0, p.PI);
        // 반짝이
        p.noStroke(); p.fill(255, 230, 50, 200);
        p.textSize(14);
        p.text('✦', -36, -2+bounce + Math.sin(p.frameCount*.08)*4);
        p.text('✦',  34, 10+bounce + Math.cos(p.frameCount*.10)*4);

      } else if (icon === '🔥') {
        p.point(-15, 25+bounce);
        p.point( 15, 25+bounce);
        p.arc(0, 41+bounce, 28, 18, 0, p.PI);

      } else if (icon === '🫧') {
        // 멍한 눈 (반쯤 감김)
        p.line(-18, 26+bounce, -8, 26+bounce);
        p.line(  8, 26+bounce, 18, 26+bounce);
        p.arc(0, 44+bounce, 20, 10, 0, p.PI);

      } else {
        // 기본 (평온)
        p.point(-15, 25+bounce);
        p.point( 15, 25+bounce);
        p.arc(0, 41+bounce, 28, 18, 0, p.PI);
      }

      // ── 팔 ──
      p.stroke(...f.skinTone); p.strokeWeight(11);
      if (icon === '🔥' || icon === '✨') {
        // 들어올린 팔
        p.line(-34, 80+bounce, -62, 45+bounce + Math.sin(p.frameCount*.12)*5);
        p.line( 34, 80+bounce,  62, 45+bounce + Math.cos(p.frameCount*.12)*5);
      } else if (icon === '🥰') {
        // 살짝 벌린 팔
        p.line(-34, 80+bounce, -58, 62+bounce + Math.sin(p.frameCount*.08)*3);
        p.line( 34, 80+bounce,  58, 62+bounce + Math.cos(p.frameCount*.08)*3);
      } else {
        p.line(-34, 82+bounce, -54, 112+bounce);
        p.line( 34, 82+bounce,  54, 112+bounce);
      }

      // ── 말풍선 ──
      drawFriendBubble(p, 0, -58+bounce, f);

      p.pop();
    }


    // ── 말풍선 ─────────────────────────────────────
    function drawFriendBubble(p, x, y, f) {
      p.push(); p.translate(x, y);
      p.noStroke(); p.fill(255, 255, 255, 230);
      p.rect(-48, -34, 96, 50, 18);
      // 꼬리 — 오른쪽 캐릭터이므로 왼쪽으로
      p.triangle(-10, 12, 4, 12, -3, 27);
      p.fill(70, 55, 45); p.textAlign(p.CENTER, p.CENTER);
      p.textSize(22); p.text(f.emotionIcon, 0, -12);
      p.textSize(10); p.text(f.name, 0, 10);
      p.pop();
    }


    // ── 이름 태그 ────────────────────────────────────
    function drawNameTag(p, x, y, name) {
      p.push();
      p.noStroke(); p.fill(180, 130, 230, 200);
      p.rect(x - 28, y + 162, 56, 22, 11);
      p.fill(255); p.textAlign(p.CENTER, p.CENTER);
      p.textSize(11); p.text(name, x, y + 173);
      p.pop();
    }


    // ── 하트 모양 헬퍼 ──────────────────────────────
    // col: [r, g, b] or [r, g, b, a]  — fill은 호출 전에 설정해도 되고, 여기서 덮어써도 됨
    function drawHeart(p, x, y, size) {
      // fill은 호출부에서 미리 설정
      p.beginShape();
      p.vertex(x, y + size * 0.35);
      p.bezierVertex(x,          y - size * 0.1, x - size, y - size * 0.1, x - size, y + size * 0.35);
      p.bezierVertex(x - size,   y + size * 0.75, x,        y + size * 1.25, x,        y + size * 1.25);
      p.bezierVertex(x,          y + size * 1.25, x + size, y + size * 0.75, x + size, y + size * 0.35);
      p.bezierVertex(x + size,   y - size * 0.1, x,        y - size * 0.1, x,        y + size * 0.35);
      p.endShape(p.CLOSE);
    }


    // ══════════════════════════════
    //   하트 파티클 (공감 이펙트)
    // ══════════════════════════════

    /** 공감 버튼 클릭 → app.js에서 triggerEmpathyEffect() 호출 */
    function spawnHearts(p, x, y) {
      for (let i = 0; i < 22; i++) {
        empathyParticles.push({
          x: x + p.random(-20, 20),
          y: y + p.random(-30, 10),
          vx: p.random(-3.2, 3.2),
          vy: p.random(-6, -1.5),
          size: p.random(10, 22),
          alpha: 255,
          col: p.random() > 0.5 ? [255, 140, 190] : [255, 200, 100],
          gravity: p.random(0.06, 0.14),
        });
      }
    }

    function updateHearts(p) {
      p.noStroke();
      empathyParticles = empathyParticles.filter(h => h.alpha > 0);
      empathyParticles.forEach(h => {
        h.x  += h.vx;
        h.y  += h.vy;
        h.vy += h.gravity;
        h.alpha -= 3.5;
        const a = Math.max(0, h.alpha);
        p.fill(h.col[0], h.col[1], h.col[2], a);
        drawHeart(p, h.x - h.size / 2, h.y - h.size / 2, h.size / 2);
      });
    }

  }); // end new p5
}


/** app.js의 leaveFriendRoom()에서 호출 */
function stopFriendSketch() {
  if (friendSketch) {
    friendSketch.remove();
    friendSketch = null;
  }
  empathyParticles = [];
  empathyTriggered = false;
}


/** app.js의 sendEmpathy()에서 호출 */
function triggerEmpathyEffect() {
  empathyTriggered = true;
}
