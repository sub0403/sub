/* =========================================================
   violin.js - 바이올린 연주 체험 (Web Audio API)
   ---------------------------------------------------------
   소리 만드는 방법
   톱니파(sawtooth) 발진기 → 저역 통과 필터(날카로운 소리 줄이기)
   → 볼륨(서서히 커지고 작아지게) → 스피커
   + 비브라토: 느린 발진기(5.5Hz)로 음 높이를 살짝 떨리게 함
   사용 이벤트: keydown, keyup, pointerdown, pointerup, pointerleave, click
   ========================================================= */
const NOTES = [
  { key: "a", name: "도", freq: 261.63 },
  { key: "s", name: "레", freq: 293.66 },
  { key: "d", name: "미", freq: 329.63 },
  { key: "f", name: "파", freq: 349.23 },
  { key: "g", name: "솔", freq: 392.00 },
  { key: "h", name: "라", freq: 440.00 },
  { key: "j", name: "시", freq: 493.88 },
  { key: "k", name: "높은 도", freq: 523.25 }
];

// 자동 연주 곡 (저작권이 끝난 곡) : [음 이름 순서 번호, 길이(박)]
const SONGS = {
  twinkle: [[0,1],[0,1],[4,1],[4,1],[5,1],[5,1],[4,2],[3,1],[3,1],[2,1],[2,1],[1,1],[1,1],[0,2]],
  joy: [[2,1],[2,1],[3,1],[4,1],[4,1],[3,1],[2,1],[1,1],[0,1],[0,1],[1,1],[2,1],[2,1.5],[1,0.5],[1,2]]
};

let audioCtx = null;
const playing = {};   // 지금 울리고 있는 음

function startNote(i) {
  if (playing[i]) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const now = audioCtx.currentTime;

  const osc = audioCtx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = NOTES[i].freq;

  // 비브라토 (음 높이를 살짝 떨리게)
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.value = 5.5;
  lfoGain.gain.setValueAtTime(0, now);
  lfoGain.gain.linearRampToValueAtTime(NOTES[i].freq * 0.012, now + 0.35);
  lfo.connect(lfoGain).connect(osc.frequency);

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 2600;
  filter.Q.value = 2;

  const vol = audioCtx.createGain();
  vol.gain.setValueAtTime(0, now);
  vol.gain.linearRampToValueAtTime(0.22, now + 0.09);   // 활을 그을 때처럼 부드럽게 시작

  osc.connect(filter).connect(vol).connect(audioCtx.destination);
  osc.start(now);
  lfo.start(now);
  playing[i] = { osc: osc, lfo: lfo, vol: vol };
  document.querySelectorAll(".vkey")[i].classList.add("playing");
}

function stopNote(i) {
  const p = playing[i];
  if (!p) return;
  const now = audioCtx.currentTime;
  p.vol.gain.cancelScheduledValues(now);
  p.vol.gain.setValueAtTime(p.vol.gain.value, now);
  p.vol.gain.linearRampToValueAtTime(0, now + 0.25);    // 서서히 사라지게
  p.osc.stop(now + 0.3);
  p.lfo.stop(now + 0.3);
  delete playing[i];
  document.querySelectorAll(".vkey")[i].classList.remove("playing");
}

function isTyping(e) {
  return e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA";
}

document.addEventListener("DOMContentLoaded", function () {
  const box = document.getElementById("violinKeys");

  // 건반 버튼 만들기
  NOTES.forEach(function (n, i) {
    const btn = document.createElement("button");
    btn.className = "vkey";
    btn.innerHTML = n.name + "<small>" + n.key.toUpperCase() + "</small>";
    // [pointerdown] 누르고 있는 동안 소리 / [pointerup]·[pointerleave] 떼면 멈춤
    btn.addEventListener("pointerdown", function () { startNote(i); });
    btn.addEventListener("pointerup", function () { stopNote(i); });
    btn.addEventListener("pointerleave", function () { stopNote(i); });
    box.appendChild(btn);
  });

  // [keydown] 키보드를 누르면 소리 시작
  document.addEventListener("keydown", function (e) {
    if (isTyping(e) || e.repeat) return;
    const i = NOTES.findIndex(function (n) { return n.key === e.key.toLowerCase(); });
    if (i !== -1) startNote(i);
  });

  // [keyup] 키보드를 떼면 소리 멈춤
  document.addEventListener("keyup", function (e) {
    const i = NOTES.findIndex(function (n) { return n.key === e.key.toLowerCase(); });
    if (i !== -1) stopNote(i);
  });

  // [click] 자동 연주
  document.querySelectorAll("[data-song]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const song = SONGS[btn.dataset.song];
      const beat = 420;   // 1박 = 0.42초
      let t = 0;
      song.forEach(function (note) {
        setTimeout(function () { startNote(note[0]); }, t);
        setTimeout(function () { stopNote(note[0]); }, t + note[1] * beat - 60);
        t += note[1] * beat;
      });
    });
  });
});
