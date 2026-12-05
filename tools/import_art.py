"""C:/dev/_source/villainess-malfoy/art 의 생성 원본 → 게임 art/ (webp, 배경색 번짐 정리).
C:/dev/_tools/sprite-gen/.venv/Scripts/python.exe tools/import_art.py
원본은 건드리지 않음. 결과 목록은 art/manifest.js(stage.js 가 읽음).
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

SRC = Path(r"C:\dev\_source\villainess-malfoy\art")
DST = Path(__file__).resolve().parent.parent / "art"
GREEN_KEY = {"umbridge", "lockhart", "fudge"}  # cast_gen.py 와 같게: 분홍 옷은 초록 키로 뽑았음


def clean_sprite(src, key):
    """가장자리(반투명) 픽셀에 남은 키 색만 지움 — 안쪽(불투명)은 보라 · 분홍 옷이라 건드리지 않음."""
    a = np.array(Image.open(src).convert("RGBA")).astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    edge = (al > 0) & (al < 250)
    if key == "magenta":
        m = edge & (r - g > 20) & (b - g > 20)
        a[..., 2] = np.where(m, np.minimum(b, g), b)
        a[..., 0] = np.where(m, np.minimum(r, g + 40), r)
    else:
        m = edge & (g - r > 40) & (g - b > 40)
        a[..., 1] = np.where(m, np.maximum(r, b), g)
    a[..., 3] = np.where(al >= 248, 255, al)  # 몸이 250~253 으로 살짝 비치던 것 막음
    im = Image.fromarray(a.astype("uint8"), "RGBA")
    return im


def save_sprite(src, name, key="magenta"):
    out = DST / "char" / f"{name}.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    clean_sprite(src, key).save(out, quality=88, method=5)
    return name


def save_wide(src, folder, name):
    out = DST / folder / f"{name}.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    Image.open(src).convert("RGB").save(out, quality=84, method=5)
    return name


def pngs(d):
    return sorted(p for p in (SRC / d).glob("*.png")
                  if not p.name.endswith(".raw.png") and not p.name.startswith("_") and "_v1" not in p.name)



def nameplate_houses():
    """12-01 이름표 기숙사 색: 리본(초록 칸)만 색조를 바꿔 따로 저장 — CSS 필터로는 밀랍 도장 · 금테까지 물들었음."""
    f = DST / "ui" / "nameplate.webp"
    if not f.exists():
        return
    base = Image.open(f).convert("RGBA")
    hsv = np.array(base.convert("RGB").convert("HSV")).astype(float)
    green = (hsv[..., 0] > 60) & (hsv[..., 0] < 130) & (hsv[..., 1] > 60)  # PIL 색조 0~255, 초록 ≈ 85
    for k, (h, sat, val) in {"gry": (0, 1.1, 1.0), "rav": (158, 1.0, 1.05), "huf": (28, 1.2, 1.35), "dark": (None, 0.0, 0.6)}.items():
        o = hsv.copy()
        if h is not None:
            o[..., 0][green] = h
        o[..., 1][green] = np.clip(o[..., 1][green] * sat, 0, 255)
        o[..., 2][green] = np.clip(o[..., 2][green] * val, 0, 255)
        out = Image.fromarray(o.astype("uint8"), "HSV").convert("RGB").convert("RGBA")
        out.putalpha(base.getchannel("A"))
        out.save(DST / "ui" / f"nameplate_{k}.webp", lossless=True)

if __name__ == "__main__":
    man = {"char": [], "bg": [], "cg": [], "ending": []}
    # 인물: 기본 판 · 표정 · 어린 판(young_) · 옷(outfit_)
    man["char"].append(save_sprite(SRC / "draconia_robe.png", "draconia"))
    man["char"].append(save_sprite(SRC / "harry_front.png", "harry"))
    for p in pngs("cast"):
        man["char"].append(save_sprite(p, p.stem, "green" if p.stem in GREEN_KEY else "magenta"))
    for p in pngs("expr"):
        who = p.stem.split("_")[0]
        man["char"].append(save_sprite(p, p.stem, "green" if who in GREEN_KEY else "magenta"))
    for p in pngs("young"):
        man["char"].append(save_sprite(p, "young_" + p.stem))
    for p in pngs("mid"):  # 11-30 3~4학년 중간 판
        man["char"].append(save_sprite(p, "mid_" + p.stem))
    for p in pngs("y7"):  # 12-01 7학년(17살) 판
        man["char"].append(save_sprite(p, "y7_" + p.stem))
    for p in pngs("outfit"):
        man["char"].append(save_sprite(p, "outfit_" + p.stem))
    for n in ("harry_ball", "harry_quidditch"):  # 망토 없는 판은 생성 실패 — 망토 걸친 첫 판을 씀
        if not (SRC / "outfit" / f"{n}.png").exists() and (SRC / "outfit" / "_v1" / f"{n}.png").exists():
            man["char"].append(save_sprite(SRC / "outfit" / "_v1" / f"{n}.png", "outfit_" + n))
    for d in ("bg", "cg", "ending"):
        for p in pngs(d):
            man[d].append(save_wide(p, d, p.stem))
    # 움직이는 CG(11-29): 시작 장면 <CG>_start → 잠깐 보였다가 CG 로 스르륵(고개 · 팔만 움직이는 정도)
    man["cgmove"] = [save_wide(p, "cgmove", p.stem) for p in sorted((SRC / "cg" / "_vid").glob("*_start.png"))]
    # 깜빡임: 눈 감은 판에서 '기본 판과 달라진 얼굴 부분'만 남긴 겹침 그림(stage.js 가 잠깐씩 얹음)
    from PIL import ImageFilter
    def char_src(n):  # 인물 그림 이름 → 생성 원본(해리는 흉터 지운 참조가 있으면 그것과 비교 — 깜빡임 판이 그걸로 뽑혔음)
        p = {"draconia": SRC / "draconia_robe.png", "harry": SRC / "harry_front.png"}.get(n)
        if not p:
            for pre, d in (("young_", "young"), ("mid_", "mid"), ("y7_", "y7"), ("outfit_", "outfit")):
                if n.startswith(pre):
                    p = SRC / d / f"{n[len(pre):]}.png"; break
            else:
                p = SRC / "expr" / f"{n}.png" if (SRC / "expr" / f"{n}.png").exists() else SRC / "cast" / f"{n}.png"
        ns = p.with_name(f"_{p.stem}_noscar.png")
        return ns if ns.exists() else p
    for blink_src in sorted((SRC / "blink").glob("*.png")):
        if blink_src.name.endswith(".raw.png") or blink_src.stem.startswith("_"):
            continue
        base_src, name = char_src(blink_src.stem), "blink_" + blink_src.stem
        if not base_src.exists() or blink_src.stem not in man["char"]:
            continue
        b, k = clean_sprite(base_src, "magenta"), clean_sprite(blink_src, "magenta")
        A, K = np.array(b).astype(int), np.array(k).astype(int)
        h, w = A.shape[:2]
        diff = np.abs(A[..., :3] - K[..., :3]).sum(-1) > 45
        face = np.zeros_like(diff)
        face[int(h * .04):int(h * .32), int(w * .25):int(w * .75)] = True
        # 11-29 사용자: 눈 감을 때 위쪽에 잔상 — 눈 감은 판은 머리카락 결까지 조금씩 달라 그 선들이 겹쳐 보였음.
        # 눈 높이의 좁은 띠만 남기고(달라진 픽셀이 가장 몰린 줄 ± 2.5%), 가는 선(머리카락)은 깎아 내 덩어리(눈꺼풀)만 겹침
        rows = (diff & face).sum(1); ey = int(np.argmax(np.convolve(rows, np.ones(15), "same")))
        face[:max(0, ey - int(h * .028))] = False; face[ey + int(h * .025):] = False
        solid = Image.fromarray(((diff & face) * 255).astype("uint8")).filter(ImageFilter.MinFilter(5))
        m = solid.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(3))
        m = Image.fromarray(np.minimum(np.array(m), face * 255).astype("uint8"))
        over = k.copy()
        over.putalpha(Image.fromarray(np.minimum(np.array(m), K[..., 3]).astype("uint8")))
        over.save(DST / "char" / f"{name}.webp", quality=90, method=5)
        man["char"].append(name)
        print(name, "눈 줄", ey, "겹치는 픽셀", int((np.array(m) > 20).sum()))
    # 미니게임 소품: 둘레를 잘라 256px 안으로(art/props)
    (DST / "props").mkdir(parents=True, exist_ok=True)
    man["props"] = []
    for p in pngs("props"):
        key = "green" if p.stem in ("stun_spell", "potion_purple", "potion_red", "disarm_spell") else "magenta"  # gen_props.py 와 같게
        im = clean_sprite(p, key)
        im = im.crop(im.getbbox())
        im.thumbnail((256, 256))
        im.save(DST / "props" / f"{p.stem}.webp", quality=90, method=5)
        man["props"].append(p.stem)
    # 결투 동작 그림(gen_duel.py, 대기 · 공격 · 피격): 캔버스 그대로 둠(동작을 바꿔도 크기 · 발 자리가 같게).
    # 지팡이 끝 = 머리~허리 높이에서 상대 쪽으로 가장 멀리 나온 점(드라코니아는 왼쪽, 상대는 오른쪽) → ART.wand[이름] = [x, y] 비율
    (DST / "duel").mkdir(parents=True, exist_ok=True)
    man["duel"], man["wand"], man["body"] = [], {}, {}
    for p in pngs("duel"):
        im = clean_sprite(p, "magenta")
        a = np.array(im)[..., 3] > 128
        h, w = a.shape
        top, bot = int(h * .12), int(h * .62)
        band = a[top:bot]
        cols = np.where(band.any(0))[0]
        x = int(cols.min() if "draconia" in p.stem else cols.max())
        y = top + int(np.where(band[:, x])[0].mean())
        im.save(DST / "duel" / f"{p.stem}.webp", quality=88, method=5)
        man["duel"].append(p.stem)
        man["wand"][p.stem] = [round(x / w, 3), round(y / h, 3)]
        # 타격점 = 가슴: 머리(맨 위 6% 띠의 가운데) 바로 아래, 키의 27% 높이. 대기 · 공격 자세에서만 씀
        rows = np.where(a.any(1))[0]
        t, bh = int(rows.min()), int(rows.max() - rows.min())
        hx = float(np.median(np.where(a[t:t + int(bh * .06)].any(0))[0]))
        man["body"][p.stem] = [round(hx / w, 3), round((t + bh * .27) / h, 3)]
    # 메뉴 창 그림(11-29): 테두리는 가운데 장식을 지워 9칸으로 늘려 쓰게, 장식선 · 버튼은 둘레를 잘라서
    (DST / "ui").mkdir(parents=True, exist_ok=True)
    # 12-01: 양피지 대사창 · 이름표 · 아이콘 6 · 계절 4 도 둘레만 잘라서
    for n in ("frame", "divider", "button", "textbox", "nameplate", *[f"icon_{k}" for k in ("auto", "hide", "log", "skip", "set", "menu")],
              *[f"season_{k}" for k in ("spring", "summer", "autumn", "winter")]):
        if not (SRC / "ui" / f"{n}.png").exists():
            continue
        im = Image.open(SRC / "ui" / f"{n}.png").convert("RGBA")
        if n == "frame":  # 네 변 가운데 장식 → 그 변의 장식 없는 토막으로 덮음
            w, h = im.size; a = np.array(im)
            a[:, int(w * .38):int(w * .62)] = a[:, int(w * .2):int(w * .2) + int(w * .62) - int(w * .38)]
            a[int(h * .36):int(h * .64)] = a[int(h * .2):int(h * .2) + int(h * .64) - int(h * .36)]
            im = Image.fromarray(a)
        else:
            im = im.crop(im.getbbox())
        im.save(DST / "ui" / f"{n}.webp", lossless=True)
    nameplate_houses()
    save_wide(SRC / "title" / "title_bg.png", "title", "title_bg")
    Image.open(SRC / "title" / "logo.png").convert("RGBA").save(DST / "title" / "logo.webp", quality=90, method=5)
    # file:// 에서도 읽히게 JSON 대신 스크립트로(stage.js 가 CHARS 로 표정 · 어린 판이 있는지 봄)
    (DST / "manifest.js").write_text("// tools/import_art.py 가 만든 파일\nconst ART = " + json.dumps(man, ensure_ascii=False)
                                     + ";\nconst CHARS = new Set(ART.char);\n", encoding="utf-8")
    (DST / "manifest.json").unlink(missing_ok=True)
    print({k: len(v) for k, v in man.items()})
    __import__("make_files").main()   # 전부 받아 두기 목록(files.json)도 새로
