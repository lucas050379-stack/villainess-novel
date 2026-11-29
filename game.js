// 악역영애 말포이 — 텍스트판. 대본은 story.js(= docs/plan.md 에서 생성), 미니게임은 minigames.js.
// 엔딩 규칙은 tools/balance.py 와 같게 둘 것.
// 게이지: 의심(가문) · 호감(해리) · 헤르미온느 · 지니 · 초(해리와의 관계) · 볼드모트(의심). 시작 값은 학년의 appear
const RIVALS = ["헤르미온느", "지니", "초"];
const RIVAL_MARGIN = 10; // 라이벌이 호감과 이만큼 이내면 엇갈린 마음 — balance.py 와 같게
const DEBUG = location.search.includes("debug");
const KEY = NS + "-save";
const SEEN_KEY = NS + "-endings";
const NUM = "①②③④⑤";
const BEAT = "abcde";

const steps = [];
STORY.forEach((c, ci) => {
  steps.push({ k: "chap", ci });
  c.events.forEach((e, ei) => e.beats.forEach((b, bi) => steps.push({ k: "ev", ci, ei, bi })));
  if (ci < STORY.length - 1) steps.push({ k: "yearend", ci });
});
steps.push({ k: "end" });

const STARS = [];
STORY.forEach((c) => c.events.forEach((e) => e.beats.forEach((b, bi) => b.choices.forEach((ch, i) => {
  if (ch.star) STARS.push([e.id + BEAT[bi], i]);
}))));

// [이름, 등급, 글...] — 목록 순서 = 엔딩 목록 순서
const ENDINGS = {
  "진엔딩": ["운명을 바꾼 아이", "진엔딩",
    "호그와트 전투가 끝난 아침. 대연회장 한가운데서 루시우스와 나시사가 딸을 끌어안는다. 그 옆에 해리가 서 있다.",
    "19년 후 승강장. 드라코니아 포터가 아이들의 목도리를 고쳐 매 준다. 막내의 이름은 세베루스다.",
    "딱총나무 지팡이는 덤블도어의 무덤 곁에 잠들었다. 그 지팡이의 마지막 주인이 누구였는지는 두 사람만 안다.",
    "원작에는 없는 아침이다. 매번 드라코니아는 운명이 정해 둔 길 대신 다른 길을 골랐고, 마지막에는 해리 옆에 섰다."],
  "해리": ["해리 엔딩", "성공",
    "19년 후, 킹스 크로스 9와 3/4 승강장. 드라코니아는 아이들의 목도리를 고쳐 매 주고, 해리가 그 옆에서 웃는다.",
    "승강장 건너편에서 루시우스 말포이가 어색하게, 그러나 분명히 고개를 끄덕인다."],
  "사랑의 도피": ["사랑의 도피", "성공",
    "말포이라는 이름을 내려놓은 지 19년. 해리 옆에 선 드라코니아에게 저택의 편지는 한 통도 오지 않았다.",
    "그래도 그녀는 웃는다. 기차가 떠날 때까지 해리의 손을 놓지 않는다."],
  "생존": ["생존 엔딩", "보통",
    "살아남았다. 가문도, 자신도. 해리와는 좋은 친구로 남았다.",
    "승강장에서 손을 흔드는 해리 옆에는 다른 사람이 서 있다. 드라코니아는 고개를 한 번 까딱하고 돌아선다."],
  "엇갈린 마음 · 헤르미온느": ["엇갈린 마음 · 헤르미온느", "실패",
    "해리는 분명 드라코니아를 좋아했다. 다만 그보다 조금 더 오래, 조금 더 가까이 곁에 있던 사람이 있었다.",
    "19년 후 승강장. 해리 옆에는 헤르미온느가 서 있다. 드라코니아는 웃으며 손을 흔든다. 조금 늦게."],
  "엇갈린 마음 · 지니": ["엇갈린 마음 · 지니", "실패",
    "해리는 분명 드라코니아를 좋아했다. 다만 버로우의 부엌에는, 언제나 해리의 자리를 비워 두는 사람이 있었다.",
    "19년 후 승강장. 해리 옆에는 지니가 서 있다. 드라코니아는 웃으며 손을 흔든다. 조금 늦게."],
  "엇갈린 마음 · 초": ["엇갈린 마음 · 초", "실패",
    "해리는 분명 드라코니아를 좋아했다. 다만 첫사랑이라는 건, 생각보다 오래 남는 법이었다.",
    "19년 후 승강장. 해리 옆에는 초가 서 있다. 드라코니아는 웃으며 손을 흔든다. 조금 늦게."],
  "원작 몰락": ["원작 몰락", "실패",
    "19년 후 승강장. 드라코니아는 해리에게 고개만 까딱하고 지나간다.",
    "말포이 가는 예전 같지 않다. 모든 걸 바꿀 기회가 있었다는 건, 아무도 모른다."],
  "철천지원수": ["철천지원수", "실패",
    "학년이 끝나는 날, 해리는 드라코니아를 똑바로 보며 말했다. \"다시는 말 걸지 마.\"",
    "그 뒤로 남은 학년들은 원작보다도 길고 차가웠다."],
  "가문 파탄": ["가문 파탄", "실패",
    "아버지가 모든 걸 알아 버렸다.",
    "그날 밤 드라코니아 말포이라는 이름은 저택에서, 그리고 가계도에서 지워졌다."],
  "처형": ["처형", "실패",
    "그분은 처음부터 알고 있었다는 듯 웃었다.",
    "말포이 저택 응접실의 긴 탁자 위로 초록빛이 번쩍였다. 그 뒤로 드라코니아를 본 사람은 없다."],
};

// 원작에서 죽거나 멀어지는 사람을 바꿨으면, 실패 엔딩이 아닐 때 끝에 한 줄씩 붙는다
const EXTRAS = [
  [(p) => p["7-10b"] === 0, "그 이름을 들은 대부는 못마땅한 얼굴로, 그러나 끝까지 승강장을 떠나지 않는다."],
  [(p) => p["5-20c"] === 1 || p["5-20d"] === 0, "시리우스가 아이들을 오토바이에 태워 주겠다고 했다가 드라코니아에게 혼나고 있다."],
  [(p) => p["7-07b"] === 0, "도비는 오늘도 포터 가의 부엌에서, 아무도 시키지 않은 양말을 뜨고 있다."],
  [(p) => p["7-06a"] === 2, "헤르미온느가 드라코니아에게 팔짱을 끼고 수다를 떤다. 론은 아직도 그 광경이 낯설다."],
  [(p) => p["7-09a"] === 0, "지니가 드라코니아의 막내를 번쩍 안아 올린다. \"이모라고 불러!\""],
];

const dead = (g) => (g["의심"] ?? 0) >= 100 || (g["볼드모트"] ?? 0) >= 100;
const starsOk = () => STARS.every(([k, i]) => st.picks[k] === i);

function ending(g) {
  if ((g["의심"] ?? 0) >= 100) return "가문 파탄";
  if ((g["볼드모트"] ?? 0) >= 100) return "처형";
  if (g["호감"] <= 0) return "철천지원수";
  if (g["호감"] >= 80) {
    const top = RIVALS.reduce((a, b) => ((g[b] ?? 0) > (g[a] ?? 0) ? b : a));
    if ((g[top] ?? 0) >= g["호감"] - RIVAL_MARGIN) return "엇갈린 마음 · " + top;
    if (starsOk() && g["호감"] >= 90 && g["의심"] <= 30 && (g["볼드모트"] ?? 0) <= 40) return "진엔딩";
    return g["의심"] <= 50 ? "해리" : "사랑의 도피";
  }
  return g["호감"] < 30 ? "원작 몰락" : "생존";
}

function fatherLetter(s) {
  if (s < 30) return "아버지의 편지는 자랑으로 가득하다. \"역시 말포이답구나.\"";
  if (s < 60) return "아버지의 편지 끝에 한 줄이 붙어 있다. \"처신을 잘하거라.\"";
  if (s < 85) return "어머니가 따로 편지를 보냈다. \"아버지가 요즘 네 얘기를 자꾸 묻는단다.\"";
  return "아버지의 편지는 단 한 줄이다. \"방학에 이야기하자.\"";
}

function harryMood(h) {
  if (h <= 0) return "해리는 이제 드라코니아를 보지도 않는다.";
  if (h < 30) return "해리는 복도에서 마주치면 눈을 피한다.";
  if (h < 55) return "해리가 가끔 인사를 받아 준다.";
  if (h < 80) return "해리가 먼저 말을 걸어 온다.";
  return "기차역에서, 해리는 드라코니아가 보이지 않을 때까지 손을 흔든다.";
}

function rivalLine(g) {
  const top = RIVALS.filter((r) => r in g).sort((a, b) => g[b] - g[a])[0];
  if (!top || g[top] < g["호감"] - 10) return null;
  return {
    "지니": "해리가 웃을 때, 그 옆에는 요즘 자주 지니 위즐리가 있다.",
    "초": "해리의 시선은 요즘 자꾸 래번클로 테이블의 초 챙에게 가 있다.",
  }[top] || "해리 옆자리는 요즘 헤르미온느 그레인저 차지다.";
}

function voldemortLine(v) {
  if (v == null) return null;
  if (v < 40) return "저택의 그분은 드라코니아에게 관심이 없어 보인다.";
  if (v < 70) return "식탁 끝의 그분이 이따금 드라코니아를 오래 바라본다.";
  return "그분이 드라코니아의 이름을 불렀다. 아무 일도 없었다. 아직은.";
}

// 해리와의 사이(호감 단계). [이 호감부터, 이름]. '연인'은 6학년(첫 키스 학년)부터만
const STAGES = [[0, "철천지원수"], [15, "라이벌"], [30, "신경 쓰이는 애"], [45, "친구"], [60, "특별한 사이"], [80, "연인"]];
function stageOf(g, ci) {
  let s = 0;
  STAGES.forEach(([min], i) => { if ((g["호감"] ?? 0) >= min) s = i; });
  return s === STAGES.length - 1 && ci < 5 ? s - 1 : s;
}
// 단계가 바뀌었으면 알림 한 줄(처음엔 조용히 기억만). 가장 높이 간 단계는 판을 넘어 남김(인물 사전)
function stageNote(ci) {
  const s = stageOf(st.g, ci), old = st.stage;
  st.stage = s;
  if (s > bestStage) { bestStage = s; store.set(BEST_KEY, s); }
  if (old == null || old === s) return null;
  const up = s > old;
  return { t: `${up ? "♡" : "☁"} 해리와의 사이 — ${STAGES[old][1]} → ${STAGES[s][1]}`, cls: "mood stage mood-" + (up ? "flutter" : "sad") };
}

// ───────── 상태 · 저장 ─────────
const clamp = (v) => Math.max(0, Math.min(100, v));
const fresh = () => ({ i: 0, g: {}, picks: {}, after: null, drifted: [], log: [] });
let st = null;
let stopGame = null;
let typingStop = null;
let fastForward = false;
let scene = null;   // 지금 읽는 사건 카드 {evId, card, flow, box}
let pending = null; // 클릭 · 스페이스로 다음 줄

const store = {
  get(k, fb) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch (e) { return fb; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
const SLOTS = ["1", "2", "3"];
const READ_KEY = NS + "-read";       // 읽은 화면(빨리 넘기기)
const CHOSEN_KEY = NS + "-chosen";   // 고른 적 있는 선택지(흐리게)
const ALBUM_KEY = NS + "-album";     // 본 설렘 · 시무룩 장면
const SET_KEY = NS + "-settings";
const MET_KEY = NS + "-met";         // 대사를 들은 인물(인물 사전)
const BEST_KEY = NS + "-best-stage"; // 해리와 가장 가까웠던 단계(인물 사전 숨은 설정)
const read = new Set(store.get(READ_KEY, []));
const chosen = new Set(store.get(CHOSEN_KEY, []));
const album = new Set(store.get(ALBUM_KEY, []));
const met = new Set(store.get(MET_KEY, ["드라코니아"]));
let bestStage = store.get(BEST_KEY, 0);
const settings = Object.assign({ typing: true, sound: true, auto: false }, store.get(SET_KEY, {}));
const remember = (set, key, k) => { if (!set.has(k)) { set.add(k); store.set(key, [...set]); } };

const validSave = (v) => v && v.g && v.picks && Number.isInteger(v.i) && v.i >= 0 && v.i < steps.length;
function save() { store.set(KEY, st); }
function loadSave(key = KEY) {
  const v = store.get(key, null);
  if (!validSave(v)) return null;
  v.drifted = v.drifted || [];
  v.log = v.log || [];
  return v;
}
const seenEndings = () => store.get(SEEN_KEY, []);
function markSeen(name) {
  const seen = seenEndings();
  if (!seen.includes(name)) { seen.push(name); store.set(SEEN_KEY, seen); }
}

// ───────── 화면 조각 ─────────
const app = document.getElementById("app");
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function button(label, onClick, n) {
  const b = el("button", n == null ? "next" : "");
  if (n != null) { b.append(el("span", "n", NUM[n])); b.dataset.n = n + 1; }
  b.append(label);
  b.onclick = onClick;
  return b;
}
const fmt = (d, sign) => Object.entries(d).map(([k, v]) => `${k} ${sign && v >= 0 ? "+" : ""}${v}`).join(" · ");

// 글 한 줄: 문자열 · {t, who} · 이미 만든 요소
function para(p) {
  if (typeof p === "string") p = { t: p };
  if (p.nodeType || p.tag) return p;
  const n = el("p", p.who ? "line-talk" : p.cls || null);
  if (p.who) n.append(el("span", "who " + (HOUSE[p.who] || ""), p.who));
  n.append(el("span", "tx", p.t));
  return n;
}

function log(entry) {
  if (!st) return;
  st.log.push(entry);
  if (st.log.length > 300) st.log.splice(0, st.log.length - 300);
}

// 한 글자씩. 클릭 · 스페이스 · 엔터로 바로 끝까지
function typeOut(card, box, instant) {
  const spans = [...card.querySelectorAll ? card.querySelectorAll(".tx") : []];
  if (instant || !settings.typing || !spans.length) return;
  const full = spans.map((s) => s.textContent);
  spans.forEach((s) => (s.textContent = ""));
  box.classList.add("typing");
  let si = 0, ci = 0;
  const timer = setInterval(() => {
    if (si >= spans.length) return finish();
    ci++;
    spans[si].textContent = full[si].slice(0, ci);
    if (ci >= full[si].length) { si++; ci = 0; }
  }, 22);
  const finish = () => {
    clearInterval(timer);
    spans.forEach((s, i) => (s.textContent = full[i]));
    box.classList.remove("typing");
    card.onclick = null;
    typingStop = null;
    const first = box.querySelector("button");
    if (first) first.focus({ preventScroll: true });
  };
  card.onclick = finish;
  typingStop = finish;
}

function menuBar() {
  const bar = el("div", "menu-bar");
  if (st.stage != null) bar.append(el("span", "stage-now", "해리와의 사이 · " + STAGES[st.stage][1]));
  const mk = (label, fn, on) => { const b = el("button", "menu" + (on ? " on" : ""), label); b.onclick = fn; bar.append(b); return b; };
  mk("기록", showLog);
  mk("되감기", rollback);
  const au = mk(settings.auto ? "자동 ■" : "자동 ▶", () => {
    settings.auto = !settings.auto; store.set(SET_KEY, settings);
    au.textContent = settings.auto ? "자동 ■" : "자동 ▶"; au.classList.toggle("on", settings.auto);
    if (settings.auto && pending && !typingStop) pending();
  }, settings.auto);
  au.classList.add("auto");
  mk("숨기기", hideUI);
  mk("빠른 저장", quickSave);
  mk("빠른 불러오기", quickLoad);
  mk("저장", () => slotPicker("저장"));
  const ff = mk(fastForward ? "빨리 넘기기 ■" : "빨리 넘기기 ▶", () => {
    fastForward = !fastForward;
    ff.textContent = fastForward ? "빨리 넘기기 ■" : "빨리 넘기기 ▶";
    ff.classList.toggle("on", fastForward);
    if (fastForward && pending) pending();
  }, fastForward);
  mk("타이틀", titleScreen);
  return bar;
}

// id: 읽음 표시용 화면 이름(없으면 기록 안 함). auto: 빨리 넘기기 때 누를 버튼
function screen(chapLabel, title, paras, buttons, extra, id) {
  if (stopGame) { const s = stopGame; stopGame = null; s(); }
  if (typingStop) typingStop();
  scene = null;
  pending = null;
  app.replaceChildren();
  app.classList.remove("playing");
  Stage.mode("panel");
  if (st) app.append(menuBar());
  if (chapLabel) app.append(el("div", "chap", chapLabel));
  const card = el("section", "card");
  if (title) card.append(el(title.big ? "h1" : "h2", null, title.text));
  for (const p of paras) card.append(para(p));
  if (extra) card.append(extra);
  const box = el("div", "choices");
  buttons.forEach((b) => box.append(b));
  card.append(box);
  app.append(card);
  if (DEBUG && st) app.append(el("div", "hud", `${fmt(st.g, false)} · ${st.i + 1}/${steps.length}`));
  window.scrollTo(0, 0);
  const wasRead = id && read.has(id);
  if (id) remember(read, READ_KEY, id);
  // 타이틀 · 목록(게임 진행 전)은 글자 효과 없이 바로 — 숨긴 소개 문장까지 한 글자씩 찍느라 메뉴가 3초쯤 늦게 떴음
  typeOut(card, box, !st || wasRead || fastForward);
  const first = box.querySelector("button");
  if (first && !box.classList.contains("typing")) first.focus({ preventScroll: true });
  // 빨리 넘기기: 읽은 화면이고 '계속'뿐이면 저절로 넘김. 안 읽은 화면 · 선택지에서 멈춤
  if (fastForward && id) {
    const onlyNext = buttons.length === 1 && buttons[0].classList.contains("next");
    if (wasRead && onlyNext) setTimeout(() => { if (buttons[0].isConnected !== false) buttons[0].click(); }, 90);
    else if (!wasRead) fastForward = false;
  }
  return { card, box };
}

// ───────── 겹창: 기록 · 저장 칸 ─────────
function overlay(title, body, buttons) {
  const wrap = el("div", "overlay");
  const card = el("section", "card");
  card.append(el("h2", null, title), body);
  const box = el("div", "choices");
  buttons.forEach((b) => box.append(b));
  box.append(button("닫기", () => wrap.remove()));
  card.append(box);
  wrap.append(card);
  wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
  document.body.append(wrap);
  return wrap;
}

function showLog() {
  const body = el("div", "log");
  for (const e of (st?.log || []).slice(-150)) {
    if (e.h) body.append(el("p", "log-h", e.h));
    else if (e.pick) body.append(el("p", "log-pick", "▸ " + e.pick));
    else body.append(para({ t: e.t, who: e.who }));
  }
  if (!body.children.length) body.append(el("p", "sub", "아직 기록이 없습니다."));
  const w = overlay("지난 글", body, []);
  w.scrollTop = w.scrollHeight;
}

function slotInfo(v) {
  if (!v) return "비어 있음";
  const s = steps[v.i];
  const chap = s.ci != null ? STORY[s.ci].title : "엔딩";
  const ev = s.k === "ev" ? " · " + STORY[s.ci].events[s.ei].title : "";
  return chap + ev + (v.at ? ` (${v.at})` : "");
}

function slotPicker(mode) {
  const body = el("div");
  const w = overlay(mode === "저장" ? "저장하기" : "불러오기", body, []);
  const keys = (mode === "저장" ? [] : [["자동 저장", KEY]]).concat(SLOTS.map((s) => [`${s}번 칸`, KEY + "-" + s]));
  for (const [name, key] of keys) {
    const v = loadSave(key);
    const b = el("button", "slot");
    b.append(name, el("span", "sub", slotInfo(v)));
    b.onclick = () => {
      if (mode === "저장") {
        const d = new Date();
        store.set(key, { ...st, at: `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` });
        w.remove();
        slotPicker("저장");
      } else if (v) {
        w.remove();
        st = v;
        save();
        render();
      }
    };
    body.append(b);
  }
}

// ───────── 타이틀 · 목록 ─────────
function titleScreen() {
  st = null;
  document.querySelectorAll(".overlay").forEach((o) => o.remove());
  const saved = loadSave();
  const btns = [button("처음부터", () => { st = fresh(); save(); render(); })];
  if (saved && saved.i > 0) btns.push(button("이어하기", () => { st = saved; render(); }));
  btns.push(button("불러오기", () => slotPicker("불러오기")));
  btns.push(button(`엔딩 목록 (${seenEndings().length}/${Object.keys(ENDINGS).length})`, endingList));
  btns.push(button(`설렘 앨범 (${album.size}/${MOODS.length})`, albumScreen));
  btns.push(button(`인물 사전 (${PROFILES.filter((p) => met.has(p.who)).length}/${PROFILES.length})`, profileScreen));
  btns.push(button(`글자 효과: ${settings.typing ? "켬" : "끔"}`, () => { settings.typing = !settings.typing; store.set(SET_KEY, settings); titleScreen(); }));
  btns.push(button(`소리: ${settings.sound ? "켬" : "끔"}`, () => { settings.sound = !settings.sound; store.set(SET_KEY, settings); titleScreen(); }));
  btns.push(button("음악 출처", creditsScreen));
  screen("해리포터 팬게임", { text: "악역영애 말포이", big: true }, [
    "원작 세계 그대로. 단 하나, 드레이코 말포이가 여자아이다.",
    "드라코니아 말포이. 가문의 의심을 피하면서, 해리 포터의 마음을 얻을 수 있을까.",
    { t: "비영리 팬 창작물입니다. 원작 저작권은 J.K. 롤링과 워너브라더스에 있습니다.", cls: "sub" },
  ], btns);
  Stage.title();
}

// ───────── 쪽 넘김 화면(엔딩 목록 · 앨범 · 인물 사전): 스크롤 없이 한 화면씩 ◀ ▶ ─────────
function chunk(arr, n) { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out.length ? out : [[]]; }
function paged(title, pages, page, reopen) {
  if (!Number.isInteger(page)) page = 0; // 버튼에서 바로 부르면 클릭 정보가 들어옴
  page = Math.max(0, Math.min(page, pages.length - 1));
  const body = el("div", "page");
  pages[page].forEach((n) => body.append(n));
  const prev = button("◀ 앞", () => reopen(page - 1)), next = button("뒤 ▶", () => reopen(page + 1));
  prev.disabled = page === 0; next.disabled = page === pages.length - 1;
  prev.classList.add("pg-prev"); next.classList.add("pg-next");
  const btns = pages.length > 1 ? [prev, button("돌아가기", titleScreen), next] : [button("돌아가기", titleScreen)];
  const { box } = screen(null, { text: pages.length > 1 ? `${title} · ${page + 1}/${pages.length}` : title }, [], btns, body);
  box.classList.add("pager-row");
  Stage.plain("title_bg");
}

// 음악 출처(CC-BY 곡은 만든 사람 · 라이선스를 밝혀야 함)
function creditsScreen() {
  const list = el("ul", "endings");
  for (const [use, title, who, lic, url] of CREDITS) {
    const li = el("li");
    li.append(el("span", "grade", use), `"${title}" — ${who} · ${lic}`, el("div", "sub", url));
    list.append(li);
  }
  paged("음악 출처", [[el("p", "sub", "배경음악은 모두 freesound.org 의 무료 음원입니다. 효과음은 게임 안에서 직접 만든 소리입니다."), list]], 0, creditsScreen);
}

function endingList(page = 0) {
  const seen = seenEndings();
  const list = el("ul", "endings");
  for (const [key, [name, grade]] of Object.entries(ENDINGS)) {
    const li = el("li", seen.includes(key) ? "" : "locked");
    li.append(el("span", "grade", grade), seen.includes(key) ? name : "???");
    if (seen.includes(key)) { const b = el("button", "replay", "▶ 보기"); b.onclick = () => viewEnding(key); li.append(" ", b); }
    list.append(li);
  }
  paged("엔딩 목록", [[list]], page, endingList);
}

// 엔딩 다시 보기: 엔딩 그림 + 글(기록 · 저장은 건드리지 않음)
function viewEnding(key) {
  const [name, grade, ...lines] = ENDINGS[key];
  screen(null, { text: name, big: true }, [el("p", "end-name", `${grade} · THE END`), ...lines], [button("엔딩 목록으로", endingList)]);
  Stage.ending(key, grade);
}

// 설렘 · 시무룩 장면 전부 [열쇠, 장 제목, 사건 제목, 선택지]
const MOODS = [];
STORY.forEach((c) => c.events.forEach((e) => e.beats.forEach((b, bi) => b.choices.forEach((ch, i) => {
  if (ch.mood) MOODS.push([`${e.id}${BEAT[bi]}:${i}`, c.title, e.title, ch]);
}))));
const CG_KEY = Object.fromEntries(Object.entries(CG_AT).map(([k, v]) => [v, k])); // CG 이름 → 그 CG 가 뜨는 장면(다시 보기용)

// 앨범: 1쪽 = CG 모음(그림 크게 보기 · ▶ 장면 다시 보기), 그다음 쪽들 = 설렘 · 시무룩 장면 5개씩(결과 글은 두 줄까지)
function albumScreen(page = 0) {
  const grid = el("div", "cg-grid");
  for (const [id, name] of Object.entries(CG_TITLE)) {
    const open = Stage.seen.has(id);
    const cell = el("div", "cg-cell");
    const b = el("button", "cg-thumb" + (open ? "" : " locked"));
    b.setAttribute("aria-label", open ? name + " 크게 보기" : "아직 못 본 그림");
    if (open) {
      const im = el("img"); im.src = `art/cg/${id}.webp`; im.alt = ""; im.loading = "lazy"; b.append(im);
      b.onclick = () => { Stage.view(`art/cg/${id}.webp`); document.body.classList.add("viewing"); };
    }
    b.append(el("span", "cap", open ? name : "?"));
    cell.append(b);
    if (open && CG_KEY[id]) { const r = el("button", "cg-replay", "▶ 장면"); r.setAttribute("aria-label", name + " 장면 다시 보기"); r.onclick = () => replayScene(CG_KEY[id], 0); cell.append(r); }
    grid.append(cell);
  }
  const pages = [[el("p", "log-h", `CG (${Stage.seen.size}/${Object.keys(CG_TITLE).length}) · 그림을 누르면 크게, ▶ 장면 을 누르면 그 장면을 다시 봅니다`), grid]];
  let last = null;
  const items = MOODS.map(([key, chap, title, ch], n) => {
    const open = album.has(key);
    const item = el("div", "album-item" + (open ? "" : " locked"));
    if (chap !== last) { item.prepend(el("p", "log-h", chap)); last = chap; }
    item.append(el("div", "t", (ch.mood === "sad" ? "☁ " : "♡ ") + title), el("div", "r", open ? ch.result : "???"));
    if (open) { const b = el("button", "replay", "▶ 장면 다시 보기"); b.onclick = () => replayScene(key, 1 + Math.floor(n / 5)); item.append(b); }
    return item;
  });
  pages.push(...chunk(items, 5));
  paged(`설렘 앨범 (${album.size}/${MOODS.length})`, pages, page, albumScreen);
}

// 앨범에서 장면 다시 보기: 그 장면의 글(조건 없는 것 + 그 CG 의 조건에 맞는 것) → 고른 선택지 → 고른 뒤 글. 게이지 · 저장은 건드리지 않음
// key = "장면키:선택지" 또는 "장면키"(장면이 시작될 때 뜨는 CG), back = 돌아갈 앨범 쪽
function replayScene(key, back = 0) {
  const [bk, idx] = key.split(":");
  const chap = STORY.find((c) => c.events.some((e) => bk.startsWith(e.id)));
  const ev = chap.events.find((e) => bk.startsWith(e.id));
  const beat = ev.beats[BEAT.indexOf(bk.slice(-1))], c = idx != null ? beat.choices[+idx] : null;
  const need = CG_IF[bk], picks = need ? { [need[0]]: need[1] } : {};
  const items = beat.text.filter((t) => !t.g && (!t.if || (need && t.if[0] === need[0] && t.if[1].includes(need[1]))));
  if (c) {
    items.push({ t: `▸ ${c.label}`, cls: "picked" });
    for (const line of c.result.split(" / ").filter(Boolean)) items.push({ t: line, cls: "result result-" + c.mood });
  }
  const { card, box } = screen("다시 보기 · " + chap.title, { text: ev.title }, [], []);
  Stage.mode("dialog");
  Stage.event(ev.id, STORY.indexOf(chap), picks, { chap: "다시 보기", title: ev.title });
  Stage.beat(bk, picks);
  const flow = el("div", "flow");
  card.insertBefore(flow, box);
  scene = { evId: null, card, flow, box };
  card.onclick = () => { if (pending) pending(); };
  playLines(items, () => { box.replaceChildren(button("앨범으로", () => albumScreen(back))); box.querySelector("button").focus(); }, true, null);
  if (c) Stage.result(bk, +idx, c.mood);
}

// 인물 사전: 대사를 한 번이라도 들은 인물만 열림. 숨은 설정의 조건은 profiles.js 머리 참고
function profileScreen(page = 0) {
  const items = PROFILES.map((p) => {
    const open = met.has(p.who);
    const item = el("div", "album-item profile" + (open ? "" : " locked"));
    // 초상화: 인물 그림의 얼굴 쪽을 확대(안 만난 인물은 실루엣)
    const face = el("div", "portrait");
    if (SPRITE_OF[p.who]) face.style.backgroundImage = `url(art/char/${SPRITE_OF[p.who]}.webp)`;
    if (FACE_POS[SPRITE_OF[p.who]]) face.style.backgroundPosition = FACE_POS[SPRITE_OF[p.who]];
    item.append(face);
    item.append(el("div", "t", open ? `${p.name} · ${p.role}` : "???"));
    if (open) {
      item.append(el("div", "r", p.desc));
      for (const [need, text] of p.secrets) {
        const ok = typeof need === "number" ? bestStage >= need : need.includes(":") ? chosen.has(need) : read.has(need);
        item.append(el("div", "secret" + (ok ? "" : " locked"),
          ok ? "✦ " + text : typeof need === "number" ? `🔒 해리와 '${STAGES[need][1]}' 사이가 되면` : "🔒 어떤 장면을 보면"));
      }
    }
    return item;
  });
  paged("인물 사전", chunk(items, 3), page, profileScreen);
}

// ───────── 장면 읽기: 한 사건은 카드 하나에 이어서, 한 줄씩 ─────────
function openScene(chap, ev) {
  if (scene && scene.evId === ev.id) return scene;
  const { card, box } = screen(chap.title, { text: ev.title }, [], []);
  Stage.mode("dialog");
  Stage.event(ev.id, STORY.indexOf(chap), st ? st.picks : {}, { chap: chap.title, title: ev.title, quick: fastForward });
  const flow = el("div", "flow");
  card.insertBefore(flow, box);
  scene = { evId: ev.id, card, flow, box };
  card.onclick = (e) => {
    if (e.target.closest && e.target.closest("button, .mg")) return;
    if (pending) pending();
  };
  log({ h: ev.title });
  return scene;
}

// 한 줄 타자. 끝나면(저절로든 클릭으로든) onEnd 한 번. 바로 보일 땐 null 을 돌려줌
function typeLine(n, instant, onEnd) {
  const tx = n.querySelector ? n.querySelector(".tx") : null;
  if (instant || !settings.typing || !tx || n.tag) { onEnd(); return null; }
  const full = tx.textContent;
  let i = 0, over = false;
  tx.textContent = "";
  const finish = () => {
    if (over) return;
    over = true;
    clearInterval(timer);
    tx.textContent = full;
    onEnd();
  };
  const timer = setInterval(() => { tx.textContent = full.slice(0, ++i); if (i >= full.length) finish(); }, 22);
  return finish;
}

// 줄들을 하나씩. waitAtEnd 면 마지막 줄 뒤 한 번 더 눌러야 done(결과 · 선택지 없는 장면), 아니면 바로 done(선택지)
function playLines(items, done, waitAtEnd, readId) {
  const wasRead = readId && read.has(readId);
  if (readId) remember(read, READ_KEY, readId);
  if (fastForward && readId && !wasRead) fastForward = false; // 처음 보는 글에서 멈춤
  const q = items.slice();
  let typing = null;
  const finishAll = () => { pending = null; scene && scene.card.classList.remove("waiting"); done(); };
  if (!q.length) return finishAll();
  const next = () => {
    if (typing) return typing();
    if (!q.length) return finishAll();
    scene.card.classList.remove("waiting");
    const item = q.shift();
    const n = para(item);
    scene.flow.append(n);
    if (item.t) log(item);
    if (item.who) remember(met, MET_KEY, item.who);
    Stage.line(item);
    window.scrollTo(0, document.body.scrollHeight || 0);
    // 빨리 넘기기 · 자동 진행: 줄이 다 나온 뒤 저절로 다음 줄(전환 카드가 떠 있으면 걷힐 때까지 기다림)
    const later = () => {
      const go = (ms) => setTimeout(() => { if (pending !== next) return; if (Stage.curtainUp()) return go(300); next(); }, ms);
      if (fastForward) go(60); else if (settings.auto) go(1100 + (item.t || "").length * 45);
    };
    typing = typeLine(n, fastForward || wasRead, () => {
      typing = null;
      if (q.length) {
        scene.card.classList.add("waiting");
        later();
      } else if (!waitAtEnd) finishAll();
      else {
        scene.card.classList.add("waiting");
        later();
      }
    });
  };
  pending = next;
  next();
}

// ───────── 진행 ─────────
function advance() {
  st.after = null;
  st.i = dead(st.g) ? steps.length - 1 : st.i + 1;
  save();
  render();
}

function choose(ev, bi, idx) {
  const c = ev.beats[bi].choices[idx];
  for (const [k, v] of Object.entries(c.d)) st.g[k] = clamp(st.g[k] + v);
  const key = ev.id + BEAT[bi];
  st.picks[key] = idx;
  st.after = idx;
  remember(chosen, CHOSEN_KEY, `${key}:${idx}`);
  if (c.mood) remember(album, ALBUM_KEY, `${key}:${idx}`);
  log({ pick: ev.beats[bi].game ? (idx === 0 ? "성공" : "실패") : c.label });
  save();
  if (scene) scene.box.replaceChildren();
  render();
}

const visible = (cond) => !cond || cond[1].includes(st.picks[cond[0]]);
const gaugeOk = (g) => !g || (g[2] === "미만" ? (st.g[g[0]] ?? 0) < g[1] : (st.g[g[0]] ?? 0) >= g[1]);
const choiceOk = (c) => !c.need || (st.g[c.need[0]] ?? 0) >= c.need[1];
// 질투 사건: 그 라이벌이 해리 호감에 RIVAL_MARGIN 이내로 따라붙었을 때만(엇갈린 마음 엔딩과 같은 선) — balance.py 와 같게
const jealousOk = (ev) => !ev.jealous || (st.g[ev.jealous] ?? 0) >= st.g["호감"] - RIVAL_MARGIN;

function render() {
  const step = steps[st.i];
  if (step.k === "end") return endScreen();
  const chap = STORY[step.ci];
  if (step.k === "chap") {
    for (const [k, v] of Object.entries(chap.appear)) if (!(k in st.g)) st.g[k] = v;
    if (st.yearCi !== step.ci) { st.yearStart = { ...st.g }; st.yearCi = step.ci; } // 학년 끝에 '이번 학년 변화'를 보여 주려고
    if (st.stage == null) stageNote(step.ci); // 첫 학년: 알림 없이 시작 단계만
    save();
    log({ h: chap.title });
    chap.intro.forEach((t) => log(t));
    const r = screen(null, { text: chap.title, big: true }, chap.intro, [button("시작", advance)], null, "chap" + step.ci);
    Stage.plain(BG_CHAPTER, "school");
    Stage.mode("chapter");
    return r;
  }
  if (step.k === "yearend") {
    if (!st.drifted.includes(step.ci)) { // 학년 끝 저절로 바뀌는 게이지(@학년끝)
      for (const [k, v] of Object.entries(chap.drift || {})) if (k in st.g) st.g[k] = clamp(st.g[k] + v);
      st.drifted.push(step.ci);
      save();
    }
    if (st.g["호감"] <= 0 || dead(st.g)) { st.i = steps.length - 1; save(); return render(); }
    const lines = [{ t: fatherLetter(st.g["의심"]), cls: "letter" }, harryMood(st.g["호감"]),
      rivalLine(st.g), voldemortLine(st.g["볼드모트"]), stageNote(step.ci)].filter(Boolean);
    save();
    const r = screen(chap.title, { text: "학년이 끝났다" }, lines, [button("다음 학년으로", advance)], gaugeReport(), "ye" + step.ci);
    Stage.plain(BG_YEAREND, "manor");
    return r;
  }
  const ev = chap.events[step.ei];
  const beat = ev.beats[step.bi];
  const key = ev.id + BEAT[step.bi];
  // 나올지 말지는 고르기 전에만 따짐 — 고른 뒤 게이지가 바뀌어 조건이 깨져도 결과 글은 보여 줘야 함
  if (st.after == null && ((ev.need && st.g["호감"] < ev.need) || !visible(beat.if) || !jealousOk(ev))) { st.i++; return render(); }

  if (st.after != null) { // 고른 뒤: 같은 카드에 이어서
    const c = beat.choices[st.after];
    const sc = openScene(chap, ev);
    sc.box.replaceChildren();
    const items = [{ t: beat.game ? (st.after === 0 ? "성공!" : "실패……") : `▸ ${c.label}`, cls: "picked" }];
    for (const line of (c.result || "").split(" / ").filter(Boolean)) items.push({ t: line, cls: "result" + (c.mood ? " result-" + c.mood : "") });
    // 시무룩 · 두근 표시는 해리의 반응을 다 본 뒤에
    if (c.mood) items.push({ t: c.mood === "sad" ? "☁ 시무룩……" : "♡ 두근", cls: "mood mood-" + c.mood });
    const note = stageNote(step.ci);
    if (note) { items.push(note); save(); }
    Stage.result(key, st.after, c.mood);
    return playLines(items, advance, true, `${key}:r${st.after}`); // 고른 뒤엔 늘 한 번 더 눌러야 넘어감
  }

  const paras = beat.text.filter((t) => visible(t.if) && gaugeOk(t.g));
  if (!beat.choices.length && !paras.length) { st.i++; return render(); } // 보일 글이 없는 장면은 건너뜀
  const sc = openScene(chap, ev);
  Stage.beat(key, st.picks);
  if (!beat.choices.length) return playLines(paras, advance, true, key);
  playLines(paras, () => (beat.game ? gameInScene(ev, step.bi, beat) : showChoices(ev, step.bi, beat, key)), false, key);
}

// 학년 끝 성적표: 게이지 막대 + 이번 학년 변화. [이름, 높으면 위험인가]
const GAUGE_VIEW = [["호감", "해리 호감", false], ["의심", "가문 의심", true], ["헤르미온느", "해리 ↔ 헤르미온느", true],
  ["지니", "해리 ↔ 지니", true], ["초", "해리 ↔ 초", true], ["볼드모트", "볼드모트 의심", true]];
function gaugeReport() {
  const box = el("div", "gauges");
  box.append(el("p", "log-h", "이번 학년 성적표"));
  for (const [k, name, risky] of GAUGE_VIEW) {
    if (!(k in st.g)) continue;
    const v = st.g[k], d = v - ((st.yearStart || {})[k] ?? v);
    const row = el("div", "gauge" + (risky ? " risky" : ""));
    const bar = el("div", "gauge-bar");
    const fill = el("div", "gauge-fill");
    fill.style.width = v + "%";
    bar.append(fill);
    const delta = el("span", "gauge-delta " + (d > 0 ? "up" : d < 0 ? "down" : ""), d ? (d > 0 ? `+${d}` : `${d}`) : "±0");
    const num = el("span", "gauge-num", String(v));
    row.append(el("span", "gauge-name", name), bar, num, delta);
    box.append(row);
  }
  box.append(el("p", "sub", `해리와 이어지려면 7학년 끝에 호감 80 이상 · 라이벌보다 ${RIVAL_MARGIN} 넘게 높게 · 가문 의심 50 이하. 의심이나 볼드모트 의심이 100이 되면 그 자리에서 끝.`));
  return box;
}

const history = []; // 되감기: 선택지가 뜰 때의 상태(이번 실행 동안만, 최대 30)
function showChoices(ev, bi, beat, key) {
  const snap = JSON.stringify(st);
  if (history[history.length - 1] !== snap) { history.push(snap); if (history.length > 30) history.shift(); }
  // 조건이 안 맞는 선택지는 숨기고, 번호는 보이는 것끼리 다시 매김(고른 기록은 원래 번호)
  const shown = beat.choices.map((c, i) => [c, i]).filter(([c]) => choiceOk(c));
  if (!shown.length) return advance();
  scene.box.replaceChildren(...shown.map(([c, i], n) => {
    const b = button(c.label, () => choose(ev, bi, i), n);
    if (chosen.has(`${key}:${i}`)) b.classList.add("chosen");
    if (DEBUG) b.append(el("span", "delta", fmt(c.d, true) + (c.star ? " ★" : "") + (c.need ? ` (${c.need[0]} ${c.need[1]}↑)` : "")));
    return b;
  }));
  fastForward = false; // 선택지에서 멈춤
  const first = scene.box.querySelector("button");
  if (first) first.focus({ preventScroll: true });
  window.scrollTo(0, document.body.scrollHeight || 0);
}

function gameInScene(ev, bi, beat) {
  fastForward = false; // 미니게임 앞에서 멈춤
  const area = el("div", "mg");
  scene.flow.append(el("p", "mg-prompt", beat.game.prompt), area);
  const start = button("시작", () => {
    scene.box.replaceChildren();
    app.classList.add("playing");
    stopGame = MINIGAMES[beat.game.kind](area, (ok) => {
      stopGame = null;
      app.classList.remove("playing");
      area.remove();
      choose(ev, bi, ok ? 0 : 1);
    }, beat.game.prompt, beat.game); // 장면 설명: 피하기 장애물 그림 · 결투 상대(foe · lvl)
  });
  const skip = button("건너뛰기 (실패로 처리)", () => { area.remove(); choose(ev, bi, 1); });
  skip.classList.add("skip");
  scene.box.replaceChildren(start, skip);
  start.focus({ preventScroll: true });
  window.scrollTo(0, document.body.scrollHeight || 0);
}

function endScreen() {
  const key = ending(st.g);
  const [name, grade, ...lines] = ENDINGS[key];
  markSeen(key);
  fastForward = false;
  const extras = grade === "실패" ? [] : EXTRAS.filter(([ok]) => ok(st.picks)).map(([, line]) => line);
  screen(null, { text: name, big: true }, [el("p", "end-name", `${grade} · THE END`), ...lines, ...extras],
    [button("처음부터 다시", () => { st = fresh(); save(); render(); }), button("타이틀로", titleScreen)]);
  Stage.ending(key, grade);
}

// ───────── 편의 기능: 되감기 · 숨기기 · 빠른 저장/불러오기 ─────────
function toast(text) {
  const t = el("div", "toast", text);
  document.body.append(t);
  setTimeout(() => t.remove(), 1400);
}
function rollback() {
  if (!st) return;
  let snap = history.pop();
  // 지금 이 선택지에 머물러 있으면 그 앞 선택지로
  if (snap && JSON.parse(snap).i === st.i && st.after == null) snap = history.pop();
  if (!snap) return toast("되감을 선택지가 없어요");
  st = JSON.parse(snap);
  fastForward = false;
  save(); render();
  toast("바로 앞 선택지로 되감았어요");
}
function hideUI() { document.body.classList.add("ui-hidden"); }
document.addEventListener("click", (e) => {
  if (!document.body.classList.contains("ui-hidden")) return;
  e.stopPropagation(); e.preventDefault(); document.body.classList.remove("ui-hidden");
}, true);
function quickSave() {
  if (!st) return;
  const d = new Date();
  store.set(KEY + "-quick", { ...st, at: `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` });
  toast("빠른 저장");
}
function quickLoad() {
  const v = loadSave(KEY + "-quick");
  if (!v) return toast("빠른 저장이 없어요");
  st = v; fastForward = false; save(); render(); toast("빠른 불러오기");
}

// 앨범 CG 크게 보기: 아무 데나 누르거나 Esc 로 닫기
function closeViewer() { document.body.classList.remove("viewing"); Stage.view(null); }
document.addEventListener("click", (e) => {
  if (document.body.classList.contains("viewing") && !e.target.closest(".cg-thumb")) closeViewer();
}, true);

document.addEventListener("keydown", (e) => {
  if (document.body.classList.contains("viewing")) { if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); closeViewer(); } return; }
  if (document.body.classList.contains("ui-hidden")) { e.preventDefault(); document.body.classList.remove("ui-hidden"); return; }
  if (Stage.curtainUp() && (e.key === " " || e.key === "Enter")) { e.preventDefault(); Stage.closeCurtain(); return; }
  if (st && !document.querySelector(".overlay") && !app.classList.contains("playing")) {
    const k = e.key.toLowerCase();
    const act = { a: () => app.querySelector(".menu-bar .auto")?.click(), h: hideUI, q: quickSave, l: quickLoad, b: rollback, backspace: rollback }[k];
    if (act) { e.preventDefault(); return act(); }
  }
  if (document.querySelector(".overlay")) return;
  if (app.classList.contains("playing")) return; // 미니게임 중엔 게임이 키를 씀
  if (e.key === " " || e.key === "Enter") {
    if (typingStop) { e.preventDefault(); typingStop(); return; }
    if (pending) { e.preventDefault(); pending(); return; }
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { const pg = app.querySelector(e.key === "ArrowLeft" ? ".pg-prev" : ".pg-next"); if (pg && !pg.disabled) return pg.click(); }
  const b = app.querySelector(`button[data-n="${e.key}"]`);
  if (b) b.click();
});

// 테스트판(index.html?unlock · test.html): 앨범 · CG · 엔딩 목록 · 인물 사전(숨은 설정까지) 전부 열림. 저장은 NS 로 따로
if (UNLOCK) {
  MOODS.forEach(([k]) => album.add(k));
  Object.keys(CG_TITLE).forEach((c) => Stage.seen.add(c));
  store.set(SEEN_KEY, Object.keys(ENDINGS));
  PROFILES.forEach((p) => { met.add(p.who); p.secrets.forEach(([need]) => { if (typeof need === "string") (need.includes(":") ? chosen : read).add(need); }); });
  bestStage = STAGES.length - 1;
}
titleScreen();
