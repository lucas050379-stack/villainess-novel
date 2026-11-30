"""plan.md 의 선택지 숫자로 엔딩이 어떻게 나오는지 본다. 엔딩 규칙은 game.js 와 같게 둘 것.
python tools/balance.py
"""
import json, random, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
from build_story import parse, BEAT

RIVALS = ("헤르미온느", "지니", "초")
RIVAL_END = 55  # 라이벌 엔딩: 라이벌이 호감보다 높고 이 값 이상 — game.js 와 같게
RIVAL_MARGIN = 10  # 라이벌이 호감과 이만큼 이내면 엇갈린 마음 · 질투 사건 — game.js 와 같게


def ending(g, stars_ok):
    if g.get("의심", 0) >= 100:
        return "가문 파탄"
    if g.get("볼드모트", 0) >= 100:
        return "처형"
    if g["호감"] <= 0:
        return "철천지원수"
    top = max(RIVALS, key=lambda r: g.get(r, 0))  # 12-02 해리 마음이 라이벌에게 더 기울면(호감과 상관없이)
    if g.get(top, 0) > g["호감"] and g.get(top, 0) >= RIVAL_END:
        return f"엇갈린 마음 · {top}"
    if g["호감"] >= 80:
        if stars_ok and g["호감"] >= 90 and g["의심"] <= 50 and g.get("볼드모트", 0) <= 50:
            return "진엔딩"
        return "해리" if g["의심"] <= 50 else "사랑의 도피"
    return "원작 몰락" if g["호감"] < 30 else "생존"


def jealous_ok(g, rival):
    return not rival or g.get(rival, 0) >= g["호감"] - RIVAL_MARGIN


def dead(g):
    return g.get("의심", 0) >= 100 or g.get("볼드모트", 0) >= 100


def apply(g, d):
    g = dict(g)
    for k, v in d.items():
        g[k] = max(0, min(100, round(g[k] + v, 1)))  # game.js clamp 과 같게(소수 한 자리)
    return g


VER = next((int(a[6:]) for a in sys.argv if a.startswith("--ver=")), 3)  # 분량 판: 1 라이트 · 2 미디움 · 3 하드(사건 머리의 {2} · {3} 은 그 판보다 높으면 빠짐)


def timeline():
    """('appear', {...}) · ('yearend',) · ('beat', key, need, if, [d...], star_idx, game)"""
    out, chs = [], parse()
    for ci, ch in enumerate(chs):
        out.append(("appear", ch["appear"]))
        for e in ch["events"]:
            if str(VER) not in e.get("v", "123"):
                continue
            for bi, b in enumerate(e["beats"]):
                if b["choices"]:
                    star = next((i for i, c in enumerate(b["choices"]) if c["star"]), None)
                    out.append(("beat", e["id"] + BEAT[bi], e["need"], b.get("if"),
                                [(c["d"], c["need"]) for c in b["choices"]], star, "game" in b, e["jealous"]))
        if ci < len(chs) - 1:
            out.append(("yearend", ch["drift"]))
    return out


def run(tl, pick):
    """pick(choices, g, is_game) → index. 결과 (엔딩, 게이지). 고른 횟수는 run.count"""
    g, picks, stars = {}, {}, []
    run.count = run.games = 0
    for item in tl:
        if item[0] == "appear":
            g.update(item[1])
        elif item[0] == "yearend":
            g = apply(g, {k: v for k, v in item[1].items() if k in g})
            if dead(g):
                return ending(g, False), g
            if g["호감"] <= 0:
                return "철천지원수", g
        else:
            _, key, need, cond, ch, star, game, jeal = item
            if (need and g["호감"] < need) or (cond and picks.get(cond[0]) not in cond[1]) or not jealous_ok(g, jeal):
                continue
            ok = [i for i, (_, nd) in enumerate(ch) if not nd or g.get(nd[0], 0) >= nd[1]]
            run.key, run.ok = key, ok  # --best 가 씀
            i = ok[pick([ch[i][0] for i in ok], g, game)]
            run.count += 1
            run.games += bool(game)  # 미니게임은 고르는 게 아님
            picks[key] = i
            if star is not None:
                stars.append(i == star)
            g = apply(g, ch[i][0])
            if dead(g):
                return ending(g, False), g
    return ending(g, all(stars) and len(stars) == N_STARS), g


def beam(tl, target, width=3000):
    """target 엔딩에 닿는 길 찾기. 게이지가 다섯이라 DP 대신 빔 탐색."""
    # 각 시점 뒤에 아직 조건으로 쓰일 장면 키 — 다 쓰인 선택 기록은 버려 갈래 수를 줄인다
    later = [set() for _ in range(len(tl) + 1)]
    for k in range(len(tl) - 1, -1, -1):
        it = tl[k]
        later[k] = later[k + 1] | ({it[3][0]} if it[0] == "beat" and it[3] else set())
    cond_keys = later[0]
    states = [({}, {}, True, 0, None)]  # 게이지, 조건에 쓰이는 선택, ★ 다 골랐나, ★ 수, 고른 길(앞 길, 장면, 번호)
    for k, item in enumerate(tl):
        if item[0] == "appear":
            states = [({**g, **item[1]}, p, s, n, h) for g, p, s, n, h in states]
            continue
        if item[0] == "yearend":
            states = [(apply(g, {a: b for a, b in item[1].items() if a in g}), p, s, n, h) for g, p, s, n, h in states]
            states = [st for st in states if st[0]["호감"] > 0 and not dead(st[0])]
            continue
        _, key, need, cond, ch, star, _, jeal = item
        nxt = {}
        for g, p, s, n, h in states:
            if (need and g["호감"] < need) or (cond and p.get(cond[0]) not in cond[1]) or not jealous_ok(g, jeal):
                opts = [(g, p, s, n, h)]
            else:
                opts = []
                for i, (d, nd) in enumerate(ch):
                    if nd and g.get(nd[0], 0) < nd[1]:
                        continue
                    np = {**p, key: i} if key in cond_keys else p
                    np = {a: b for a, b in np.items() if a in later[k + 1]}
                    ns, nn = (s and i == star, n + 1) if star is not None else (s, n)
                    if target == "진엔딩" and not ns:
                        continue
                    opts.append((apply(g, d), np, ns, nn, (h, key, i)))
            for o in opts:
                if not dead(o[0]):
                    nxt[(tuple(sorted(o[0].items())), tuple(sorted(o[1].items())), o[2])] = o
        def score(o):
            g = o[0]
            rival = max(g.get(r, 0) for r in RIVALS)
            return g["호감"] - max(0, rival - g["호감"] + 10) * 2 - g["의심"] * 0.6 - g.get("볼드모트", 0) * 0.6
        # 조건에 쓰이는 선택(갈래)마다 따로 상위를 남김 — 게이지가 꽉 차면 갈래 차이가 점수에 안 보여 잘려 나가므로
        groups = {}
        for o in nxt.values():
            groups.setdefault(tuple(sorted(o[1].items())), []).append(o)
        per = max(10, width // max(1, len(groups)))
        states = [o for grp in groups.values() for o in sorted(grp, key=score, reverse=True)[:per]]
        states = sorted(states, key=score, reverse=True)[:width * 3]
    for g, p, s, n, h in states:
        e = ending(g, s and n == N_STARS)
        if e == target:
            beam.path = {}
            while h:  # 고른 길을 거슬러 풀어 둠(--export 가 씀)
                beam.path[h[1]] = h[2]
                h = h[0]
            return e, g
    return "못 닿음", max(states, key=lambda o: o[0]["호감"])[0] if states else None


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    tl = timeline()
    N_STARS = sum(1 for t in tl if t[0] == "beat" and t[5] is not None)
    n = sum(1 for t in tl if t[0] == "beat")
    print(f"선택 장면 {n}개")
    print("늘 호감 최대 :", run(tl, lambda c, g, gm: max(range(len(c)), key=lambda i: (c[i].get("호감", 0), -c[i].get("의심", 0)))))
    print("늘 의심 최소 :", run(tl, lambda c, g, gm: min(range(len(c)), key=lambda i: (c[i].get("의심", 0), -c[i].get("호감", 0)))))
    if "--export" in sys.argv:  # 테스트판 저장 칸용: 진엔딩으로 가는 길의 선택을 testpath.js 로
        e, g = beam(tl, "진엔딩")
        assert e == "진엔딩", e
        head = "// tools/balance.py --export 가 만든 파일: 진엔딩으로 가는 선택(장면 → 번호). 테스트판 저장 칸이 씀"
        body = "const BEST_PICKS = " + json.dumps(dict(sorted(beam.path.items())), ensure_ascii=False) + ";"
        (ROOT / "testpath.js").write_text(head + chr(10) + body + chr(10), encoding="utf-8")
        print("testpath.js", len(beam.path), g)
        sys.exit()
    if "--fast" not in sys.argv:
        for target in ("해리", "진엔딩"):
            print(f"{target} 길    :", beam(tl, target))
    # 12-02 미연시를 아는 사람 흉내(--savvy): 수치는 못 보지만 '해리에게 좋은 선택'은 대체로 알아봄. 미니게임 성공 75%
    # 12-02 최선의 선택(진엔딩 길 testpath.js)을 p 확률로 고르고, 나머지는 아무거나(--best)
    if "--best" in sys.argv:
        import re
        best = json.loads(re.search(r"BEST_PICKS = (\{.*\});", (ROOT / "testpath.js").read_text(encoding="utf-8"))[1])
        for p in (.6, .7, .8, .9, 1):
            def pick(c, g, gm):
                b = best.get(run.key)
                return run.ok.index(b) if b in run.ok and random.random() < p else random.randrange(len(c))
            random.seed(1); t = {}
            for _ in range(5000):
                e = run(tl, pick)[0]; t[e] = t.get(e, 0) + 1
            print(f"{p:.0%}", {k: f"{v / 5000:.0%}" for k, v in sorted(t.items(), key=lambda kv: -kv[1])})
        sys.exit()
    if "--savvy" in sys.argv:
        hv = lambda d: d.get("호감", 0) * 3  # 12-02 호감을 학년별 0.2~0.4 배로 줄였음 — 사람은 수치를 모르니 원래 크기로 견줌
        def player(know, careful, weight):
            def pick(c, g, gm):
                r = range(len(c))
                if gm: return 0 if random.random() < .75 else len(c) - 1
                if random.random() > know: return random.randrange(len(c))      # 못 알아본 선택지
                if careful and max(g.get("의심", 0), g.get("볼드모트", 0)) >= careful:  # 위험해지면 몸을 사림
                    return min(r, key=lambda i: (c[i].get("의심", 0) + c[i].get("볼드모트", 0), -hv(c[i])))
                return max(r, key=lambda i: hv(c[i]) - weight * (max(c[i].get("의심", 0), 0) + max(c[i].get("볼드모트", 0), 0)))
            return pick
        for name, pl in (("해리 편만 드는 사람(위험 안 봄)", player(.8, 0, 0)), ("의심이 60 넘으면 몸 사리는 사람", player(.8, 60, 0)),
                         ("둘만 있을 때를 고르는 신중한 사람", player(.8, 70, .5))):
            random.seed(1); t = {}
            for _ in range(5000):
                e = run(tl, pl)[0]; t[e] = t.get(e, 0) + 1
            print(name, ":", {k: f"{v / 5000:.0%}" for k, v in sorted(t.items(), key=lambda kv: -kv[1])})
        sys.exit()
    random.seed(1)
    N, tally, counts = 20000, {}, []
    for _ in range(N):
        e = run(tl, lambda c, g, gm: random.randrange(len(c)))[0]
        tally[e] = tally.get(e, 0) + 1
        counts.append((run.count - run.games, e not in ("가문 파탄", "처형", "철천지원수")))
    done = [c for c, ok in counts if ok]  # 끝까지 간 판 — 도중에 끝난 판은 선택이 적음
    print("(미니게임 빼고 센 수)", end=" ")
    print(f"한 판 선택 수: 전체 평균 {sum(c for c, _ in counts) / N:.0f} · 끝까지 간 판 평균 {sum(done) / len(done):.0f} (최소 {min(done)} · 최대 {max(done)})")
    print("무작위 선택  :", {k: f"{v / N:.0%}" for k, v in sorted(tally.items(), key=lambda kv: -kv[1])})
