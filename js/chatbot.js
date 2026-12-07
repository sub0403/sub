/* =========================================================
   chatbot.js - 안내견 챗봇 "의섭봇" (모든 페이지 오른쪽 아래)
   2000년대 초 PC 도우미 느낌: 직접 그린 픽셀 강아지 + 노란 질문 풍선
   ---------------------------------------------------------
   동작 원리 : 키워드 매칭 기반 규칙형(rule-based) 챗봇
   1) 사용자의 문장에서 띄어쓰기를 없애고 소문자로 바꾼다
   2) 각 '의도(intent)'의 키워드가 문장에 들어 있는지 검사한다
   3) 겹치는 키워드 글자 수가 가장 많은 의도를 골라 답한다
   4) 맞는 의도가 없으면 추천 질문을 보여준다
   사용 이벤트: click, mouseover, input, submit, keydown
   ========================================================= */

const INTENTS = [
  {
    keys: ["안녕", "하이", "반가", "hello", "hi", "헬로"],
    answer: function () {
      return "안녕하세요! 멍! 🐶 저는 송의섭 홈페이지 안내견 <b>의섭봇</b>이에요.<br>궁금한 걸 편하게 물어보세요.";
    }
  },
  {
    keys: ["누구", "이름", "소개", "자기소개", "프로필", "학번"],
    answer: function () {
      return "저는 <b>송의섭</b>(학번 2606006)이에요.<br>한성대학교 미래플러스대학 <b>AI·소프트웨어학과</b>에 다니고 있고, 포스코에서 일하고 있어요." +
        link("about.html", "자기소개 보러 가기");
    }
  },
  {
    keys: ["학과", "학과소개", "전공", "한성", "학교", "대학", "미래플러스"],
    answer: function () {
      return "한성대학교 <b>미래플러스대학 AI·소프트웨어학과</b>예요. AI와 소프트웨어 개발 능력을 함께 갖춘 융합형 실무 인재를 키우는 학과랍니다." +
        link("major.html", "학과소개 보기") + link("https://www.hansung.ac.kr", "한성대 홈페이지 ↗", true);
    }
  },
  {
    keys: ["취미", "운동", "유튜브", "관심", "좋아하"],
    answer: function () {
      return "취미는 <b>운동</b>과 <b>유튜브 시청</b>이에요 💪📺<br>요즘은 AI와 프로그래밍에도 관심이 많아요." +
        link("interests.html", "관심사 보기");
    }
  },
  {
    keys: ["바이올린", "특기", "악기", "연주", "음악"],
    answer: function () {
      return "특기는 <b>바이올린 연주</b>예요 🎻<br>관심사 페이지에서 키보드로 직접 바이올린 소리를 내 볼 수 있어요!" +
        link("interests.html#violin", "바이올린 연주 체험하기");
    }
  },
  {
    keys: ["직장", "회사", "포스코", "posco", "경력", "직업", "하는일", "일해", "전기", "자격", "기사"],
    answer: function () {
      return "현재 <b>포스코</b>에서 일하고 있고, <b>전기기사</b> 자격을 가지고 있어요 ⚡<br>현장 경험에 AI·소프트웨어를 더하는 게 목표예요." +
        link("career.html", "경력 보기");
    }
  },
  {
    keys: ["목표", "꿈", "미래", "앞으로", "계획"],
    answer: function () {
      return "전기 분야 현장 경험에 AI·소프트웨어 지식을 더해서, 설비 데이터를 분석하고 업무를 자동화할 수 있는 <b>융합형 인재</b>가 되는 게 목표예요 🚀" +
        link("career.html", "목표 자세히 보기");
    }
  },
  {
    keys: ["시간표", "수업", "과목", "강의", "듣는", "수강"],
    answer: function () {
      let list = COURSES.map(function (c) {
        return "• " + DAY_NAMES[c.day] + " " + c.start + ":00~" + c.end + ":00 " + c.name;
      }).join("<br>");
      return "이번 학기에는 <b>토요일</b>에 4과목을 들어요 📚<br>" + list + link("timetable.html", "시간표 보기");
    }
  },
  {
    keys: ["다음수업", "언제", "남았", "몇시에", "카운트"],
    answer: function () {
      const next = findNextClass(new Date());
      if (!next) return "등록된 수업이 없어요.";
      const c = next.course;
      return "다음 수업은 <b>" + DAY_NAMES[c.day] + "요일 " + c.start + ":00 「" + c.name + "」</b>이에요.<br>⏰ 지금부터 <b>" +
        formatLeft(next.time - new Date()) + "</b> 남았어요!";
    }
  },
  {
    keys: ["회원가입", "가입", "회원"],
    answer: function () {
      return "회원가입 페이지에서 가입할 수 있어요 📝 입력하는 동안 아이디·비밀번호를 실시간으로 검사해 줘요." +
        link("join.html", "회원가입 하러 가기");
    }
  },
  {
    keys: ["사진", "얼굴", "생김", "외모"],
    answer: function () {
      return "사진 페이지에서 필터와 밝기를 바꿔 볼 수 있어요 📷 사진을 더블클릭하면 확대돼요." +
        link("photo.html", "사진 보러 가기");
    }
  },
  {
    keys: ["연락", "전화", "이메일", "메일", "번호"],
    answer: function () {
      return "📞 010-0000-0000 <span style='color:#777'>(과제용 가상 번호)</span><br>✉️ 2606006@hansung.ac.kr";
    }
  },
  {
    keys: ["과제", "채점", "평가", "체크", "기말", "점수", "교수"],
    answer: function () {
      return "과제 필수 항목이 어디에 어떻게 들어갔는지 <b>채점 안내</b> 페이지에 한눈에 정리해 두었어요 📋" +
        link("guide.html", "채점 안내 보기");
    }
  },
  {
    keys: ["다크", "어둡", "어두운", "밤모드", "테마"],
    answer: function () {
      setDark(true);
      return "다크 모드로 바꿨어요 🌙 다시 밝게 하려면 \"라이트 모드\"라고 말해 주세요.";
    }
  },
  {
    keys: ["라이트", "밝게", "밝은", "낮모드"],
    answer: function () {
      setDark(false);
      return "라이트 모드로 바꿨어요 ☀️";
    }
  },
  {
    keys: ["몇시", "지금시간", "날짜", "오늘", "요일"],
    answer: function () {
      const now = new Date();
      return "지금은 " + (now.getMonth() + 1) + "월 " + now.getDate() + "일 " + DAY_NAMES[now.getDay()] + "요일 " +
        now.getHours() + "시 " + now.getMinutes() + "분이에요 🕒";
    }
  },
  {
    keys: ["너는", "너누구", "챗봇", "원리", "어떻게만들", "봇", "강아지", "멍멍"],
    answer: function () {
      return "멍! 저는 외부 AI 서버 없이 <b>순수 JavaScript</b>로 만든 <b>키워드 매칭 기반 규칙형 챗봇</b>이에요 🤖<br>" +
        "질문에서 띄어쓰기를 없애고, 미리 정해 둔 키워드와 겹치는 글자 수가 가장 많은 답을 골라요. 지금 " +
        INTENTS.length + "가지 질문 유형을 알고 있어요!";
    }
  },
  {
    keys: ["고마", "감사", "땡큐", "thank", "좋네", "최고"],
    answer: function () {
      return "천만에요! 꼬리 흔드는 중이에요 🐶🐾 방문해 주셔서 고마워요!";
    }
  }
];

const SUGGESTIONS = ["채점 안내 보여줘", "자기소개 해줘", "취미가 뭐야?", "다음 수업 언제야?", "어디서 일해?", "학과 소개", "너는 어떻게 만들었어?"];

/* 답변 안의 바로가기 버튼 */
function link(href, label, external) {
  return '<a class="chat-link" href="' + href + '"' + (external ? ' target="_blank"' : "") + ">" + label + "</a>";
}

/* 질문 → 가장 알맞은 답 찾기 */
function findAnswer(question) {
  const q = question.replace(/\s/g, "").toLowerCase();
  let best = null;
  let bestScore = 0;
  INTENTS.forEach(function (intent) {
    let score = 0;
    intent.keys.forEach(function (k) {
      if (q.indexOf(k) !== -1) score += k.length;
    });
    if (score > bestScore) { bestScore = score; best = intent; }
  });
  if (best) return best.answer();
  return "킁킁… 그 질문은 아직 배우는 중이에요 😅<br>'질문 목록' 버튼을 누르면 대답할 수 있는 질문이 나와요!";
}

/* ---------------------------------------------------------
   ★ 도우미 캐릭터 그림 바꾸기 ★
   비워 두면("") 직접 그린 픽셀 강아지가 나옵니다.
   내 그림을 쓰려면 images 폴더에 파일을 넣고 이름을 적으세요.
   예) const BUDDY_IMAGE = "images/buddy.gif";   (움직이는 GIF도 됩니다)
   --------------------------------------------------------- */
const BUDDY_IMAGE = "";

/* ---------------------------------------------------------
   픽셀 강아지 그리기 (직접 디자인한 캐릭터)
   글자 하나 = 픽셀 하나 → SVG 사각형으로 바꿔서 그림
   --------------------------------------------------------- */
const DOG_PIXELS = [
  ".....kkkkkkkkkkkk.....",
  "....kbbbwwwwwwwwwk....",
  "..kkkbbbwwwwwwwwwkkk..",
  ".kdddbbbwwwwwwwwwdddk.",
  ".kdddbbwwwwwwwwwwdddk.",
  ".kdddbehwwwwwwehwdddk.",
  ".kdddbeewwwwwweewdddk.",
  ".kdddwwwwwwwwwwwwdddk.",
  "..kddswwwnnnnwwwsddk..",
  "...kkwwwwwnnwwwwwkk...",
  "....kwwwwkwwkwwwwk....",
  "....kwwwwwppwwwwwk....",
  ".....kkwwwppwwwkk.....",
  ".....kccccyycccck.....",
  ".....kwwwwyywwwwk.....",
  "....kwwwwwwwwwwwwk....",
  "....kwbbwwwwwwwwwk....",
  "....kwbbwwwwwwwwwk....",
  "....kwwkwwwwwwkwwk....",
  "....kkkkkkkkkkkkkk...."
];
const DOG_TAIL = [[18, 16, "d"], [19, 15, "d"], [20, 14, "d"], [18, 17, "k"], [19, 16, "k"], [20, 15, "k"], [19, 14, "k"], [20, 13, "k"], [21, 14, "k"]];
const DOG_COLORS = {
  k: "#3b2a1e", w: "#fff8ee", b: "#c8874a", d: "#8a5a2b", e: "#1a1a1a",
  h: "#ffffff", n: "#1a1a1a", p: "#ff8fa3", s: "#ffc9c9", c: "#2f6fdf", y: "#ffd23f"
};

function dogSVG() {
  let body = "", eyes = "", tail = "";
  DOG_PIXELS.forEach(function (row, y) {
    Array.from(row).forEach(function (ch, x) {
      if (ch === ".") return;
      const rect = '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + DOG_COLORS[ch] + '"/>';
      if (ch === "e" || ch === "h") eyes += rect; else body += rect;
    });
  });
  DOG_TAIL.forEach(function (t) {
    tail += '<rect x="' + t[0] + '" y="' + t[1] + '" width="1.02" height="1.02" fill="' + DOG_COLORS[t[2]] + '"/>';
  });
  return '<svg class="dog" viewBox="0 0 22 20" shape-rendering="crispEdges" aria-hidden="true">' +
    '<g class="tail">' + tail + "</g>" + body + '<g class="eyes">' + eyes + "</g></svg>";
}

/* 이번 방문(탭) 동안만 기억하는 저장소 */
function saveSession(key, value) {
  try { sessionStorage.setItem(key, value); } catch (e) { /* 무시 */ }
}
function loadSession(key) {
  try { return sessionStorage.getItem(key); } catch (e) { return null; }
}

/* 도우미 캐릭터: 그림 파일이 있으면 그 그림, 없으면 픽셀 강아지 */
function buddyHTML() {
  if (BUDDY_IMAGE) {
    // [error] 그림 파일을 못 찾으면 픽셀 강아지로 바꿈
    return '<img class="dog dog-img" src="' + BUDDY_IMAGE + '" alt="의섭봇" ' +
      'onerror="this.outerHTML = dogSVG();">';
  }
  return dogSVG();
}

/* 페이지마다 강아지가 건네는 한마디 */
const PAGE_TIPS = {
  "index.html": "교수님, 위쪽 <b>📋 채점 안내</b>에서 과제 항목을 한눈에 보실 수 있어요!",
  "about.html": "주인님 키워드를 눌러 보세요. 멍멍!",
  "photo.html": "사진을 <b>더블클릭</b>하면 커져요! 🐾",
  "interests.html": "키보드 <b>A~K</b>를 누르면 바이올린 소리가 나요!",
  "major.html": "교육목표 제목을 누르면 펼쳐져요. 멍!",
  "career.html": "아래로 스크롤하면 성장 로드맵이 나타나요!",
  "timetable.html": "수업 칸을 눌러 보세요! 토요일이 제일 바빠요 🐶",
  "join.html": "아이디를 쓰는 동안 제가 바로 검사해 드려요!",
  "guide.html": "항목마다 <b>바로 가기</b>를 누르면 해당 기능으로 이동해요!"
};

/* ---------------------------------------------------------
   도우미 화면 만들기 : 강아지 + 그 위에 뜨는 노란 질문 풍선
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  const wrap = document.createElement("div");
  wrap.innerHTML =
    '<section id="chatPanel" class="help-balloon" aria-label="의섭봇 질문 풍선">' +
    '  <button id="chatClose" class="hb-close" aria-label="닫기">✕</button>' +
    '  <div class="hb-title">멍! 무엇이 궁금하세요?</div>' +
    '  <div id="chatLog" class="hb-log"></div>' +
    '  <div id="chatChips" class="hb-options"></div>' +
    '  <form id="chatForm" class="hb-form">' +
    '    <input id="chatInput" type="text" maxlength="60" placeholder="예) 취미가 뭐야?" autocomplete="off">' +
    '    <div class="hb-btns">' +
    '      <button id="chatList" class="hb-btn" type="button">질문 목록(<u>L</u>)</button>' +
    '      <button id="chatSend" class="hb-btn" type="submit" disabled>물어보기(<u>A</u>)</button>' +
    "    </div>" +
    "  </form>" +
    "</section>" +
    '<div id="buddy" class="buddy">' +
    '  <div id="buddyBalloon" class="balloon"></div>' +
    '  <button id="chatFab" class="buddy-dog" aria-label="의섭봇에게 물어보기">' + buddyHTML() + "</button>" +
    "</div>";
  document.body.appendChild(wrap);

  const balloon = document.getElementById("buddyBalloon");
  const fab = document.getElementById("chatFab");
  
  const panel = document.getElementById("chatPanel");
  const log = document.getElementById("chatLog");
  const options = document.getElementById("chatChips");
  const input = document.getElementById("chatInput");
  const sendBtn = document.getElementById("chatSend");
  let started = false;
  let balloonTimer = null;

  /* 작은 말풍선 잠깐 보여주기 (질문 풍선이 닫혀 있을 때만) */
  function say(html, ms) {
    if (panel.classList.contains("open")) return;
    balloon.innerHTML = html;
    balloon.classList.add("show");
    clearTimeout(balloonTimer);
    balloonTimer = setTimeout(function () { balloon.classList.remove("show"); }, ms || 5000);
  }

  const page = location.pathname.split("/").pop() || "index.html";

  // [mouseover] 강아지에 마우스를 올리면
  fab.addEventListener("mouseover", function () { say("저를 누르면 무엇이든 물어볼 수 있어요! 🐾", 2500); });

  /* 대화 추가 */
  function addBubble(who, content) {
    const div = document.createElement("div");
    div.className = "bubble " + who;
    if (who === "me") div.textContent = content;   // 사용자 입력은 글자 그대로 표시
    else div.innerHTML = content;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  /* 강아지가 고개를 갸웃하며 생각한 뒤 답하기 */
  function botReply(html) {
    const dog = fab.querySelector(".dog");   // 그림이 바뀌었을 수 있어 매번 찾음
    dog.classList.remove("happy");
    dog.classList.add("thinking");
    const typing = addBubble("bot typing", "킁킁… 답을 찾고 있어요");
    setTimeout(function () {
      typing.remove();
      addBubble("bot", html);
      dog.classList.remove("thinking");
      void dog.offsetWidth;          // 애니메이션 다시 시작
      dog.classList.add("happy");
    }, 750);
  }

  /* 파란 구슬 질문 목록 */
  SUGGESTIONS.forEach(function (s) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s;
    // [click] 목록의 질문을 누르면 바로 질문
    b.addEventListener("click", function () { ask(s); });
    options.appendChild(b);
  });

  function toggleList() {
    options.classList.toggle("closed");
  }

  function ask(text) {
    text = text.trim();
    if (!text) return;
    addBubble("me", text);
    input.value = "";
    sendBtn.disabled = true;
    options.classList.add("closed");    // 대화가 시작되면 목록은 접어 둠
    botReply(findAnswer(text));
  }

  function openPanel(focusInput) {
    saveSession("buddyClosed", "0");
    balloon.classList.remove("show");
    // 캐릭터 그림 크기에 맞춰 풍선 높이 조절 (그림을 바꿔도 겹치지 않게)
    panel.style.bottom = (14 + fab.offsetHeight + 18) + "px";
    panel.classList.add("open");
    if (focusInput) input.focus();
    if (!started) {
      started = true;
      const h = new Date().getHours();
      const hi = h < 12 ? "좋은 아침이에요" : h < 18 ? "좋은 오후예요" : "좋은 저녁이에요";
      botReply(hi + "! 🐶 저는 송의섭 홈페이지 안내견 <b>의섭봇</b>이에요.<br>💡 " +
        (PAGE_TIPS[page] || PAGE_TIPS["index.html"]) + "<br>궁금한 건 아래에 적거나 '질문 목록'을 눌러 보세요.");
    }
  }
  function closePanel() {
    saveSession("buddyClosed", "1");   // 닫으면 이번 방문 동안은 닫힌 채로
    panel.classList.remove("open");
    say("필요하면 언제든 불러 주세요! 멍!", 3000);
  }

  // [click] 강아지를 누르면 질문 풍선 열기/닫기
  fab.addEventListener("click", function () {
    if (panel.classList.contains("open")) closePanel(); else openPanel(true);
  });
  document.getElementById("chatClose").addEventListener("click", closePanel);
  document.getElementById("chatList").addEventListener("click", toggleList);

  // [input] 글자를 입력해야 '물어보기' 버튼이 켜짐
  input.addEventListener("input", function () {
    sendBtn.disabled = input.value.trim() === "";
  });

  // [submit] 물어보기 버튼 또는 Enter 키
  document.getElementById("chatForm").addEventListener("submit", function (e) {
    e.preventDefault();
    ask(input.value);
  });

  /* 다른 스크립트에서 의섭봇을 부를 수 있게 공개 */
  window.openBuddy = function () { openPanel(true); };
  window.askBuddy = function (q) { openPanel(false); ask(q); };

  /* ★ 처음부터 의섭봇이 켜진 상태로 시작
     (방문자가 닫았거나 휴대폰처럼 화면이 좁으면 작은 말풍선만 보여줌) */
  if (loadSession("buddyClosed") !== "1" && window.innerWidth > 640) {
    setTimeout(function () { openPanel(false); }, 500);
  } else {
    setTimeout(function () { say(PAGE_TIPS[page] || PAGE_TIPS["index.html"], 6500); }, 1200);
  }

  // [keydown] Esc = 닫기, Alt+L = 질문 목록, Alt+A = 물어보기
  panel.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePanel();
    if (e.altKey && e.key.toLowerCase() === "l") { e.preventDefault(); toggleList(); }
    if (e.altKey && e.key.toLowerCase() === "a") { e.preventDefault(); ask(input.value); }
  });
});
