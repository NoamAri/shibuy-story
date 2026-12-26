"""Make the bottle label texture (ensō mark + wordmark on transparent) with Chromium. Usage: python label.py out.png"""
import sys, base64, pathlib, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
font = base64.b64encode((root / "remotion/public/fonts/cormorant-garamond-latin-300-normal.woff2").read_bytes()).decode()
html = f"""<html><head><style>@font-face{{font-family:C;src:url(data:font/woff2;base64,{font})}}body{{margin:0;background:transparent}}
.c{{width:4096px;height:2048px;display:flex;flex-direction:column;align-items:center;justify-content:center}}
.w{{font-family:C;font-weight:300;font-size:150px;letter-spacing:44px;padding-left:44px;color:#262322;margin-top:40px;line-height:1}}
.s{{font-family:C;font-weight:300;font-size:56px;letter-spacing:20px;color:#262322;margin-top:34px;opacity:.8}}</style></head><body><div class="c">
<svg viewBox="-300 -300 600 600" width="420" height="420"><path d="M129.3 -246.1 A278 278 0 1 1 -24.2 -276.9" fill="none" stroke="#262322" stroke-width="23" stroke-linecap="round"/>
<path d="M-247 15 C -170 5 -110 25 -40 58 C 20 85 110 88 243 38 A246 246 0 0 1 -247 15 Z" fill="#34495A"/></svg>
<div class="w">shibui</div><div class="s">DAILY THROAT RINSE</div></div></body></html>"""
js = """const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:4096,height:2048}});
await p.setContent(process.argv[1]);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:process.argv[2],omitBackground:true});await b.close();})();"""
subprocess.run(["node", "-e", js, html, sys.argv[1]], check=True)
