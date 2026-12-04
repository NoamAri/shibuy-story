"""Prepare product photos for the brand film.
- Replaces the old "CleanLife" label text on the bottle photos with the shibui logo.
- Crops the five ingredient circles from the formulations infographic.
Inputs: brand/src/*.jpg   Outputs: brand/img/*
Run: python brand/prep_assets.py   (needs opencv-python-headless, pillow, playwright)
"""
import asyncio, pathlib
import cv2, numpy as np
from PIL import Image

HERE = pathlib.Path(__file__).parent.resolve()
SRC, OUT = HERE / "src", HERE / "img"
OUT.mkdir(exist_ok=True)
FS = HERE.parent / "node_modules" / "@fontsource"

# label boxes (x0, y0, x1, y1) around the old text, and where the new mark goes
LABELS = {
    "01_hero_bottle_stone_countertop": dict(box=(622, 440, 756, 500), cx=689, top=432, w=104),
    "08_botanical_ingredients_flatlay": dict(box=(630, 425, 748, 478), cx=689, top=415, w=92),
}


def erase_text(img, box):
    x0, y0, x1, y1 = box
    roi = img[y0:y1, x0:x1]
    gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY).astype(np.float32)
    bg = cv2.medianBlur(gray.astype(np.uint8), 21).astype(np.float32)
    m = ((bg - gray) > 10).astype(np.uint8) * 255          # pixels darker than the label = ink
    m = cv2.dilate(m, np.ones((5, 5), np.uint8), iterations=2)
    mask = np.zeros(img.shape[:2], np.uint8); mask[y0:y1, x0:x1] = m
    out = cv2.inpaint(img, mask, 7, cv2.INPAINT_TELEA)
    # smooth the patch a little so it matches the frosted label
    blur = cv2.GaussianBlur(out, (0, 0), 2.2)
    soft = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 3)[..., None]
    return (out * (1 - soft) + blur * soft).astype(np.uint8)


MARK_HTML = """<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="{css}"><style>html,body{{margin:0;background:transparent}}
.w{{width:{W}px;display:flex;flex-direction:column;align-items:center;gap:{gap}px;padding-top:2px}}
.t{{font-family:'Cormorant Garamond';font-weight:500;font-size:{fs}px;letter-spacing:{ls}em;color:#2B2926;margin-right:-{ls}em}}
.s{{font-family:'Cormorant Garamond';font-weight:500;font-size:{fs2}px;letter-spacing:.22em;color:#4c5a50;margin-right:-.22em}}</style></head>
<body><div class="w" id="m"><img src="{logo}" width="{lw}" height="{lw}"><div class="t">shibui</div><div class="s">DAILY THROAT RINSE</div></div></body></html>"""


async def render_marks():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        import os
        kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
        b = await p.chromium.launch(**kw)
        pg = await b.new_page(device_scale_factor=4)
        for name, L in LABELS.items():
            W = L["w"]
            html = MARK_HTML.format(css=(FS / "cormorant-garamond/500.css").as_uri(), logo=(HERE / "logo.svg").as_uri(),
                                    W=W, lw=int(W * .26), fs=W * .2, fs2=W * .062, ls=.18, gap=int(W * .03))
            f = OUT / f"_mark_{name}.html"; f.write_text(html, encoding="utf-8")
            await pg.goto(f.as_uri()); await pg.evaluate("document.fonts.ready")
            await pg.locator("#m").screenshot(path=str(OUT / f"_mark_{name}.png"), omit_background=True)
            f.unlink()
        await b.close()


def place_mark(img, name, L):
    mk = Image.open(OUT / f"_mark_{name}.png").convert("RGBA")
    w = L["w"]; h = int(mk.height * w / mk.width)
    mk = mk.resize((w, h), Image.LANCZOS)
    a = np.asarray(mk).astype(np.float32) / 255
    x0, y0 = L["cx"] - w // 2, L["top"]
    reg = img[y0:y0 + h, x0:x0 + w].astype(np.float32) / 255
    ink = a[..., [2, 1, 0]]; al = a[..., 3:4] * .93
    # multiply blend: printed ink takes on the light and texture of the label
    mult = reg * ink
    img[y0:y0 + h, x0:x0 + w] = np.clip((reg * (1 - al) + mult * al) * 255, 0, 255).astype(np.uint8)
    (OUT / f"_mark_{name}.png").unlink()
    return img


def crop_circles():
    im = Image.open(SRC / "07_five_clean_formulations_infographic.jpg").convert("RGB")
    names = ["salt", "tea", "mint", "ectoin", "citrus"]
    for i, n in enumerate(names):
        cx, cy, r = 155 + i * 266.8, 385, 104
        im.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r))).resize((520, 520), Image.LANCZOS).save(OUT / f"ing_{n}.jpg", quality=92)


def main():
    asyncio.run(render_marks())
    for name, L in LABELS.items():
        img = cv2.imread(str(SRC / f"{name}.jpg"))
        img = erase_text(img, L["box"])
        img = place_mark(img, name, L)
        cv2.imwrite(str(OUT / f"{name}.jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 95])
    crop_circles()
    print("ok", sorted(p.name for p in OUT.iterdir()))


if __name__ == "__main__":
    main()
