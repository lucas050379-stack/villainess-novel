// game.js 를 가짜 DOM 위에서 무작위로 끝까지 돌려 본다(미니게임은 '건너뛰기'나 결과를 무작위로).
// node tools/smoke.js
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");

function node(tag) {
  const n = {
    tag, children: [], dataset: {}, style: { setProperty() {} }, className: "",
    append(...c) { this.children.push(...c); }, replaceChildren(...c) { this.children = c; },
    insertBefore(c, ref) { const i = this.children.indexOf(ref); this.children.splice(i < 0 ? this.children.length : i, 0, c); },
    remove() {}, focus() {}, t: null,
    set textContent(v) { this.t = v; }, get textContent() { return this.t; },
    querySelector(sel) {
      const m = sel.match(/data-n="(\d)"/);
      return all(this).find((n) => n.tag === "button" && (!m || n.dataset.n === m[1])) || null;
    },
  };
  n.classList = {
    add(c) { n.className += " " + c; }, remove() {}, toggle() {},
    contains(c) { return n.className.split(/\s+/).includes(c); },
  };
  return n;
}
function all(n, out = []) {
  for (const c of n.children || []) if (typeof c === "object") { out.push(c); all(c, out); }
  return out;
}
const text = (n) => [n.t || "", ...(n.children || []).map((c) => (typeof c === "object" ? text(c) : c))].join("").trim();

const app = node("main");
const store = { "villainess-malfoy-settings": '{"typing":false}' };
global.document = { getElementById: () => app, createElement: (t) => node(t), addEventListener() {},
  querySelectorAll: () => [], querySelector: () => null, body: { append() {} }, documentElement: node("html") };
global.window = { scrollTo() {} };
global.location = { search: "" };
global.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
global.addEventListener = global.removeEventListener = () => {};
global.requestAnimationFrame = () => 0;
global.cancelAnimationFrame = () => {};

// 무대(stage.js)는 진짜 DOM 이 필요해서 기록만 하는 대역으로 바꿈 — 무엇이 몇 번 불렸는지 셈
const stageCalls = {};
global.Stage = new Proxy({ seen: new Set(), curtainUp: () => false, closeCurtain: () => {} }, { get: (t, k) => (k in t ? t[k] : (...a) => {
  stageCalls[k] = (stageCalls[k] || 0) + 1;
  if (k === "cg" && a[0]) t.seen.add(a[0]);
  if (k === "result" && CG_AT[`${a[0]}:${a[1]}`]) t.seen.add(CG_AT[`${a[0]}:${a[1]}`]);
}) });
const src = ["story.js", "art/manifest.js", "stagedata.js", "minigames.js", "profiles.js", "game.js"].map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
new Function(src + "\n;globalThis.CG_AT = CG_AT; globalThis.__api = { titleScreen, steps, get st() { return st; }, get pending() { return pending; } };")();
const { steps } = __api;

const buttons = () => all(app).filter((n) => n.tag === "button" && !n.className.includes("menu"));
const label = (b) => text(b);
const tally = {};
let games = 0;
for (let run = 0; run < 400; run++) {
  __api.titleScreen();
  buttons().find((b) => label(b) === "처음부터").onclick(); buttons().find((b) => label(b).startsWith(["라이트", "노말", "하드"][run % 3])).onclick(); // 분량은 세 판을 번갈아
  for (let k = 0; ; k++) {
    if (k > 60000) throw new Error("끝나지 않음 at " + __api.st.i);
    if (text(app).includes("THE END")) break;
    let bs = buttons();
    if (bs.some((b) => label(b) === "시작") && bs.some((b) => label(b).startsWith("건너뛰기"))) {
      games++;
      bs = bs.filter((b) => label(b) !== "시작"); // 가짜 DOM 에선 미니게임 대신 건너뛰기
    }
    if (!bs.length && __api.pending) { __api.pending(); continue; } // 대사 한 줄 넘기기
    if (!bs.length) throw new Error("버튼 없음 at step " + __api.st.i + " " + JSON.stringify(steps[__api.st.i]));
    bs[Math.floor(Math.random() * bs.length)].onclick();
  }
  const name = text(app.children.find((c) => c.tag === "section").children[0]);
  tally[name] = (tally[name] || 0) + 1;
}
const seen = JSON.parse(store["villainess-malfoy-endings"]);
console.log("400판 무작위 완주:", tally);
console.log("미니게임 장면 지남:", games, "· 엔딩 목록에 모인 수:", seen.length);
console.log("무대 호출:", JSON.stringify(stageCalls), "· 본 CG:", Stage.seen.size, "/", Object.keys(CG_AT).length);
console.log("못 본 CG 자리:", Object.keys(CG_AT).filter((k) => !Stage.seen.has(CG_AT[k]) && !Stage.seen.has(k)).join(" · ") || "없음");
