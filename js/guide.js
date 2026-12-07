/* =========================================================
   guide.js - 채점 안내 페이지
   사용 이벤트: DOMContentLoaded, click
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
  // 지금 접속한 주소(배포 링크)를 보여줌
  const url = location.href.replace(/guide\.html.*$/, "");
  document.getElementById("siteUrl").textContent = url;

  // [click] 다크 모드 바꿔 보기
  document.getElementById("tryDark").addEventListener("click", function () {
    setDark(!document.body.classList.contains("dark"));
  });

  // [click] 의섭봇에게 바로 물어보기
  document.querySelectorAll("[data-ask]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      window.askBuddy(btn.dataset.ask);
    });
  });
});
