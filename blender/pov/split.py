"""Join the two worlds: split.py LEFT RIGHT OUT"""
import sys
from PIL import Image
a, b = (Image.open(p).convert("RGB") for p in sys.argv[1:3]); w, h = a.size; g = max(2, round(w * .011)); s = Image.new("RGB", (2 * w, h), "#F1EEE7"); s.paste(a.crop((0, 0, w - g // 2, h)), (0, 0)); s.paste(b.crop((g - g // 2, 0, w, h)), (w + g - g // 2, 0)); s.save(sys.argv[3])
