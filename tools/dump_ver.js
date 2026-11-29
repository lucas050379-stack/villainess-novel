// 한 판(라이트 1 · 미디움 2 · 하드 3)에서 보이는 대본만 차례로 출력 — 앞뒤가 이어지는지 읽어 보는 용도.
// node tools/dump_ver.js 1 6        (라이트 · 6학년)   node tools/dump_ver.js 2 6 > out.txt
// 조건 줄은 [조건] 을 붙여 그대로 보여 줌(어느 길에서 보이는지 읽는 사람이 판단). 선택지는 고른 뒤 글을 판에 맞게 거름.
const vm = require("vm"), fs = require("fs"), path = require("path");
const c = {};
vm.createContext(c);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "story.js"), "utf8").replace(/^const /gm, "var "), c);
const v = String(process.argv[2] || 3), year = +process.argv[3] || 0, B = "abcde", NUM = "①②③④⑤";
const on = (x) => !x || !x.v || x.v.includes(v);
const cond = (f) => (f ? `[${f[0]}${f[1].map((i) => NUM[i]).join("")}] ` : "");
const parts = (r) => (r || "").split(" / ").filter(Boolean).filter((p) => { const m = p.match(/^\{([123]{1,3})\}/); return !m || m[1].includes(v); }).map((p) => p.replace(/^\{[123]{1,3}\}\s*/, ""));
c.STORY.forEach((ch, ci) => {
  if (year && ci + 1 !== year) return;
  console.log(`\n### ${ch.title}`);
  for (const t of ch.intro) if (on(t)) console.log(t.t);
  for (const e of ch.events) {
    if (!on(e)) { console.log(`\n(— ${e.id} ${e.title}: 이 판에선 건너뜀)`); continue; }
    console.log(`\n#### ${e.id} ${e.title}${e.need ? ` (호감 ${e.need} 이상)` : ""}${e.jealous ? ` (질투 ${e.jealous})` : ""}`);
    e.beats.forEach((b, bi) => {
      if (bi) console.log(`  — 장면 ${B[bi]}${b.if ? " " + cond(b.if) : ""}`);
      for (const t of b.text) if (on(t)) console.log(cond(t.if) + (t.g ? `[${t.g.join(" ")}] ` : "") + (t.who ? `${t.who}: ` : "") + t.t);
      if (b.game) console.log(`@게임 ${b.game.kind}${b.game.foe ? ":" + b.game.foe : ""} ${b.game.prompt}`);
      b.choices.forEach((x, i) => console.log(`- ${NUM[i]} ${x.label} — ${x.mood === "sad" ? "☁ " : x.mood === "flutter" ? "♡ " : ""}${parts(x.result).join(" / ")}`));
    });
  }
});
