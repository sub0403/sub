/* =========================================================
   common.js - 모든 페이지에서 공통으로 쓰는 스크립트
   사용 이벤트: DOMContentLoaded, click, scroll, keydown
   ========================================================= */

/* ---------- 이번 학기 수업 데이터 (시간표, 홈, 챗봇에서 같이 사용) ----------
   day: 요일 번호 (0=일, 1=월 ... 6=토), start/end: 시작/끝 시각(24시간) */
const COURSES = [
  { day: 6, start: 10, end: 11, name: "대학생활길라잡이 II", sec: "Q", prof: "황영아", room: "-", color: "#4682b4" },
  { day: 6, start: 11, end: 12, name: "C프로그래밍", sec: "N", prof: "윤성림", room: "-", color: "#2f9e8f" },
  { day: 6, start: 13, end: 15, name: "1Term-행정사무실무", sec: "N", prof: "서미정", room: "상상관 605", color: "#7b61c9" },
  { day: 6, start: 15, end: 16, name: "AI와 SW 기초", sec: "Z", prof: "장현주", room: "-", color: "#e07a3f" }
];
const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

/* ---------- 브라우저 저장소 (막혀 있어도 오류가 나지 않게) ---------- */
function saveSetting(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* 저장 불가 시 무시 */ }
}
function loadSetting(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

/* ---------- 다음 수업 찾기 ---------- */
function findNextClass(now) {
  for (let add = 0; add <= 7; add++) {
    const d = new Date(now);
    d.setDate(now.getDate() + add);
    const list = COURSES
      .filter(c => c.day === d.getDay())
      .sort((a, b) => a.start - b.start);
    for (const c of list) {
      const startTime = new Date(d.getFullYear(), d.getMonth(), d.getDate(), c.start, 0, 0);
      if (startTime > now) return { course: c, time: startTime };
    }
  }
  return null;
}

/* 남은 시간을 "2일 3시간 10분" 형태로 */
function formatLeft(ms) {
  const totalMin = Math.floor(ms / 60000);
  const day = Math.floor(totalMin / 1440);
  const hour = Math.floor((totalMin % 1440) / 60);
  const min = totalMin % 60;
  let text = "";
  if (day > 0) text += day + "일 ";
  if (hour > 0 || day > 0) text += hour + "시간 ";
  return text + min + "분";
}

/* ---------- 모달 창 (여러 페이지에서 사용) ---------- */
function openModal(title, html) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = html;
  document.getElementById("modalOverlay").classList.add("open");
}
function closeModal() {
  document.getElementById("modalOverlay").classList.remove("open");
}

/* ---------- 다크 모드 ---------- */
function setDark(isDark) {
  document.body.classList.toggle("dark", isDark);
  const btn = document.getElementById("themeBtn");
  if (btn) btn.textContent = isDark ? "☀️" : "🌙";
  saveSetting("theme", isDark ? "dark" : "light");
}

/* ---------- 화면에 보이면 나타나기 효과 ---------- */
function revealOnScroll() {
  document.querySelectorAll(".reveal").forEach(function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight - 60) {
      el.classList.add("show");
    }
  });
}

/* =========================================================
   [이벤트 1] DOMContentLoaded : HTML을 다 읽은 뒤 초기 설정
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
  // 1) 지금 보고 있는 페이지의 메뉴를 강조
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("#mainNav a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });

  // 2) 저장해 둔 테마 불러오기
  if (loadSetting("theme") === "dark") setDark(true);

  // 3) 모달 창 HTML을 페이지에 추가
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "modalOverlay";
  overlay.innerHTML =
    '<div class="modal" role="dialog" aria-modal="true">' +
    '<button class="modal-close" id="modalClose" aria-label="닫기">×</button>' +
    '<h3 id="modalTitle"></h3><div id="modalBody"></div></div>';
  document.body.appendChild(overlay);

  // [이벤트 2] click : 모달 닫기 (X 버튼 또는 바깥 영역 클릭)
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay || e.target.id === "modalClose") closeModal();
  });

  // [click] 다크 모드 버튼
  document.getElementById("themeBtn").addEventListener("click", function () {
    setDark(!document.body.classList.contains("dark"));
  });

  // [click] 모바일 메뉴 열기/닫기
  document.getElementById("menuToggle").addEventListener("click", function () {
    const nav = document.getElementById("mainNav");
    nav.classList.toggle("open");
    this.textContent = nav.classList.contains("open") ? "✕" : "☰";
  });

  // [click] 맨 위로 버튼
  document.getElementById("topBtn").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // [click] 펼치기/접기 버튼 : data-toggle="상자id"
  document.querySelectorAll("[data-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const box = document.getElementById(btn.dataset.toggle);
      box.classList.toggle("open");
      btn.textContent = box.classList.contains("open") ? btn.dataset.close : btn.dataset.open;
    });
  });

  // [click] 아코디언 (학과소개 교육목표)
  document.querySelectorAll(".acc-head").forEach(function (head) {
    head.addEventListener("click", function () {
      head.parentElement.classList.toggle("open");
    });
  });

  revealOnScroll();
});

/* =========================================================
   [이벤트 3] scroll : 스크롤 위치에 따라 화면 변화
   ========================================================= */
window.addEventListener("scroll", function () {
  const y = window.scrollY;
  document.getElementById("topBtn").classList.toggle("show", y > 300);
  document.querySelector(".site-header").classList.toggle("scrolled", y > 10);
  revealOnScroll();
});

/* =========================================================
   [이벤트 4] keydown : Esc 키로 모달 닫기
   ========================================================= */
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeModal();
});
