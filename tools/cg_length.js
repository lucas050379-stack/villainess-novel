// CG 가 뜬 뒤 몇 줄 동안 보이는지(판별). node tools/cg_length.js — 짧은 것부터
const fs = require("fs"), path = require("path"), vm = require("vm");
const dir = path.join(__dirname, ".."), ctx = { location: { search: "" }, console };
vm.createContext(ctx);
for (const f of ["story.js", "stagedata.js"]) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8").replace(/^const /gm, "var "), ctx);
const { STORY, CG_AT, CG_LINE, CG_WAIT, CG_TITLE, BG_LINE } = ctx, B = "abcde";
const SKIP = new RegExp(fs.readFileSync(path.join(dir, "stage.js"), "utf8").match(/const SKIP = \/(.+?)\/;/)[1]);
const hits = (t, s) => [].concat(s).some((x) => t.includes(x));
const vis = (x, v) => !x.v || x.v.includes(String(v));
const parts = (r, v) => (r || "").split(" / ").filter(Boolean).map((p) => [p.match(/^\{([123]{1,3})\}\s*/), p]).filter(([m]) => !m || m[1].includes(String(v))).map(([m, p]) => (m ? p.slice(m[0].length) : p));
const cut = (key, lines, from) => { // from 줄부터 걷힐 때까지 줄 수(SKIP · BG_LINE 에서 걷힘)
  let n = 0;
  for (let i = from; i < lines.length; i++) {
    const [t, who, first] = lines[i];
    if (i > from && ((!who && !first && SKIP.test(t)) || (BG_LINE[key] || []).some(([s]) => hits(t, s)))) break;
    n++;
  }
  return n;
};
const out = {};
for (const c of STORY) for (const e of c.events) e.beats.forEach((b, bi) => {
  const key = e.id + B[bi];
  for (const v of [1, 2, 3]) {
    if (!vis(e, v)) continue;
    const text = (b.text || []).filter((x) => vis(x, v)).map((x, i) => [x.t || "", x.who, i === 0]);
    const res = (b.choices || []).map((ch) => parts(ch.result, v).map((p, i) => [p.replace(/^[♡☁]\s*/, ""), /^[^\s:"]{1,8}(\([^)]*\))?: "/.test(p), i === 0]));
    const put = (cg, n, how) => { (out[cg] = out[cg] || { how, key, n: {} }).n[v] = n; };
    for (const lc of (CG_LINE[key] ? (Array.isArray(CG_LINE[key][0]) ? CG_LINE[key] : [CG_LINE[key]]) : [])) { const i = text.findIndex(([t]) => t.includes(lc[0])); if (i >= 0) { const a = cut(key, text, i); put(lc[1], a === text.length - i && res.length ? a + Math.min(...res.map((r) => cut(key, r, 0))) : a, "줄"); } }
    if (CG_AT[key]) put(CG_AT[key], text.length, "장면 시작");
    res.forEach((r, i) => { const cg = CG_AT[`${key}:${i}`]; if (!cg) return; const w = CG_WAIT[cg]; const from = w ? Math.max(0, r.findIndex(([t]) => hits(t, w))) : 0; put(cg, cut(key, r, from), "선택 " + (i + 1)); });
  }
});
const rows = Object.entries(out).map(([cg, o]) => [cg, CG_TITLE[cg] || "", o.key, o.how, [1, 2, 3].map((v) => o.n[v] ?? "-")]);
rows.sort((a, b) => Math.min(...a[4].filter((x) => x !== "-")) - Math.min(...b[4].filter((x) => x !== "-")));
for (const r of rows) console.log(r[0].padEnd(7), r[4].join("/").padEnd(9), r[2].padEnd(6), r[3].padEnd(6), r[1]);
