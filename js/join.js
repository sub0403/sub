/* =========================================================
   join.js - 회원가입 폼 (실시간 입력 검사)
   사용 이벤트: focus, blur, input, change, submit, reset
   ========================================================= */
const USED_IDS = ["admin", "test", "hansung", "song"];   // 이미 있는 아이디라고 가정

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("joinForm");
  const $ = function (id) { return document.getElementById(id); };

  // 메시지 표시 도우미
  function setMsg(id, text, type) {
    const el = $(id);
    el.textContent = text;
    el.className = "msg" + (type ? " " + type : "");
  }
  function mark(input, ok) {
    input.classList.toggle("good", ok);
    input.classList.toggle("bad", !ok);
  }

  /* ---------- [focus] / [blur] : 입력 칸에 들어가고 나올 때 ---------- */
  form.querySelectorAll("input[type=text], input[type=password], input[type=email], input[type=tel], input[type=date], select, textarea")
    .forEach(function (el) {
      el.addEventListener("focus", function () { el.classList.add("focused"); });
      el.addEventListener("blur", function () {
        el.classList.remove("focused");
        if (el.id === "userId") checkId();
        if (el.id === "userName") checkName();
        if (el.id === "email") checkEmail();
      });
    });

  /* ---------- 검사 함수들 ---------- */
  function checkId() {
    const v = $("userId").value.trim();
    if (v === "") { setMsg("idMsg", "아이디를 입력해 주세요.", "err"); mark($("userId"), false); return false; }
    if (!/^[a-zA-Z0-9]{4,12}$/.test(v)) { setMsg("idMsg", "영문과 숫자로 4~12자만 쓸 수 있어요. (" + v.length + "자)", "err"); mark($("userId"), false); return false; }
    if (USED_IDS.includes(v.toLowerCase())) { setMsg("idMsg", "'" + v + "'는 이미 사용 중인 아이디예요.", "err"); mark($("userId"), false); return false; }
    setMsg("idMsg", "✔ 사용할 수 있는 아이디예요!", "ok"); mark($("userId"), true); return true;
  }

  function checkPw() {
    const v = $("pw").value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[a-zA-Z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^a-zA-Z0-9]/.test(v)) score++;
    if (v.length >= 12) score++;

    const bar = $("pwBar");
    const levels = [
      { w: "10%", c: "#dc2626", t: "아주 약함" },
      { w: "25%", c: "#dc2626", t: "약함" },
      { w: "45%", c: "#f59e0b", t: "보통" },
      { w: "65%", c: "#eab308", t: "괜찮음" },
      { w: "85%", c: "#16a34a", t: "강함" },
      { w: "100%", c: "#15803d", t: "아주 강함" }
    ];
    const lv = v === "" ? { w: "0", c: "", t: "" } : levels[score];
    bar.style.width = lv.w;
    bar.style.backgroundColor = lv.c;

    const ok = v.length >= 8 && /[a-zA-Z]/.test(v) && /[0-9]/.test(v);
    if (v === "") setMsg("pwMsg", "");
    else setMsg("pwMsg", "보안 강도: " + lv.t + (ok ? "" : " · 영문과 숫자를 섞어 8자 이상 써 주세요."), ok ? "ok" : "err");
    mark($("pw"), ok);
    return ok;
  }

  function checkPw2() {
    const a = $("pw").value, b = $("pw2").value;
    if (b === "") { setMsg("pw2Msg", "비밀번호를 한 번 더 입력해 주세요.", "err"); mark($("pw2"), false); return false; }
    if (a !== b) { setMsg("pw2Msg", "✘ 비밀번호가 서로 달라요.", "err"); mark($("pw2"), false); return false; }
    setMsg("pw2Msg", "✔ 비밀번호가 일치해요.", "ok"); mark($("pw2"), true); return true;
  }

  function checkName() {
    const ok = $("userName").value.trim().length >= 2;
    setMsg("nameMsg", ok ? "" : "이름을 2글자 이상 입력해 주세요.", ok ? "" : "err");
    mark($("userName"), ok);
    return ok;
  }

  function checkEmail() {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("email").value.trim());
    setMsg("emailMsg", ok ? "✔ 올바른 이메일 형식이에요." : "이메일 형식이 아니에요. (예: id@host.com)", ok ? "ok" : "err");
    mark($("email"), ok);
    return ok;
  }

  function checkGender() {
    const ok = form.querySelector("input[name=gender]:checked") !== null;
    setMsg("genderMsg", ok ? "" : "성별을 골라 주세요.", ok ? "" : "err");
    return ok;
  }

  function checkInterest() {
    const n = form.querySelectorAll("input[name=interest]:checked").length;
    setMsg("interestMsg", n > 0 ? "✔ " + n + "개를 골랐어요." : "1개 이상 골라 주세요.", n > 0 ? "ok" : "err");
    return n > 0;
  }

  function checkAgree() {
    const ok = $("agree").checked;
    setMsg("agreeMsg", ok ? "✔ 동의했어요." : "개인정보 수집에 동의해야 가입할 수 있어요.", ok ? "ok" : "err");
    return ok;
  }

  /* ---------- [input] : 글자를 칠 때마다 바로 검사 ---------- */
  $("userId").addEventListener("input", checkId);
  $("pw").addEventListener("input", function () {
    checkPw();
    if ($("pw2").value) checkPw2();
  });
  $("pw2").addEventListener("input", checkPw2);

  // 전화번호: 숫자만 남기고 '-' 자동 넣기
  $("phone").addEventListener("input", function () {
    const d = this.value.replace(/[^0-9]/g, "").slice(0, 11);
    if (d.length < 4) this.value = d;
    else if (d.length < 8) this.value = d.slice(0, 3) + "-" + d.slice(3);
    else this.value = d.slice(0, 3) + "-" + d.slice(3, 7) + "-" + d.slice(7);
  });

  // 자기소개 글자 수
  $("intro").addEventListener("input", function () {
    setMsg("introMsg", this.value.length + " / 200자", this.value.length >= 180 ? "err" : "");
  });

  // 만족도 별점
  $("rating").addEventListener("input", function () {
    $("ratingStars").textContent = "★".repeat(this.value) + "☆".repeat(5 - this.value);
  });

  /* ---------- [change] : 선택한 값이 바뀔 때 ---------- */
  form.querySelectorAll("input[name=interest]").forEach(function (cb) {
    cb.addEventListener("change", checkInterest);
  });
  form.querySelectorAll("input[name=gender]").forEach(function (r) {
    r.addEventListener("change", function () { setMsg("genderMsg", "✔ " + r.value + " 선택", "ok"); });
  });
  $("grade").addEventListener("change", function () {
    setMsg("gradeMsg", "✔ " + this.value + "을(를) 골랐어요.", "ok");
  });
  $("favColor").addEventListener("change", function () {
    const p = $("colorPreview");
    p.style.backgroundColor = this.value;
    p.textContent = this.value;
  });
  $("birth").addEventListener("change", function () {
    if (!this.value) return;
    const b = new Date(this.value);
    const now = new Date();
    let next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (next < today0) next.setFullYear(now.getFullYear() + 1);
    const left = Math.round((next - today0) / 86400000);
    setMsg("birthMsg", left === 0 ? "🎂 오늘이 생일이네요! 축하해요!" : "🎂 생일까지 " + left + "일 남았어요.", "ok");
  });
  $("agree").addEventListener("change", checkAgree);

  // 사진 미리보기
  $("photoFile").addEventListener("change", function () {
    const file = this.files[0];
    const img = $("previewImg");
    if (!file) { img.style.display = "none"; return; }
    const reader = new FileReader();
    reader.onload = function (e) {
      img.src = e.target.result;
      img.style.display = "inline-block";
    };
    reader.readAsDataURL(file);
  });

  /* ---------- [submit] : 가입하기 버튼 ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();   // 실제로 서버에 보내지 않음

    const results = [checkId(), checkPw(), checkPw2(), checkName(), checkEmail(), checkGender(), checkInterest(), checkAgree()];
    if (results.includes(false)) {
      const first = form.querySelector(".bad, .msg.err");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const interests = Array.from(form.querySelectorAll("input[name=interest]:checked")).map(function (c) { return c.value; });
    const esc = function (s) { return s.replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); };

    openModal("🎉 " + esc($("userName").value) + "님, 가입을 환영합니다!",
      '<table class="info result-table">' +
      "<tr><th>아이디</th><td>" + esc($("userId").value) + "</td></tr>" +
      "<tr><th>이메일</th><td>" + esc($("email").value) + "</td></tr>" +
      "<tr><th>전화번호</th><td>" + (esc($("phone").value) || "-") + "</td></tr>" +
      "<tr><th>생일</th><td>" + ($("birth").value || "-") + "</td></tr>" +
      "<tr><th>성별</th><td>" + form.querySelector("input[name=gender]:checked").value + "</td></tr>" +
      "<tr><th>학년</th><td>" + $("grade").value + "</td></tr>" +
      "<tr><th>관심 분야</th><td>" + interests.join(", ") + "</td></tr>" +
      '<tr><th>좋아하는 색</th><td><span style="display:inline-block;width:18px;height:18px;border-radius:4px;vertical-align:middle;background:' +
        $("favColor").value + ';"></span> ' + $("favColor").value + "</td></tr>" +
      "<tr><th>만족도</th><td>" + $("ratingStars").textContent + "</td></tr>" +
      "</table>" +
      '<p class="note">※ 과제용 페이지라서 입력한 정보는 저장되지 않아요.</p>');
  });

  /* ---------- [reset] : 다시 쓰기 버튼 ---------- */
  form.addEventListener("reset", function () {
    form.querySelectorAll(".msg").forEach(function (m) { m.textContent = ""; m.className = "msg"; });
    form.querySelectorAll(".good, .bad").forEach(function (i) { i.classList.remove("good", "bad"); });
    $("pwBar").style.width = "0";
    $("previewImg").style.display = "none";
    $("colorPreview").style.backgroundColor = "#4682b4";
    $("colorPreview").textContent = "#4682b4";
    setTimeout(function () { $("ratingStars").textContent = "★★★★★"; }, 0);
    setMsg("introMsg", "0 / 200자");
    setMsg("phoneMsg", "숫자만 입력하면 '-'가 자동으로 들어가요.");
    setMsg("interestMsg", "1개 이상 골라 주세요.");
  });
});
