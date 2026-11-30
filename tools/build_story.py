"""docs/plan.md 의 '사건과 선택지' 절(대본은 docs/story/1~7.md) → story.js
python tools/build_story.py
쓰는 법은 plan.md 그 절 머리에 있음.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAN = ROOT / "docs" / "plan.md"
OUT = ROOT / "story.js"
NUM = "①②③④⑤"
BEAT = "abcde"
GAUGES = ["의심", "호감", "헤르미온느", "지니", "초", "볼드모트"]
GAMES = ["타이밍", "피하기", "순서", "주문", "마법약", "스니치", "결투"]
# 대사 줄 `이름: "…"` 의 이름. 여기 없는 이름으로 대사를 쓰면 빌드가 멈춤(오타 잡기)
SPEAKERS = set("카르카로프 케이티 웜테일 드라코니아 해리 론 헤르미온느 지니 네빌 루나 프레드 조지 퍼시 아버지 어머니 대부 덤블도어 맥고나걸 해그리드 크레이브 고일 팬지 플린트 루핀 시리우스 그분 이모 도비 크룸 엄브리지 리타 슬러그혼 퀴렐 필치 무디 트릴로니 올리밴더 모자 록하트 머틀 퍼지 아서 몰리 세드릭 초 크리처 루시우스 나르시사 스네이프 톰 후치 그레이백 아라고그 버크 플리트윅 스프라우트 우드 앤젤리나 라벤더 파르바티 블레이즈 노트 마리에타 킹즐리 통스 빌 플뢰르 찰리 그롭 버논 마지 카카로프 막심 크라우치 페티그루 레귤러스 아리아나 그린그래스 아스토리아 다프네 자비니 리 올리버 해너 어니 콜린 데니스 거미 말킨 피브스 피렌체 로넌 베인 위즐리부인".split())
SPEECH = re.compile(r"^([^\s:\[\]\"]{1,8}(?:\([^)\s]{1,4}\))?): (.+)$")
CHOICE = re.compile(rf"^- ([{NUM}]) (★ )?(.+?) — (의심 [+-]?\d+(?: · \S+ [+-]?\d+(?:\.\d)?)*)$")
COND = re.compile(rf"^\[(\d-\d\d)([{BEAT}]?)([{NUM}]+)\] ?(.*)$")
NEED = re.compile(r"\s*\(호감 (\d+) 이상일 때\)")
JEAL = re.compile(r"\s*\(질투 (헤르미온느|지니|초)\)")  # 그 라이벌이 호감에 따라붙었을 때만 나오는 사건(장면 하나)
GNAME = "|".join(GAUGES)
CNEED = re.compile(rf"^\(({GNAME}) (\d+) 이상\)\s*")          # 선택지 앞: 그 값 이상일 때만 보임
GCOND = re.compile(rf"^\[({GNAME}) (\d+) (이상|미만)\] (.+)$")  # 글 줄: 게이지 조건
VER = re.compile(r"^\{([123]{1,3})\}\s*")  # 분량: 이 줄이 보이는 판(1 라이트 · 2 미디움 · 3 하드). {23} · {3} · {1} · {12} … 표시 없음 = 세 판 모두


def pairs(s, n):
    d = {k: float(v) if "." in v else int(v) for k, v in re.findall(r"(\S+) ([+-]?\d+(?:\.\d)?)", s)}  # 12-02 호감 · 라이벌은 소수 한 자리
    bad = set(d) - set(GAUGES)
    assert not bad, f"{n} 모르는 게이지 {bad}"
    return d


# `해리(웃음): "…"` 의 표정 → 그림 이름 끝(art/char/<인물>_<표정>.webp)
FACES = {"웃음": "smile", "화남": "angry", "슬픔": "sad", "놀람": "surprised", "부끄럼": "blush", "비웃음": "smirk", "진지": "serious"}


def speech(item, n):
    """`해리: "…"` 줄이면 말하는 사람을 떼어 who 로. `해리(웃음): "…"` 이면 표정도 face 로."""
    m = SPEECH.match(item["t"])
    if m and m[2][:1] in "\"'(…“":
        who, face = m[1], None
        fm = re.match(r"^(.+?)\((.+)\)$", who)
        if fm:
            who, face = fm[1], fm[2]
            assert face in FACES, f"{n} 모르는 표정 '{face}' (쓸 수 있는 것: {' · '.join(FACES)})"
        assert who in SPEAKERS, f"{n} 모르는 말하는 사람 '{who}' (SPEAKERS 에 추가)"
        item = {**item, "who": who, "t": m[2]}
        if face:
            item["face"] = FACES[face]
    return item


def cond(m):
    return [m[1] + (m[2] or "a"), [NUM.index(c) for c in m[3]]]


def parse():
    chapters, chap, ev, inside = [], None, None, False

    def beat(new=False):
        """선택지 뒤에 글 · 조건 · 게임이 오면 새 장면. 선택지는 지금 장면에 붙음."""
        if new or not ev["beats"]:
            ev["beats"].append({"text": [], "choices": []})
        return ev["beats"][-1]

    def opening():
        return beat(new=bool(ev["beats"]) and bool(ev["beats"][-1]["choices"]))

    rows = []  # (어디:줄, 글) — plan.md 의 표시 줄 자리에 docs/story/1~7.md 를 차례로 끼움(11-29 학년별로 나눔)
    for i, raw in enumerate(PLAN.read_text(encoding="utf-8").splitlines(), 1):
        if raw.startswith("<!-- 학년별 대본"):
            for f in sorted((PLAN.parent / "story").glob("*.md"), key=lambda x: int(x.stem)):
                rows += [(f"story/{f.name}:{j}", r) for j, r in enumerate(f.read_text(encoding="utf-8").splitlines(), 1)]
        else:
            rows.append((f"plan.md:{i}", raw))
    for n, raw in rows:
        line = raw.strip()
        vm = VER.match(line)
        ver = "".join(sorted(set(vm[1]))) if vm else None
        if vm:
            assert not line[vm.end():].startswith(("- ", "@", "### ")), f"{n} 분량 표시는 글 줄 · 사건 머리에만(선택지 · 게임 줄엔 안 됨)"
            line = line[vm.end():]
        hm = re.match(r"^(#### \d-\d\d )\{([123]{1,3})\}\s*", line)  # 사건 머리: #### 2-31 {3} 제목
        if hm:
            ver = "".join(sorted(set(hm[2])))
            line = hm[1] + line[hm.end():]
        if line.startswith("## "):
            inside = line == "## 사건과 선택지"
            continue
        if not inside or not line or line.startswith(">"):
            continue
        if line.startswith("### "):
            chap = {"title": line[4:], "appear": {}, "drift": {}, "intro": [], "events": []}
            chapters.append(chap)
            ev = None
        elif chap is None:
            continue
        elif line.startswith("@학년끝 "):
            chap["drift"] = pairs(line[5:], n)
        elif line.startswith("@등장 "):
            assert not chap["events"], f"{n} @등장은 학년 머리에만"
            chap["appear"] = pairs(line[4:], n)
        elif line.startswith("#### "):
            m = re.match(r"#### (\d-\d\d) (.+)", line)
            assert m, f"{n} 사건 머리 형식: {line}"
            title = m[2].lstrip("🐍🦁🌹✦ ")
            need, jeal = NEED.search(title), JEAL.search(title)
            ev = {"id": m[1], "title": JEAL.sub("", NEED.sub("", title)), "need": int(need[1]) if need else None,
                  "jealous": jeal[1] if jeal else None, "beats": []}
            if ver:
                ev["v"] = ver
            chap["events"].append(ev)
        elif ev is None:
            chap["intro"].append(speech({"t": line, **({"v": ver} if ver else {})}, n))
        elif line.startswith("@게임 "):
            duel = re.match(r"결투:([^:]+):([1-4]) (.+)$", line[4:])  # 상대 이름에 띄어쓰기가 있을 수 있음
            if duel:
                opening()["game"] = {"kind": "결투", "prompt": duel[3], "foe": duel[1], "lvl": int(duel[2])}
                continue
            kind, _, prompt = line[4:].partition(" ")
            assert kind in GAMES and kind != "결투", f"{n} 모르는 미니게임(결투는 결투:상대:난이도 설명) {kind}"
            opening()["game"] = {"kind": kind, "prompt": prompt}
        elif line.startswith("- "):
            m = CHOICE.match(line)
            assert m, f"{n} 선택지 형식: {line}"
            body = m[3].replace("(원작)", "").strip()
            need = CNEED.match(body)
            body = CNEED.sub("", body)
            label, *result = re.split(r" → | — ", body, maxsplit=1)
            result = "".join(result).strip()
            assert not VER.match(result), f"{n} 고른 뒤 글의 첫 조각엔 분량 표시를 붙이지 않음"
            mood = {"☁": "sad", "♡": "flutter"}.get(result[:1])
            beat()["choices"].append({"label": label.strip(), "result": result[1:].strip() if mood else result,
                                      "mood": mood,
                                      "d": pairs(m[4], n), "star": bool(m[2]),
                                      "need": [need[1], int(need[2])] if need else None})
        elif GCOND.match(line):
            g = GCOND.match(line)
            opening()["text"].append(speech({"t": g[4], "g": [g[1], int(g[2]), g[3]], **({"v": ver} if ver else {})}, n))
        else:
            m = COND.match(line)
            if m and not m[4]:  # 조건만 있는 줄 = 장면 조건
                assert not ver, f"{n} 장면 조건 줄엔 분량 표시를 붙이지 않음"
                opening()["if"] = cond(m)
            else:
                item = {"t": m[4], "if": cond(m)} if m else {"t": line}
                opening()["text"].append(speech({**item, **({"v": ver} if ver else {})}, n))

    keys = {}
    for c in chapters:
        for e in c["events"]:
            assert len(e["beats"]) <= 5, f"{e['id']}: 장면이 5개를 넘음"
            assert not e["jealous"] or len(e["beats"]) == 1, f"{e['id']}: 질투 사건은 장면 하나만"
            for bi, b in enumerate(e["beats"]):
                keys[e["id"] + BEAT[bi]] = len(b["choices"])
                assert len(b["choices"]) <= 3, f"{e['id']}{BEAT[bi]}: 선택지가 3개를 넘음"
                if "game" in b:
                    assert len(b["choices"]) == 2, f"{e['id']}{BEAT[bi]}: 미니게임은 성공 · 실패 두 줄"
                if b["choices"]:
                    assert any(not c["need"] for c in b["choices"]), f"{e['id']}{BEAT[bi]}: 조건 없는 선택지가 하나는 있어야 함"
                # 사건을 통째로 짧은 판에서 뺄 때: 미니게임 · ★ 이 있으면 안 됨(다른 곳의 참조는 check_data.js 가 봄)
                assert not (e.get("v") and ("game" in b or any(c["star"] for c in b["choices"]))), f"{e['id']}: 분량 표시를 붙인 사건엔 미니게임 · ★ 이 없어야 함"
                # 선택 있는 사건은 하드엔 꼭 있고, 짧은 판에 있으면 긴 판에도 있어야 함({3} · {23} 만)
                assert not (e.get("v") and b["choices"] and e["v"] not in ("3", "23")), f"{e['id']}: 선택 있는 사건의 분량 표시는 {{3}} · {{23}} 만"
    live = set()
    for c in chapters:
        live |= set(c["appear"])
        for e in c["events"]:
            for bi, b in enumerate(e["beats"]):
                for ref in [b.get("if")] + [t.get("if") for t in b["text"]]:
                    if ref:
                        assert ref[0] in keys, f"{e['id']}: 없는 장면 {ref[0]}을 가리킴"
                        assert max(ref[1]) < keys[ref[0]], f"{e['id']}: {ref[0]}에 없는 선택지"
                for ch in b["choices"]:
                    early = set(ch["d"]) - live
                    assert not early, f"{e['id']}: 아직 안 나온 게이지 {early}"
    stars = [e["id"] for c in chapters for e in c["events"] for b in e["beats"] for ch in b["choices"] if ch["star"]]
    assert len(stars) == len(set(stars)), f"한 사건에 ★ 여럿: {stars}"
    return chapters


if __name__ == "__main__":
    ch = parse()
    OUT.write_text("// tools/build_story.py 가 만든 파일 — 고칠 땐 docs/plan.md 를 고칠 것\nconst STORY = "
                   + json.dumps(ch, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    ev = [e for c in ch for e in c["events"]]
    beats = [b for e in ev for b in e["beats"]]
    print(f"{OUT.name}: {len(ch)}장 · 사건 {len(ev)}개 · 장면 {len(beats)}개 · 미니게임 {sum('game' in b for b in beats)}개 · ★ "
          f"{sum(c['star'] for b in beats for c in b['choices'])}개")
