"""12-02 사용자: 라이트는 CG 장면 일부를 뺌 — 그 CG 는 라이트에서 안 뜨고(stagedata CG_LIGHT_OFF), CG 뒤 늘린 글은 CG 줄 + 두 줄만 남기고 {23}(노말 · 하드 전용).
CG 구간 = CG 가 뜨는 줄/조각부터 시간이 넘어가는 줄 · 선택지 · 사건 끝 앞까지. 조건 줄([..])은 건드리지 않음."""
import json, re, shutil, subprocess
OFF = ("1_04 1_09 1_13 1_80 2_04 2_10b 2_14 2_81 3_02 3_05 3_08 3_10 4_00 4_01 4_02 4_03 4_08 4_14 4_83 5_05 5_11 5_14 5_16 5_23 5_24 6_09b 6_13 6_80 6_81 "
       "1_06s 1_16s 1_17s 2_11s 3_11s 4_10s 4_18s 5_05s 5_20s 5_82s 6_02s 6_10s 7_06s 7_13s").split()
KEEP_N = 2
SKIP = re.compile(r"^(며칠 뒤|몇 주 뒤|몇 달 뒤|일주일 뒤|한 달 뒤|다음 날|이튿날|그날 밤|그 밤|그날 저녁|그날 오후|그 주 내내|그 주말|저녁,|밤,|새벽녘|토요일,|\d+월)")
js = r'''global.location={search:""};const fs=require("fs");eval(["story.js","stagedata.js"].map(f=>fs.readFileSync(f,"utf8").replace(/^const /gm,"var ")).join("\n"));
const B="abcde",ev={};for(const c of STORY)for(const e of c.events)ev[e.id]=e;const out=[];
for(const [k,cg] of Object.entries(CG_AT)){const [bk,i]=k.split(":");if(i==null)continue;const e=ev[bk.slice(0,-1)],bi=B.indexOf(bk.slice(-1)),ch=e.beats[bi].choices[+i];
 const ord=e.beats.slice(0,bi).filter(b=>(b.choices||[]).some(c=>c.label===ch.label)).length;out.push({cg,kind:"res",ev:e.id,label:ch.label,ord,wait:[].concat(CG_WAIT[cg]||[])})}
for(const [k,[t,cg]] of Object.entries(CG_LINE))out.push({cg,kind:"line",ev:k.slice(0,-1),text:t});
console.log(JSON.stringify(out));'''
items = [x for x in json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8").stdout) if x["cg"] in OFF]
tagged = 0; seen = set()
strip = lambda f: re.sub(r"^(\{[123]+\})", "", f)
for y in range(1, 8):
    p = f"docs/story/{y}.md"; s = open(p, encoding="utf-8", newline="").read(); nl = "\r\n" if "\r\n" in s else "\n"; L = s.split(nl)
    for it in [x for x in items if int(x["ev"][0]) == y]:
        a = next(i for i, l in enumerate(L) if l.startswith("#### " + it["ev"] + " ")); b = next((i for i in range(a + 1, len(L)) if L[i].startswith("#### ")), len(L))
        if it["kind"] == "res":
            idx = [i for i in range(a, b) if re.match(r"- [①②③] (★ )?(\([^)]*\) )?" + re.escape(it["label"]) + r"( \(원작\))? — ", L[i])][it["ord"]:it["ord"] + 1]
            assert len(idx) == 1, it
            head, rest = L[idx[0]].split(" — ", 1); body, nums = rest.rsplit(" — ", 1); fr = body.split(" / ")
            w = next((i for i, f in enumerate(fr) if any(t in f for t in it["wait"])), 0)
            vis = 0
            for i in range(w, len(fr)):
                core = re.sub(r"^[♡☁]\s*", "", strip(fr[i]))
                if i > w and SKIP.match(core): break
                if re.match(r"\{[123]+\}", fr[i]): continue
                vis += 1
                if vis > KEEP_N + 1: fr[i] = "{23}" + fr[i]; tagged += 1
            L[idx[0]] = head + " — " + " / ".join(fr) + " — " + nums
        else:
            hit = [i for i in range(a, b) if it["text"] in L[i]]
            if not hit: continue
            vis = 0
            for i in range(hit[-1], b):
                l = L[i]; core = strip(l)
                if i > hit[-1] and (l.startswith(("- ", "@", "####")) or SKIP.match(core)): break
                if not l.strip() or l.startswith((">", "[")) or re.match(r"\{[123]+\}", l): continue
                vis += 1
                if vis > KEEP_N + 1: L[i] = "{23}" + l; tagged += 1
    open(p + ".tmp", "w", encoding="utf-8", newline="").write(nl.join(L)); shutil.move(p + ".tmp", p)
p = "stagedata.js"; s = open(p, encoding="utf-8", newline="").read()
if "CG_LIGHT_OFF" not in s:
    a = s.index("const CG_TITLE = {")
    s = s[:a] + "// 12-02 라이트 판에서는 뜨지 않는 CG(곁가지 · 선물 설렘 · 시무룩). 그 장면 글도 CG 줄 + 두 줄만 라이트에(tools/light_cg_1202.py)\nconst CG_LIGHT_OFF = new Set(" + json.dumps(OFF) + ");\n" + s[a:]
    open(p + ".tmp", "w", encoding="utf-8", newline="").write(s); shutil.move(p + ".tmp", p)
print("라이트에서 뺀 줄 · 조각", tagged)
