"""12-02 사용자: CG 가 나오는 곳의 대본을 늘림 — 라이트 판에서 CG 뒤 글이 한두 줄뿐인 선택 결과에, 노말 판({23}) 다음 조각들을 라이트에도 보이게(CG 뒤 4줄까지).
한 번 돌리는 도구. 대상은 stagedata CG_AT 의 '장면:선택' 과 CG_WAIT."""
import json, re, shutil, subprocess
js = r'''
global.location={search:""};const fs=require("fs");eval(["story.js","stagedata.js"].map(f=>fs.readFileSync(f,"utf8").replace(/^const /gm,"var ")).join("\n"));
const B="abcde",out=[];
for(const [k,cg] of Object.entries(CG_AT)){const [bk,i]=k.split(":");if(i==null)continue;
 const e=STORY.flatMap(c=>c.events).find(e=>e.id===bk.slice(0,-1));const ch=e.beats[B.indexOf(bk.slice(-1))].choices[+i];
 const bi=B.indexOf(bk.slice(-1));const ord=e.beats.slice(0,bi).filter(b=>(b.choices||[]).some(c=>c.label===ch.label)).length;
 out.push({y:+bk[0],ev:e.id,ord,label:ch.label,wait:[].concat(CG_WAIT[cg]||[]),cg})}
console.log(JSON.stringify(out));'''
items = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8").stdout)
NEED, tot = 99, 0  # 12-02 둘째: 4줄도 짧다 → CG 뒤는 노말 판 조각 전부
for y in range(1, 8):
    p = f"docs/story/{y}.md"; s = open(p, encoding="utf-8", newline="").read()
    nl = "\r\n" if "\r\n" in s else "\n"; L = s.split(nl)
    for it in [x for x in items if x["y"] == y]:
        idx = [i for i, l in enumerate(L) if re.match(r"- [①②③] (★ )?(\([^)]*\) )?" + re.escape(it["label"]) + r"( \(원작\))? — ", l)]
        a = next(i for i, l in enumerate(L) if l.startswith("#### " + it["ev"] + " ")); b = next((i for i in range(a + 1, len(L)) if L[i].startswith("#### ")), len(L))
        idx = [i for i in idx if a < i < b][it["ord"]:it["ord"] + 1]  # 그 사건 안에서, 같은 글(성공 · 실패)이면 장면 순서로
        assert len(idx) == 1, (it["label"], idx)
        head, rest = L[idx[0]].split(" — ", 1); body, nums = rest.rsplit(" — ", 1)
        fr = body.split(" / ")
        light = lambda f: not re.match(r"\{[23]+\}", f)
        w = next((i for i, f in enumerate(fr) if any(t in f for t in it["wait"])), 0)
        if not light(fr[w]): w = next((i for i in range(w, len(fr)) if light(fr[i])), w)  # 라이트에선 뒤의 보이는 조각에서 뜸
        n = sum(light(f) for f in fr[w:]); add = 0
        for i in range(w + 1, len(fr)):
            if n >= NEED: break
            if fr[i].startswith("{23}"): fr[i] = fr[i][4:]; n += 1; add += 1
        if add: L[idx[0]] = head + " — " + " / ".join(fr) + " — " + nums; tot += add; print(it["cg"], "+", add)
    open(p + ".tmp", "w", encoding="utf-8", newline="").write(nl.join(L)); shutil.move(p + ".tmp", p)
print("라이트에 보이게 한 조각", tot)
