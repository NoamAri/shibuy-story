"""python still.py OUT.png SEED "prompt" : one 9:16 still from the public Qwen-Image Space."""
import sys, shutil
from gradio_client import Client
c = Client("https://mcp-tools-qwen-image-fast.hf.space", verbose=False, download_files=sys.argv[1] + "_dl")
r = c.predict(prompt=sys.argv[3], seed=int(sys.argv[2]), randomize_seed=False, aspect_ratio="9:16", guidance_scale=1, num_inference_steps=8, api_name="/generate_image")
p = r[0]["path"] if isinstance(r[0], dict) else r[0]; shutil.copy(p, sys.argv[1]); print("ok", sys.argv[1], r[1])
