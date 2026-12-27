"""Finish the split scene: join halves, words on the wall, end card, voice, music, sound.  cut.py FRAMES N CARDS VOICE OUT.mp4"""
import sys, os, subprocess, wave
import numpy as np
from PIL import Image, ImageFilter
D, N, CARDS, VO, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]; FPS = 24; W, H = 1080, 1920; hw = W // 2; SC = N / FPS; T = SC + 3.5; F = round(T * FPS); PAPER = np.array([244, 239, 230], np.float32)
def ss(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
C = {k: np.asarray(Image.open(f"{CARDS}/{k}.png").convert("RGBA"), np.float32) for k in ("t1", "t2", "e1", "e2", "e3")}
def over(fr, k, a, dy=0):
    if a <= .002: return fr
    c = np.roll(C[k], int(round(dy)), 0); m = c[..., 3:] / 255 * a; return fr * (1 - m) + c[..., :3] * m
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p", OUT + ".v.mp4"], stdin=subprocess.PIPE)
for f in range(F):
    t = f / FPS; op = ss(SC - .55, SC + .15, t); fr = np.empty((H, W, 3), np.float32); fr[:] = PAPER
    if op < 1:
        k = min(f, N - 1); h = [np.asarray(Image.open(f"{D}/{s}{k:04d}.png").convert("RGB").resize((hw, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2)), np.float32) for s in "LR"]; fr = np.concatenate(h, 1)
        fr = over(fr, "t1", ss(.30, .65, t) * (1 - ss(3.02, 3.22, t))); fr = over(fr, "t2", ss(3.26, 3.55, t)); w = 3 + round((hw + 2) * op); fr[:, max(0, hw - w):hw + w] = PAPER       # the line between the worlds opens into the brand
    fr = over(fr, "e1", ss(SC + .15, SC + .75, t), 14 * (1 - ss(SC + .15, SC + .85, t))); fr = over(fr, "e2", ss(SC + 1.25, SC + 1.75, t), 10 * (1 - ss(SC + 1.25, SC + 1.8, t))); fr = over(fr, "e3", ss(SC + 1.9, SC + 2.3, t))
    ff.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); assert ff.wait() == 0
SR = 48000; n = int(T * SR); t = np.arange(n) / SR; r = np.random.default_rng(4)
def lp(x, fc): X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (q / fc) ** 4), len(x))
def bp(x, a, b): return lp(x, b) - lp(x, a)
def nz(x): return x / abs(x).max()
wind = nz(bp(r.normal(size=n), 120, 420)) * (1 - ss(SC - .5, SC, t)); breath = nz(bp(r.normal(size=n), 500, 2400)) * (ss(2.9, 3.6, t) * (1 - ss(3.6, 4.6, t)) + ss(4.9, 5.4, t) * (1 - ss(5.4, 6.0, t)))
gar = np.zeros(n); s = 1.02
while s < 3.36:
    f0, d = r.uniform(230, 760), r.uniform(.03, .075); i = int(s * SR); u = np.arange(int(d * 4 * SR)) / SR; gar[i:i + len(u)] += r.uniform(.35, 1) * np.sin(2 * np.pi * (f0 * u + f0 * 2.6 * u * u)) * np.exp(-u / d) * np.minimum(1, u * 400); s += r.exponential(.021)
env = ss(1.0, 1.2, t) * (1 - ss(3.2, 3.42, t)); gar = nz(gar) * env + .28 * nz(lp(np.sign(np.sin(2 * np.pi * 27 * t + 1.5 * np.sin(2 * np.pi * 3.1 * t))) * r.normal(size=n), 520)) * env
def key(at, m, v=1.):      # soft felt piano
    u = np.clip(t - at, 0, None); f = 440 * 2 ** ((m - 69) / 12); return v * sum(a * np.sin(2 * np.pi * f * k * u * (1 + .0003 * k * k)) * np.exp(-u * (1.1 + .9 * k)) for k, a in ((1, 1), (2, .34), (3, .12), (4, .05))) * np.minimum(1, u * 140) * (t > at)
mus = np.zeros(n)
for at, ms in ((.05, (45, 57, 64)), (.80, (69,)), (1.55, (41, 60, 65)), (2.30, (72,)), (3.05, (48, 55, 64)), (3.80, (76, 79)), (4.55, (43, 62, 67)), (5.30, (74, 71)), (SC + .15, (48, 60, 67, 72)), (SC + .75, (76,)), (SC + 1.35, (53, 69, 72)), (SC + 2.1, (48, 64, 67, 79))):
    for j, m in enumerate(ms): mus += key(at + .022 * j, m, .8 if m < 58 else .6)
mus = nz(lp(mus, 3200))
def say(i): raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{VO}/{i}.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout; return np.frombuffer(raw, np.float32)
v = np.zeros(n)
for i, at in ((1, .25), (2, 3.25), (3, SC + .05 - .55 + .10)): x = say(i); a = int(at * SR); x = x[:n - a]; v[a:a + len(x)] += x
v = nz(v); duck = 1 - .45 * np.clip(lp(abs(v), 5) / .10, 0, 1)
L = .10 * wind + .16 * breath; R = .30 * gar * (.45 + .55 * duck); st = np.stack([L * .9 + R * .35, L * .4 + R * .9], 1) + (.24 * mus * duck + .85 * v)[:, None]; st *= .8 / abs(st).max(); st *= (1 - ss(T - .35, T, t))[:, None]
with wave.open(OUT + ".wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", OUT + ".v.mp4", "-i", OUT + ".wav", "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT], check=True); os.remove(OUT + ".v.mp4"); os.remove(OUT + ".wav")
