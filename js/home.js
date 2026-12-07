/* =========================================================
   home.js - 홈 페이지 (타이핑 효과, 시계, 다음 수업 카운트다운)
   사용 이벤트: DOMContentLoaded, click
   ========================================================= */

const TYPING_WORDS = [
  "AI·소프트웨어를 배우는 학생 💻",
  "포스코에서 일하는 직장인 🏭",
  "전기기사 자격 보유자 ⚡",
  "바이올린을 켜는 사람 🎻"
];

document.addEventListener("DOMContentLoaded", function () {
  /* ---------- 1) 타이핑 효과 ---------- */
  const typingEl = document.getElementById("typingText");
  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeStep() {
    const word = TYPING_WORDS[wordIndex];
    // Array.from : 이모지가 깨지지 않게 글자 단위로 나눔
    const letters = Array.from(word);
    charIndex += deleting ? -1 : 1;
    typingEl.textContent = letters.slice(0, charIndex).join("");

    let delay = deleting ? 45 : 110;
    if (!deleting && charIndex === letters.length) { deleting = true; delay = 1600; }
    else if (deleting && charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % TYPING_WORDS.length;
      delay = 400;
    }
    setTimeout(typeStep, delay);
  }
  typeStep();

  /* ---------- 2) 시계 + 다음 수업 카운트다운 (1초마다) ---------- */
  function two(n) { return String(n).padStart(2, "0"); }

  function tick() {
    const now = new Date();
    document.getElementById("clock").textContent =
      two(now.getHours()) + ":" + two(now.getMinutes()) + ":" + two(now.getSeconds());
    document.getElementById("todayText").textContent =
      now.getFullYear() + "년 " + (now.getMonth() + 1) + "월 " + now.getDate() + "일 " + DAY_NAMES[now.getDay()] + "요일";

    const next = findNextClass(now);
    if (next) {
      const sec = Math.floor((next.time - now) / 1000);
      const d = Math.floor(sec / 86400);
      const h = Math.floor((sec % 86400) / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      document.getElementById("countdown").textContent =
        (d > 0 ? d + "일 " : "") + two(h) + ":" + two(m) + ":" + two(s);
      document.getElementById("nextName").textContent =
        DAY_NAMES[next.course.day] + "요일 " + next.course.start + ":00 · " + next.course.name;
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- 3) 방문 횟수 (이 브라우저 기준) ---------- */
  let visits = Number(loadSetting("visits") || 0) + 1;
  saveSetting("visits", visits);
  document.getElementById("visitText").textContent =
    "이 브라우저로 " + visits + "번째 방문하셨어요. 반갑습니다! 😊";

  /* ---------- 4) [click] 챗봇 열기 버튼 ---------- */
  document.getElementById("askBotBtn").addEventListener("click", function () {
    window.openBuddy();
  });
});
