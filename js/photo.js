/* =========================================================
   photo.js - 사진 페이지 (필터, 밝기, 확대)
   사용 이벤트: click, input, dblclick, mouseover, mouseout, keydown
   ========================================================= */
const FILTERS = {
  none:  { css: "",                                         name: "원본" },
  gray:  { css: "grayscale(100%)",                          name: "흑백" },
  sepia: { css: "sepia(90%)",                               name: "세피아" },
  vivid: { css: "saturate(170%) contrast(115%)",            name: "선명하게" },
  cool:  { css: "hue-rotate(20deg) saturate(120%)",         name: "시원하게" },
  blur:  { css: "blur(3px)",                                name: "흐리게" }
};

document.addEventListener("DOMContentLoaded", function () {
  const photo = document.getElementById("mainPhoto");
  const caption = document.getElementById("photoCaption");
  const range = document.getElementById("brightRange");
  const rangeValue = document.getElementById("brightValue");
  const buttons = document.querySelectorAll("[data-filter]");
  const keys = Object.keys(FILTERS);

  let current = "none";

  // 필터 + 밝기를 사진에 적용
  function apply() {
    photo.style.filter = FILTERS[current].css + " brightness(" + range.value + "%)";
    rangeValue.textContent = range.value + "%";
    buttons.forEach(function (b) {
      const on = b.dataset.filter === current;
      b.classList.toggle("on", on);
      b.classList.toggle("outline", !on);
    });
  }

  function setFilter(name) {
    current = name;
    apply();
    caption.textContent = "🎨 '" + FILTERS[name].name + "' 필터를 적용했어요";
  }

  // [click] 필터 버튼
  buttons.forEach(function (b) {
    b.addEventListener("click", function () { setFilter(b.dataset.filter); });
  });

  // [input] 밝기 조절 바를 움직일 때마다
  range.addEventListener("input", apply);

  // [dblclick] 더블클릭하면 확대/축소
  photo.addEventListener("dblclick", function () {
    photo.classList.toggle("zoom");
    caption.textContent = photo.classList.contains("zoom") ? "🔍 확대했어요 (다시 더블클릭하면 축소)" : "원래 크기로 돌아왔어요";
  });

  // [mouseover] / [mouseout] 마우스를 올리고 내릴 때
  photo.addEventListener("mouseover", function () {
    caption.textContent = "📸 한성대학교 AI·소프트웨어학과 송의섭입니다! (더블클릭해 보세요)";
  });
  photo.addEventListener("mouseout", function () {
    caption.textContent = "지금 필터: " + FILTERS[current].name + " · 밝기 " + range.value + "%";
  });

  // [keydown] 숫자 1~6 키로 필터 바꾸기
  document.addEventListener("keydown", function (e) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return; // 챗봇 입력 중엔 무시
    const n = Number(e.key);
    if (n >= 1 && n <= keys.length) setFilter(keys[n - 1]);
  });

  // [click] 원래대로
  document.getElementById("resetPhoto").addEventListener("click", function () {
    range.value = 100;
    photo.classList.remove("zoom");
    setFilter("none");
    caption.textContent = "처음 상태로 되돌렸어요 ↺";
  });

  apply();
});
