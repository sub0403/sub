/* =========================================================
   timetable.js - 시간표를 JavaScript로 그리기
   사용 이벤트: DOMContentLoaded, click, mouseover, mouseout
   ========================================================= */
const FIRST_HOUR = 9;    // 표 시작 시각
const LAST_HOUR = 17;    // 표 끝 시각
const TT_DAYS = [1, 2, 3, 4, 5, 6];   // 월 ~ 토

function hourLabel(h) {
  return (h < 12 ? "오전 " : "오후 ") + (h > 12 ? h - 12 : h) + "시";
}

document.addEventListener("DOMContentLoaded", function () {
  const table = document.getElementById("ttTable");
  const today = new Date().getDay();

  /* ---------- 1) 표 머리 (요일) ---------- */
  let html = "<thead><tr><th>시간</th>";
  TT_DAYS.forEach(function (d) {
    html += '<th data-day="' + d + '"' + (d === today ? ' class="today-col"' : "") + ">" +
      DAY_NAMES[d] + (d === today ? " (오늘)" : "") + "</th>";
  });
  html += "</tr></thead><tbody>";

  /* ---------- 2) 시간별 줄 만들기 ---------- */
  for (let h = FIRST_HOUR; h < LAST_HOUR; h++) {
    html += '<tr><th data-hour="' + h + '">' + hourLabel(h) + "</th>";
    TT_DAYS.forEach(function (d) {
      // 이 칸에서 시작하는 수업 찾기
      const c = COURSES.find(function (x) { return x.day === d && x.start === h; });
      // 앞 시간에 시작해서 이어지는 수업이면 칸을 만들지 않음 (rowspan으로 합쳐짐)
      const covered = COURSES.some(function (x) { return x.day === d && x.start < h && h < x.end; });
      if (c) {
        const idx = COURSES.indexOf(c);
        html += '<td class="course" rowspan="' + (c.end - c.start) + '" data-idx="' + idx + '" data-day="' + d + '" data-hour="' + h + '"' +
          ' style="background-color:' + c.color + ';">' +
          "<b>" + c.name + "</b>" + c.start + ":00 ~ " + c.end + ":00<br>" + c.prof + "</td>";
      } else if (!covered) {
        html += '<td data-day="' + d + '" data-hour="' + h + '"' + (d === today ? ' class="today-col"' : "") + "></td>";
      }
    });
    html += "</tr>";
  }
  html += "</tbody>";
  table.innerHTML = html;

  /* ---------- 3) 요약 숫자 ---------- */
  const hours = COURSES.reduce(function (sum, c) { return sum + (c.end - c.start); }, 0);
  const days = [...new Set(COURSES.map(function (c) { return DAY_NAMES[c.day]; }))];
  document.getElementById("statCount").textContent = COURSES.length + "과목";
  document.getElementById("statHours").textContent = hours + "시간";
  document.getElementById("statDays").textContent = days.join(", ") + "요일";

  function updateNext() {
    const next = findNextClass(new Date());
    if (next) document.getElementById("statNext").textContent = formatLeft(next.time - new Date());
  }
  updateNext();
  setInterval(updateNext, 30000);

  /* ---------- 4) [click] 수업 칸을 누르면 자세한 정보 ---------- */
  table.querySelectorAll("td.course").forEach(function (td) {
    td.addEventListener("click", function () {
      table.querySelectorAll("td.course").forEach(function (x) { x.classList.remove("selected"); });
      td.classList.add("selected");
      const c = COURSES[td.dataset.idx];
      document.getElementById("courseDetail").innerHTML =
        '<h3 style="color:' + c.color + ';">📘 ' + c.name + "</h3>" +
        '<table class="info">' +
        "<tr><th>요일</th><td>" + DAY_NAMES[c.day] + "요일</td></tr>" +
        "<tr><th>시간</th><td>" + c.start + ":00 ~ " + c.end + ":00 (" + (c.end - c.start) + "시간)</td></tr>" +
        "<tr><th>분반</th><td>" + c.sec + "</td></tr>" +
        "<tr><th>교수님</th><td>" + c.prof + "</td></tr>" +
        "<tr><th>강의실</th><td>" + c.room + "</td></tr>" +
        "</table>";
    });
  });

  /* ---------- 5) [mouseover]/[mouseout] 칸에 마우스를 올리면 요일·시간 강조 ---------- */
  table.querySelectorAll("tbody td").forEach(function (td) {
    td.addEventListener("mouseover", function () {
      table.querySelector('thead th[data-day="' + td.dataset.day + '"]').classList.add("hl");
      table.querySelector('tbody th[data-hour="' + td.dataset.hour + '"]').classList.add("hl");
    });
    td.addEventListener("mouseout", function () {
      table.querySelectorAll(".hl").forEach(function (x) { x.classList.remove("hl"); });
    });
  });
});
