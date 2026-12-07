/* =========================================================
   interests.js - 관심사 페이지 (카드 효과, 상세 보기, 좋아요)
   사용 이벤트: mouseover, mouseout, click
   ========================================================= */
const INTEREST_INFO = {
  exercise: {
    title: "💪 운동",
    text: "제 첫 번째 취미는 운동입니다. 일과 공부를 함께 하려면 체력이 중요하기 때문에, 시간이 날 때마다 꾸준히 몸을 움직이려고 합니다."
  },
  youtube: {
    title: "📺 유튜브 시청",
    text: "쉬는 시간에는 유튜브를 즐겨 봅니다. 재미있는 영상으로 머리를 식히기도 하고, 공부에 도움이 되는 강의 영상도 찾아봅니다."
  },
  violin: {
    title: "🎻 바이올린 연주",
    text: "제 특기는 바이올린 연주입니다. 아래 '바이올린 연주 체험'에서 키보드로 직접 소리를 내 볼 수 있어요!"
  },
  ai: {
    title: "💻 AI · 프로그래밍",
    text: "AI·소프트웨어학과에서 C프로그래밍과 AI·SW 기초를 배우고 있습니다. 이 홈페이지와 안내견 챗봇 '의섭봇'도 HTML·CSS·JavaScript로 직접 만들었어요."
  }
};

document.addEventListener("DOMContentLoaded", function () {
  const hint = document.getElementById("interestHint");

  document.querySelectorAll(".interest-card").forEach(function (card) {
    const key = card.dataset.key;
    const info = INTEREST_INFO[key];
    const likeBtn = card.querySelector(".like-btn");
    const likeNum = likeBtn.querySelector("span");

    // 저장된 좋아요 수 불러오기
    let likes = Number(loadSetting("like-" + key) || 0);
    likeNum.textContent = likes;
    if (likes > 0) likeBtn.classList.add("liked");

    // [mouseover] 카드 위에 마우스를 올리면
    card.addEventListener("mouseover", function () {
      card.classList.add("hover");
      hint.textContent = "지금 보고 있는 관심사: " + info.title + "  (누르면 자세히 보기)";
    });

    // [mouseout] 마우스가 카드를 벗어나면
    card.addEventListener("mouseout", function () {
      card.classList.remove("hover");
      hint.textContent = "카드에 마우스를 올려 보세요 👀";
    });

    // [click] 카드를 누르면 모달 창으로 자세히 보기
    card.addEventListener("click", function () {
      let html = "<p>" + info.text + "</p>";
      if (key === "violin") html += '<a class="btn small" href="#violin" onclick="closeModal()">🎻 연주 체험하러 가기</a>';
      openModal(info.title, html);
    });

    // [click] 좋아요 버튼 (카드 클릭과 겹치지 않게 전파를 막음)
    likeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      likes++;
      likeNum.textContent = likes;
      likeBtn.firstChild.textContent = "♥ ";
      likeBtn.classList.add("liked");
      saveSetting("like-" + key, likes);
    });
    if (likes > 0) likeBtn.firstChild.textContent = "♥ ";
  });
});
