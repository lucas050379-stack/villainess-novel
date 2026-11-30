"""사건 덩어리 파일을 학년별 대본 docs/story/<학년>.md 에 끼워 넣는다.
python tools/splice.py 덩어리.md
- 같은 번호의 사건이 있으면 통째로 바꾸고, 없으면 바로 앞 줄 `@@앞 2-19` 가 가리키는 사건 앞에 넣는다.
- `@@학년 2` 다음 줄들은 그 학년 머리(@등장 아래, 첫 사건 위)에 둘 `@학년끝 …` 같은 줄.
"""
import re, sys
from pathlib import Path

STORY = Path(__file__).resolve().parent.parent / "docs" / "story"  # 1.md ~ 7.md


def span(t, eid):
    a = t.index(f"#### {eid} ")
    m = re.compile(r"\n(#### |### |## )").search(t, a + 5)
    return a, m.start() + 1


def main(src):
    text = Path(src).read_text(encoding="utf-8")
    m = re.search(r"#### (\d)-|@@학년 (\d)", text)
    PLAN = STORY / f"{m[1] or m[2]}.md"  # 덩어리 하나 = 한 학년
    t = PLAN.read_text(encoding="utf-8")
    before = None
    for part in re.split(r"\n(?=#### |@@)", "\n" + text):
        part = part.strip()
        if not part:
            continue
        if part.startswith("@@앞 "):
            before = part.split()[1]
            continue
        if part.startswith("@@학년 "):
            head, *body = part.split("\n")
            year = head.split()[1]
            a = t.index(f"### {year}학년")
            first = t.index("\n#### ", a) + 1
            existing = t[a:first]
            for line in body:
                key = line.split()[0]
                existing = "\n".join(l for l in existing.split("\n") if not l.startswith(key + " "))
                existing = existing.rstrip("\n") + "\n" + line + "\n\n"
            t = t[:a] + existing + t[first:]
            continue
        eid = re.match(r"#### (\d-\d\d) ", part)[1]
        body = part + "\n\n"
        if f"#### {eid} " in t:
            a, b = span(t, eid)
            t = t[:a] + body + t[b:]
        else:
            assert before, f"{eid}: 새 사건인데 @@앞 이 없음"
            a, _ = span(t, before)
            t = t[:a] + body + t[a:]
        before = None
    PLAN.write_text(t, encoding="utf-8")
    print("끼워 넣음:", src)


if __name__ == "__main__":
    main(sys.argv[1])
