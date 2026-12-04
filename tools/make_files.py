"""files.json — '전부 받아 두기'(offline.js)가 받을 그림 · 소리 목록 [[경로, 바이트], ...].
그림 · 소리를 넣거나 바꾼 뒤 한 번: python tools/make_files.py (import_art.py · import_fx.py 끝에서도 부름).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIRS = ["art", "sound"]
EXT = {".webp", ".png", ".jpg", ".mp3", ".ogg", ".m4a"}


def main():
    out = sorted([p.relative_to(ROOT).as_posix(), p.stat().st_size]
                 for d in DIRS for p in (ROOT / d).rglob("*") if p.is_file() and p.suffix.lower() in EXT)
    (ROOT / "files.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"files.json: {len(out)}개 · {sum(b for _, b in out) / 1048576:.0f}MB")


if __name__ == "__main__":
    main()
