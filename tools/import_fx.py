"""결투 이펙트 시트를 몬스터 오픈월드(같은 사용자 게임)에서 가져와 art/fx/*.webp 로.
C:/dev/_tools/sprite-gen/.venv/Scripts/python.exe tools/import_fx.py
시트는 가로 8칸(빔 = 512x128 칸, 나머지 = 128x128 칸). 색은 게임에서 CSS filter 로 바꿈(minigames.js duel).
"""
from pathlib import Path
from PIL import Image

SRC = Path(r"C:\dev\monster-openworld\art\fx")
DST = Path(__file__).resolve().parent.parent / "art" / "fx"
NAMES = ["beam_hyper", "beam_psy", "shield", "burst", "explosion", "ring", "hit_star", "hit_dark", "charge_hyper"]

if __name__ == "__main__":
    DST.mkdir(parents=True, exist_ok=True)
    for n in NAMES:
        im = Image.open(SRC / f"{n}.png").convert("RGBA")
        assert im.size[0] == im.size[1] * 8 or im.size[0] == im.size[1] * 32, (n, im.size)  # 8칸 시트인지
        im.save(DST / f"{n}.webp", quality=90, method=5)
        print(n, im.size)
    __import__("make_files").main()   # 전부 받아 두기 목록(files.json)도 새로
