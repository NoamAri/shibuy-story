"""Finish the split-screen motion test: join halves, eyelids, sound. lids.py FRAMES_DIR N OUT.mp4"""
import sys, os, subprocess, wave
import numpy as np
from PIL import Image
D, N, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; FPS = 24; W, H = 1080, 1920; hw = W // 2
def ss(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
T = N / FPS; SHUT = T - .55                      # both worlds close their eyes at the same moment
def openL(t): return min(1 - .55 * ss(1.0, 1.35, t) * (1 - ss(1.5, 1.95, t)) - .30 * ss(2.2, 2.9, t), 1 - ss(SHUT - .30, SHUT, t))
def openR(t): return 1 - ss(SHUT - .30, SHUT, t)
yy, xx = np.mgrid[0:H, 0:hw]; cx = (xx - hw / 2) / (hw / 2)
def lid(img, o):
    if o >= .999: return img
    mid = H * .56; top = mid - (mid + 330) * o + 150 * cx ** 2 * o; bot = mid + (H - mid + 330) * o - 110 * cx ** 2 * o; s = 26 + 60 * o
    return img * (1 / (1 + np.exp(-(yy - top) / s * 2.2)) * 1 / (1 + np.exp((yy - bot) / s * 2.2)))[..., None] * (ss(0, .06, o))
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "15", "-pix_fmt", "yuv420p", OUT + ".v.mp4"], stdin=subprocess.PIPE)
for f in range(N):
    t = f / FPS; h = []
    for s, op in (("L", openL), ("R", openR)):
        a = np.asarray(Image.open(f"{D}/{s}{min(f, 95):04d}.png").convert("RGB").resize((hw, H), Image.LANCZOS), np.float32); h.append(lid(a, float(op(t))))
    fr = np.concatenate(h, 1); g = float(1 - ss(SHUT - .05, SHUT + .2, t)); fr[:, hw - 3:hw + 3] = fr[:, hw - 3:hw + 3] * (1 - g) + np.array([241, 238, 231]) * g
    ff.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait()
# sound: left ear is the quiet bedroom, right ear the gargle; both stop together
SR = 48000; n = int(T * SR); t = np.arange(n) / SR; r = np.random.default_rng(4)
def lp(x, fc): X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (q / fc) ** 4), len(x))
def bp(x, a, b): return lp(x, b) - lp(x, a)
wind = bp(r.normal(size=n), 120, 420); wind /= abs(wind).max(); thud = np.sin(2 * np.pi * (52 * t + 38 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t * 9); rus = bp(r.normal(size=n), 900, 4200); rus = rus / abs(rus).max() * np.exp(-t * 6)
gar = np.zeros(n); s = .55
while s < SHUT - .25:
    f0, d = r.uniform(230, 760), r.uniform(.03, .075); i = int(s * SR); m = int(d * 4 * SR); m = min(m, n - i); u = np.arange(m) / SR
    gar[i:i + m] += r.uniform(.35, 1) * np.sin(2 * np.pi * (f0 * u + f0 * 2.6 * u * u)) * np.exp(-u / d) * np.minimum(1, u * 400); s += r.exponential(.021)
throat = lp(np.sign(np.sin(2 * np.pi * 27 * t + 1.5 * np.sin(2 * np.pi * 3.1 * t))) * r.normal(size=n), 520); throat /= abs(throat).max(); env = ss(.5, .9, t) * (1 - ss(SHUT - .30, SHUT - .12, t)); gar = gar / abs(gar).max() * env + .30 * throat * env
def bell(at, f): u = np.clip(t - at, 0, None); return (np.sin(2 * np.pi * f * u) + .3 * np.sin(2 * np.pi * f * 2.76 * u) * np.exp(-u * 9)) * np.exp(-u * 3.2) * (t > at) * np.minimum(1, u * 300)
shut = bell(SHUT, 220) * .5 + bell(SHUT, 329.6) * .32; L = .10 * wind * (1 - ss(SHUT, T, t)) + .9 * thud + .28 * rus; R = .62 * gar
st = np.stack([L * .85 + R * .30 + shut * .5, L * .35 + R * .85 + shut * .5], 1); st *= .7 / abs(st).max(); st *= (1 - ss(T - .06, T, t))[:, None]
with wave.open(OUT + ".wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", OUT + ".v.mp4", "-i", OUT + ".wav", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT], check=True)
os.remove(OUT + ".v.mp4"); os.remove(OUT + ".wav")
