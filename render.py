"""Render scenes to MP4 by drawing each frame in headless Chromium.
Env: TIMINGS (json), SCENES_JS, OUTDIR, CAPTIONS (json, Hebrew version), CHROME_PATH (optional),
     STAGE (WxH, default 1920x1080), END_HOLD (seconds added to the last scene, default 3)."""
import asyncio, json, sys, math, subprocess, os, time
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).parent.resolve()
FS = HERE / "node_modules" / "@fontsource"
TF = os.environ.get("TIMINGS", "timings_hila.json"); JS = os.environ.get("SCENES_JS", "scenes_he.js")
OUTD = os.environ.get("OUTDIR", "scenes_hila"); CAPF = os.environ.get("CAPTIONS", "captions_he.json")
css = [FS / p for p in ["newsreader/300.css", "newsreader/300-italic.css", "newsreader/400.css", "newsreader/400-italic.css",
                        "inter/400.css", "inter/500.css", "yuji-boku/400.css", "zen-kurenaido/400.css", "heebo/400.css", "heebo/500.css",
                        "frank-ruhl-libre/400.css", "frank-ruhl-libre/500.css", "noto-serif-jp/400.css"]]
css += [FS / p for p in ["cormorant-garamond/300.css", "cormorant-garamond/400.css", "cormorant-garamond/500.css", "cormorant-garamond/400-italic.css", "frank-ruhl-libre/300.css", "heebo/300.css"] if (FS / p).exists()]
SW, SH = (int(v) for v in os.environ.get("STAGE", "1920x1080").split("x"))
END_HOLD = float(os.environ.get("END_HOLD", "3.0"))
TIM = json.load(open(HERE / TF))
CAPS = json.load(open(HERE / CAPF)) if CAPF else {}
html = f"""<!DOCTYPE html><html><head><meta charset="utf-8">
{''.join(f'<link rel="stylesheet" href="{c.as_uri()}">' for c in css)}
<style>html,body{{margin:0;background:#F2EBDF;overflow:hidden}}#stage{{width:{SW}px;height:{SH}px;position:relative;overflow:hidden}}
svg{{position:absolute;left:0;top:0}}.grain{{position:absolute;inset:0;background:url({(HERE / 'grain.png').as_uri()});opacity:.55;pointer-events:none}}</style>
</head><body><div id="stage"><svg id="svg" viewBox="0 0 {SW} {SH}" width="{SW}" height="{SH}"></svg><div class="grain"></div></div>
<script>window.STAGE_W={SW};window.STAGE_H={SH};window.END_HOLD={END_HOLD};window.TIM={json.dumps(TIM)};window.CAPS={json.dumps(CAPS, ensure_ascii=False)};</script>
<script src="{(HERE / 'engine.js').as_uri()}"></script>{''.join(f'<script src="{(HERE / j).as_uri()}"></script>' for j in JS.split(','))}
<script>init();</script></body></html>"""
IDX = HERE / "index_render.html"
IDX.write_text(html, encoding="utf-8")
ORDER = list(TIM.keys())
FPS = 30
VF = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS)]


async def setup(p):
    kw = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    b = await p.chromium.launch(**kw)
    pg = await b.new_page(viewport={"width": SW, "height": SH})
    msgs = []
    pg.on("pageerror", lambda e: msgs.append("ERR " + str(e)))
    await pg.goto(IDX.as_uri())
    for n in ORDER:
        for f in (0.1, .3, .5, .7, .9):
            await pg.evaluate(f"renderFrame('{n}', {TIM[n]['duration'] * f})")
    await pg.evaluate("document.fonts.ready.then(()=>true)")
    await pg.wait_for_timeout(1500)
    return b, pg, msgs


async def stills(specs):
    (HERE / "stills").mkdir(exist_ok=True)
    async with async_playwright() as p:
        b, pg, msgs = await setup(p)
        for name, t in specs:
            await pg.evaluate(f"renderFrame('{name}', {t})")
            await pg.screenshot(path=str(HERE / f"stills/{name}_{t:05.1f}.jpg"), type="jpeg", quality=85)
        print("\n".join(msgs[:20])); await b.close()


async def render(names):
    (HERE / OUTD).mkdir(exist_ok=True)
    async with async_playwright() as p:
        b, pg, msgs = await setup(p)
        for name in names:
            dur = TIM[name]["duration"] + (END_HOLD if name == ORDER[-1] else 0)
            n = math.ceil(dur * FPS)
            tmp = HERE / OUTD / f"{name}.tmp.mp4"
            proc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-"] + VF + [str(tmp)], stdin=subprocess.PIPE)
            t0 = time.time()
            for i in range(n):
                await pg.evaluate(f"renderFrame('{name}', {i / FPS})")
                proc.stdin.write(await pg.screenshot(type="jpeg", quality=92))
            proc.stdin.close()
            if proc.wait() == 0:
                os.replace(tmp, HERE / OUTD / f"{name}.mp4")
            print(f"{name}: {n} frames in {time.time() - t0:.0f}s", flush=True)
        if msgs: print("\n".join(msgs[:20]))
        await b.close()

if __name__ == "__main__":
    if sys.argv[1] == "stills":
        asyncio.run(stills([(a.split(":")[0], float(a.split(":")[1])) for a in sys.argv[2:]]))
    else:
        asyncio.run(render(sys.argv[2:] or ORDER))
