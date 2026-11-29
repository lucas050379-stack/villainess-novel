// 판별(라이트 1 · 미디움 2 · 하드 3) 한 판 분량: 진엔딩 길(testpath.js BEST_PICKS)로 지나갈 때 보이는 글자 · 줄 · 사건 · 선택 수와 학년별 글자.
// node tools/length.js          — 목표: 라이트 ≈ 하드의 1/4, 미디움 ≈ 1/2
const vm = require("vm"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const c = {};
vm.createContext(c);
for (const f of ["story.js", "testpath.js"]) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8").replace(/^const /gm, "var "), c);
const B = "abcde";
const on = (x, v) => !x || !x.v || x.v.includes(String(v));
const parts = (r, v) => (r || "").split(" / ").filter(Boolean).filter((p) => { const m = p.match(/^\{([123]{1,3})\}/); return !m || m[1].includes(String(v)); });
function run(v) {
  const g = {}, picks = {}, year = [];
  let chars = 0, lines = 0, events = 0, choices = 0, games = 0;
  for (const ch of c.STORY) {
    let yc = 0;
    for (const [k, x] of Object.entries(ch.appear)) if (!(k in g)) g[k] = x;
    for (const t of ch.intro) if (on(t, v)) { yc += (t.t || "").length; lines++; }
    for (const e of ch.events) {
      if (!on(e, v) || (e.need && g["호감"] < e.need)) continue;
      let seen = false;
      e.beats.forEach((b, bi) => {
        if (b.if && !b.if[1].includes(picks[b.if[0]])) return;
        seen = true;
        for (const t of b.text) if (on(t, v) && (!t.if || t.if[1].includes(picks[t.if[0]]))) { yc += (t.t || "").length; lines++; }
        if (!b.choices.length) return;
        const key = e.id + B[bi], ok = b.choices.map((_, i) => i).filter((i) => !b.choices[i].need || (g[b.choices[i].need[0]] ?? 0) >= b.choices[i].need[1]);
        const i = ok.includes(c.BEST_PICKS[key]) ? c.BEST_PICKS[key] : ok[0];
        picks[key] = i;
        if (b.game) games++; else choices++;
        const x = b.choices[i];
        for (const p of parts(x.result, v)) { yc += p.length; lines++; }
        for (const [k, d] of Object.entries(x.d)) g[k] = Math.max(0, Math.min(100, (g[k] ?? 0) + d));
      });
      if (seen) events++;
    }
    year.push(yc);
    chars += yc;
  }
  return { chars, lines, events, choices, games, year };
}
const R = [1, 2, 3].map(run);
const name = ["라이트", "미디움", "하드"];
R.forEach((r, i) => console.log(`${name[i]}: 글 ${r.chars}자(하드의 ${Math.round((r.chars / R[2].chars) * 100)}%) · ${r.lines}줄 · 사건 ${r.events} · 선택 ${r.choices} · 미니게임 ${r.games} · 학년별 ${r.year.map((y, j) => `${j + 1}:${Math.round((y / R[2].year[j]) * 100)}%`).join(" ")}`));
