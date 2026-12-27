"""python move.py IN.png OUT.mp4 SECONDS SEED STEPS "prompt" : animate a still with the public Wan 2.2 Space."""
import sys, shutil, time
from gradio_client import Client, handle_file
i, o, d, s, st, p = sys.argv[1:7]; t = time.time()
c = Client("https://zerogpu-aoti-wan2-2-fp8da-aoti-faster.hf.space", token="proxy-injected", verbose=False)   # placeholder: the proxy puts the real key in
r = c.predict(input_image=handle_file(i), prompt=p, steps=int(st), duration_seconds=float(d), seed=int(s), randomize_seed=False, api_name="/generate_video")
v = r[0]; v = v.get("video", v.get("path")) if isinstance(v, dict) else v; shutil.copy(v["path"] if isinstance(v, dict) else v, o); print("ok", o, round(time.time() - t), "s")
