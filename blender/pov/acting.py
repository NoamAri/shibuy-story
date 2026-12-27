"""Finish the puppet split-screen: join halves (shot on twos, 12 poses a second), add sound. acting.py FRAMES_DIR N OUT.mp4"""
import sys, os, subprocess, wave
import numpy as np
from PIL import Image
D, N, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; FPS = 24; W, H = 1080, 1920; hw = W // 2
def ss(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
T = N / FPS; SHUT = 3.15                         # the gargle ends, she comes back up smiling
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "15", "-pix_fmt", "yuv420p", OUT + ".v.mp4"], stdin=subprocess.PIPE)
for f in range(N):
    t = f / FPS; h = []
    for s in "LR":
        a = np.asarray(Image.open(f"{D}/{s}{f // 2 * 2:04d}.png").convert("RGB").resize((hw, H), Image.LANCZOS), np.float32); h.append(a)
    fr = np.concatenate(h, 1); g = 1.; fr[:, hw - 3:hw + 3] = fr[:, hw - 3:hw + 3] * (1 - g) + np.array([241, 238, 231]) * g
    ff.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait()
# sound: left ear is the quiet bedroom, right ear the gargle; both stop together
SR = 48000; n = int(T * SR); t = np.arange(n) / SR; r = np.random.default_rng(4)
def lp(x, fc): X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (q / fc) ** 4), len(x))
def bp(x, a, b): return lp(x, b) - lp(x, a)
wind = bp(r.normal(size=n), 120, 420); wind /= abs(wind).max(); u_ = np.clip(t - 2.3, 0, None); thud = .35 * np.sin(2 * np.pi * 70 * u_) * np.exp(-u_ * 14) * (t > 2.3); rus = bp(r.normal(size=n), 900, 4200); rus = rus / abs(rus).max() * (ss(1.75, 2.1, t) * (1 - ss(2.3, 2.6, t)) * .5 + .30 * ss(2.8, 3.3, t) * (1 - ss(3.4, 4.0, t)))   # scarf rustle, then one sleepy breath
gar = np.zeros(n); s = .75
while s < SHUT - .25:
    f0, d = r.uniform(230, 760), r.uniform(.03, .075); i = int(s * SR); m = int(d * 4 * SR); m = min(m, n - i); u = np.arange(m) / SR
    gar[i:i + m] += r.uniform(.35, 1) * np.sin(2 * np.pi * (f0 * u + f0 * 2.6 * u * u)) * np.exp(-u / d) * np.minimum(1, u * 400); s += r.exponential(.021)
throat = lp(np.sign(np.sin(2 * np.pi * 27 * t + 1.5 * np.sin(2 * np.pi * 3.1 * t))) * r.normal(size=n), 520); throat /= abs(throat).max(); env = ss(.65, .85, t) * (1 - ss(SHUT - .30, SHUT - .12, t)); gar = gar / abs(gar).max() * env + .30 * throat * env
def bell(at, f): u = np.clip(t - at, 0, None); return (np.sin(2 * np.pi * f * u) + .3 * np.sin(2 * np.pi * f * 2.76 * u) * np.exp(-u * 9)) * np.exp(-u * 3.2) * (t > at) * np.minimum(1, u * 300)
shut = bell(3.45, 659.3) * .22 + bell(3.60, 987.8) * .16; L = .10 * wind + .9 * thud + .28 * rus; R = .62 * gar
st = np.stack([L * .85 + R * .30 + shut * .5, L * .35 + R * .85 + shut * .5], 1); st *= .7 / abs(st).max(); st *= (1 - ss(T - .06, T, t))[:, None]
with wave.open(OUT + ".wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", OUT + ".v.mp4", "-i", OUT + ".wav", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT], check=True)
os.remove(OUT + ".v.mp4"); os.remove(OUT + ".wav")
