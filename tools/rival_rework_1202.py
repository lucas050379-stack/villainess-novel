"""12-02 사용자: 라이벌(헤르미온느 · 지니 · 초)이 학년 끝에 저절로 오르는 건 싫다 · 라이벌 엔딩이 해리 호감과 묶인 것도 이상하다.
→ 라이벌 수치는 선택으로만 움직임. 엔딩은 '라이벌이 해리 호감보다 높고 55 이상'(game.js · balance.py ending).
  1) 학년 끝(@학년끝)의 라이벌 상승을 뺌
  2) 처음 값은 낮게(사용자: 지니 65 는 너무 높음): 헤르미온느 20 · 지니 20 · 초 25
  3) 원래 있던 라이벌 수치: 오르는 쪽은 크게(헤르미온느 2.5 · 지니 7 · 초 8 배), 내리는 쪽은 작게(1.5 · 2 · 2 배) — 선택이 쌓일수록 자라게
  4) 라이벌이 나오는데 수치가 없던 장면에 붙임: 드라코니아가 차가우면 라이벌 = -호감 × (2 · 3.5 · 4), 다정하면 -호감 × 1
모의: 섞인 플레이어 라이벌 엔딩 각 3%, 그 라이벌 쪽으로 밀면 81~95%. 한 번만 돌릴 것(바꾸기 전 대본에).
그 뒤 사용자: 말포이가 안 볼 때 해리도 뭔가 하니 학년 끝에 조금씩 → @학년끝 헤르미온느 +1.5 · 지니 +3 · 초 +4 (대본에 직접).
  python tools/rival_rework_1202.py
"""
import re, shutil
from pathlib import Path
from rescale_heart_1202 import num

TAIL = re.compile(r"( — )(의심 [+-]?\d+(?: · \S+ [+-]?\d+(?:\.\d)?)*)$")  # 12-02 호감 · 라이벌은 소수 한 자리

STORY = Path(__file__).resolve().parent.parent / "docs" / "story"
MUL = {"헤르미온느": (2.5, 1.5), "지니": (7, 2), "초": (8, 2)}  # (오를 때, 내릴 때)
ADD = {"헤르미온느": (["3-08", "3-13", "4-01", "5-24", "6-06", "7-04"], 2), "지니": (["2-04", "4-00"], 3.5), "초": (["4-13", "5-15"], 4)}  # 차가울 때 비율(다정하면 1)
START = {2: ("@등장 지니 30", "@등장 지니 20"), 4: ("@등장 초 44", "@등장 초 25")}  # 헤르미온느는 20 그대로


def tail(m, ev):
    parts = [p.rsplit(" ", 1) for p in m[2].split(" · ")]
    d = {k: float(v) for k, v in parts}
    out = [f"{k} {num(float(v) * MUL[k][0 if float(v) > 0 else 1])}" if k in MUL else f"{k} {v}" for k, v in parts]
    for r, (evs, a) in ADD.items():
        if ev in evs and r not in d and d.get("호감"):
            v = num(-d["호감"] * (a if d["호감"] < 0 else 1))
            if v != "0":
                out.append(f"{r} {v}")
    return m[1] + " · ".join(out)


if __name__ == "__main__":
    out, n = {}, 0
    for y in range(1, 8):
        p = STORY / f"{y}.md"
        lines = p.read_text(encoding="utf-8").split("\n")
        ev = None
        for i, l in enumerate(lines):
            h = re.match(r"#### (\d-\d\d)", l)
            if h:
                ev = h[1]
            if l.startswith("@학년끝 "):
                lines[i] = " · ".join(x for x in l.split(" · ") if not re.match(r"^(@학년끝 )?(헤르미온느|지니|초) ", x))
            elif y in START and l == START[y][0]:
                lines[i] = START[y][1]
            else:
                m = TAIL.search(l)
                if m and l.startswith("- "):
                    lines[i] = l[:m.start()] + tail(m, ev)
            n += lines[i] != l
        out[p] = "\n".join(lines)
    starts = sum(START[y][1] in out[STORY / f"{y}.md"].split("\n") for y in START)
    assert starts == 2, f"처음 값 줄을 못 찾음({starts}/2) — 이미 돌렸거나 대본이 바뀜"
    for p, s in out.items():
        t = p.with_suffix(".md.tmp")
        t.write_text(s, encoding="utf-8", newline="")
        shutil.move(t, p)
    print("바꾼 줄", n)
