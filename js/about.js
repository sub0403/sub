/* =========================================================
   about.js - 자기소개 페이지 (키워드 클릭 설명)
   사용 이벤트: click
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
  const desc = document.getElementById("keywordDesc");
  const keywords = document.querySelectorAll(".keyword");

  keywords.forEach(function (tag) {
    // [click] 키워드를 누르면 설명을 보여주고 색을 바꿈
    tag.addEventListener("click", function () {
      keywords.forEach(function (t) { t.classList.remove("on"); });
      tag.classList.add("on");
      desc.textContent = tag.textContent + " → " + tag.dataset.desc;
    });
  });
});
