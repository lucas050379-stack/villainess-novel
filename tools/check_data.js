// 대본(story.js)과 연출 자료(stagedata.js · profiles.js · game.js 의 EXTRAS · art/manifest.js)가 서로 맞는지 본다.
// node tools/check_data.js  — 문제 0 이어야 함
const fs = require("fs"), path = require("path"), vm = require("vm");
const dir = path.join(__dirname, "..");
const ctx = { location: { search: "" }, console };
vm.createContext(ctx);
for (const f of ["story.js", "art/manifest.js", "stagedata.js", "profiles.js"]) {
  vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8").replace(/^const /gm, "var "), ctx);
}
const { STORY, ART, BG_OF, SPRITE_OF, OUTFIT_OF, CG_AT, CG_IF, CG_LINE, BG_LINE, CG_TITLE, ENDING_ART, PLACE, HOUSE, WEATHER, BGM_OF_EVENT, PROFILES } = ctx;
const BEAT = "abcde", bad = [];
const err = (m) => bad.push(m);
const has = (dir2, name) => fs.existsSync(path.join(dir, "art", dir2, name + ".webp"));

const events = new Set(), beats = new Map(); // "1-18b" → 선택지 수
const speakers = new Map(), faces = new Map();
for (const c of STORY) for (const e of c.events) {
  events.add(e.id);
  e.beats.forEach((b, bi) => {
    beats.set(e.id + BEAT[bi], b.choices.length);
    for (const t of b.text) {
      if (t.who) speakers.set(t.who, (speakers.get(t.who) || 0) + 1);
      if (t.who && t.face) faces.set(`${t.who}:${t.face}`, (faces.get(`${t.who}:${t.face}`) || 0) + 1);
    }
  });
}
// "5-20" · "5-20b" · "5-20b:1" 꼴 열쇠가 실제 사건 · 장면 · 선택지인지
function key(k, where) {
  const m = /^(\d-\d+)([a-e])?(?::(\d))?$/.exec(k);
  if (!m) return; // 배경 이름 같은 다른 열쇠
  if (!events.has(m[1])) return err(`${where}: 없는 사건 ${k}`);
  if (m[2] && !beats.has(m[1] + m[2])) return err(`${where}: 없는 장면 ${k}`);
  if (m[3] != null && +m[3] >= beats.get(m[1] + (m[2] || "a"))) err(`${where}: 없는 선택지 ${k}`);
}
for (const [name, table] of Object.entries({ BG_OF, OUTFIT_OF, CG_AT, CG_IF, WEATHER, BGM_OF_EVENT })) Object.keys(table).forEach((k) => key(k, name));
Object.values(CG_IF).forEach(([k]) => key(k, "CG_IF 조건"));
for (const p of PROFILES) for (const [need] of p.secrets) if (typeof need === "string") key(need, `인물 사전 ${p.who}`);
// game.js 의 엔딩 추가 글 · 그 밖에 p["…"] 로 고른 기록을 보는 곳
for (const m of fs.readFileSync(path.join(dir, "game.js"), "utf8").matchAll(/p\["(\d-\d+[a-e]?)"\] === (\d)/g)) key(`${m[1]}:${m[2]}`, "game.js 고른 기록");

// 사건마다 배경이 있는지, 그 그림 · 장소 이름이 있는지
for (const id of events) if (!BG_OF[id]) err(`BG_OF: 배경 없는 사건 ${id}`);
for (const [k, b] of Object.entries(BG_OF)) {
  if (!has("bg", b)) err(`BG_OF ${k}: 배경 그림 없음 ${b}`);
  if (!PLACE[b]) err(`PLACE: 장소 이름 없음 ${b}`);
}
for (const [k, c] of Object.entries(CG_AT)) { if (!has("cg", c)) err(`CG_AT ${k}: CG 그림 없음 ${c}`); if (!CG_TITLE[c]) err(`CG_TITLE: 제목 없음 ${c}`); }
// CG_LINE: 장면이 있고, 그 장면 글에 그 말이 있는지
const beatText = (k) => { const e = STORY.flatMap((c) => c.events).find((x) => x.id === k.slice(0, -1)); return e && e.beats[BEAT.indexOf(k.slice(-1))]; };
// BG_LINE(장면 도중 배경 바꿈): 장면 · 배경 그림이 있고, 적은 글이 모두 그 장면 글에 있는지
for (const [k, list] of Object.entries(BG_LINE)) {
  key(k, "BG_LINE");
  const b = beatText(k);
  for (const [subs, bgName] of list) {
    if (!has("bg", bgName)) err(`BG_LINE ${k}: 배경 그림 없음 ${bgName}`);
    for (const sub of subs) if (!b || !b.text.some((t) => (t.t || "").includes(sub))) err(`BG_LINE ${k}: 장면 글에 "${sub}" 없음`);
  }
}
const LINES = Object.keys(CG_LINE).flatMap((k) => (Array.isArray(CG_LINE[k][0]) ? CG_LINE[k] : [CG_LINE[k]]).map((v) => [k, v]));
for (const [k, [sub, c]] of LINES) {
  key(k, "CG_LINE");
  const b = beatText(k);
  if (!b || !b.text.some((t) => (t.t || "").includes(sub))) err(`CG_LINE ${k}: 장면 글에 "${sub}" 없음`);
  if (!has("cg", c)) err(`CG_LINE ${k}: CG 그림 없음 ${c}`);
  if (!CG_TITLE[c]) err(`CG_TITLE: 제목 없음 ${c}`);
}
// CG_LINE 의 줄은 그 사건이 보이는 판에서는 늘 보여야 함(짧은 판에서 줄이 잘리면 CG 가 안 뜸)
for (const [k, [sub]] of LINES) {
  const e = STORY.flatMap((x) => x.events).find((x) => x.id === k.slice(0, -1)), b = beatText(k);
  const ts = b ? b.text.filter((x) => (x.t || "").includes(sub)) : []; // 판마다 문장이 다른 줄(v 12 · v 3)은 합쳐서 봄
  const vs = ts.some((x) => !x.v) ? "123" : ts.map((x) => x.v).join("");
  if (ts.length && ![...(e.v || "123")].every((n) => vs.includes(n))) err(`CG_LINE ${k}: CG 를 띄우는 줄 "${sub}"이(가) 짧은 판에서 잘림({${vs}})`);
}
const usedCG = [...Object.values(CG_AT), ...LINES.map(([, [, c]]) => c)];
for (const c of ART.cg) if (!usedCG.includes(c)) err(`쓰이지 않는 CG ${c}`);
// CG_WAIT: 그 CG 가 뜨는 자리(선택 결과 · 장면 글)에 띄울 대사가 있어야 함(없으면 CG 가 안 뜸)
for (const [k, c] of Object.entries(CG_AT)) {
  const w = ctx.CG_WAIT && ctx.CG_WAIT[c];
  if (!w) continue;
  const [bk, i] = k.split(":");
  const ev = STORY.flatMap((ch) => ch.events).find((e) => bk.startsWith(e.id));
  const b = ev && ev.beats["abcde".indexOf(bk.slice(-1))];
  const scope = b ? (i != null ? b.choices[+i].result : b.text.map((t) => t.t).join(" ")) : "";
  if (![].concat(w).some((s) => scope.includes(s))) err(`CG_WAIT ${c}: 띄울 대사가 ${k} 에 없음`);
}
// 움직이는 CG: 바뀌는 대사가 대본에 있어야 함(없으면 시작 장면에서 멈춰 있음)
const allText = JSON.stringify(STORY);
for (const [c, [subs]] of Object.entries(ctx.CG_MOVE || {})) for (const sub of [].concat(subs)) {
  if (!allText.includes(sub)) err(`CG_MOVE ${c}: 바뀌는 대사 "${sub}" 이(가) 대본에 없음`);
  if (!(ART.cgmove || []).includes(c + "_start")) err(`CG_MOVE ${c}: 시작 장면 그림 없음`);
}
for (const [k, a] of Object.entries(ENDING_ART)) if (!has("ending", a)) err(`ENDING_ART ${k}: 그림 없음 ${a}`);
for (const [k, o] of Object.entries(OUTFIT_OF)) for (const n of Object.values(o)) if (!has("char", n)) err(`OUTFIT_OF ${k}: 그림 없음 ${n}`);
for (const [who, n] of Object.entries(SPRITE_OF)) if (!has("char", n)) err(`SPRITE_OF ${who}: 그림 없음 ${n}`);
for (const p of PROFILES) if (!SPRITE_OF[p.who]) err(`인물 사전 ${p.who}: 초상화 그림 없음`);

// 알림(문제는 아님): 그림 없이 말하는 인물, 그림 없는 표정
const noArt = [...speakers].filter(([w]) => !SPRITE_OF[w]).sort((a, b) => b[1] - a[1]);
const noFace = [...faces].filter(([k]) => { const [w, f] = k.split(":"); return SPRITE_OF[w] && !ART.char.includes(`${SPRITE_OF[w]}_${f}`); });
const noHouse = [...speakers].filter(([w]) => SPRITE_OF[w] && !HOUSE[w]).map(([w]) => w);
console.log(`사건 ${events.size} · 장면 ${beats.size} · 말하는 인물 ${speakers.size}`);
console.log(`그림 없이 말하는 인물(${noArt.length}): ${noArt.map(([w, n]) => `${w} ${n}`).join(" · ")}`);
console.log(`그림 없는 표정(기본 얼굴로 나옴, ${noFace.length}): ${noFace.map(([k, n]) => `${k} ${n}`).join(" · ")}`);
console.log(`이름표 색 없는 인물(${noHouse.length}): ${noHouse.join(" · ")}`);
// 짧은 판에서 통째로 빠지는 사건({2} · {3})의 선택을 다른 곳이 쓰면 안 됨(그 판에선 선택 기록이 없음)
const refs = new Set();
for (const c of STORY) for (const e of c.events) for (const b of e.beats) { // 같은 사건 안의 장면 조건은 참조로 치지 않음(사건째 빠지면 같이 빠짐)
  if (b.if && b.if[0].slice(0, -1) !== e.id) refs.add(b.if[0].slice(0, -1));
  for (const t of b.text) if (t.if && t.if[0].slice(0, -1) !== e.id) refs.add(t.if[0].slice(0, -1));
}
// CG_AT · CG_LINE 은 그 선택 결과를 화면에 띄울 뿐 다른 사건의 진행을 바꾸지 않음 → 참조로 안 셈(12-02, 1-17 시무룩 CG). CG_IF 는 조건이라 셈
const ext = [CG_IF].flatMap((t) => Object.keys(t))
  .concat(PROFILES.flatMap((p) => p.secrets.map(([n]) => n)).filter((n) => typeof n === "string"))
  .concat([...fs.readFileSync(path.join(dir, "game.js"), "utf8").matchAll(/p\["(\d-\d+)[a-e]?"\]/g)].map((m) => m[1]));
for (const k of ext) refs.add(String(k).replace(/[a-e]?(:\d)?$/, ""));
for (const c of STORY) for (const e of c.events)
  if (e.v && refs.has(e.id) && e.beats.some((b) => b.choices.length)) err(`${e.id}: 분량 표시({${e.v}})로 빠지는 사건인데 다른 곳이 이 사건의 선택을 씀`);
const byVer = [1, 2, 3].map((v) => STORY.reduce((a, c) => a + c.events.filter((e) => (e.v || "123").includes(v)).length, 0));
console.log(`판별 사건 수: 라이트 ${byVer[0]} · 노말 ${byVer[1]} · 하드 ${byVer[2]}`);
console.log(bad.length ? `문제 ${bad.length}\n` + bad.join("\n") : "문제 0");
process.exit(bad.length ? 1 : 0);
