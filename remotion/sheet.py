# contact sheet: python3 sheet.py out.jpg cols f1 f2 ...  (reads out/f<frame>.jpg)
import sys
from PIL import Image, ImageDraw
out, cols, fs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
w, h = 270, 480
rows = (len(fs) + cols - 1) // cols
s = Image.new('RGB', (w * cols, h * rows), 'white')
for i, f in enumerate(fs):
    im = Image.open(f'out/f{f}.jpg').resize((w, h)); ImageDraw.Draw(im).text((6, 6), f, fill='red'); s.paste(im, ((i % cols) * w, (i // cols) * h))
s.save(out)
