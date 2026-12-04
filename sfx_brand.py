"""Sound design for the shibui brand film, synthesized (no samples, no licensing).
    python sfx_brand.py timings_brand.json audio_brand/sfx.wav
Cues follow the same sentence timings as the picture."""
import json, math, sys
import numpy as np, soundfile as sf

SR = 48000; FPS = 30; END_HOLD = 3.0
TF = sys.argv[1] if len(sys.argv) > 1 else "timings_brand.json"
OUTF = sys.argv[2] if len(sys.argv) > 2 else "audio_brand/sfx.wav"
tim = json.load(open(TF)); order = list(tim.keys())
lens = [math.ceil((tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)) * FPS) / FPS for n in order]
start = dict(zip(order, np.concatenate([[0], np.cumsum(lens)[:-1]])))
N = int(sum(lens) * SR) + SR
out = np.zeros((N, 2))
rng = np.random.default_rng(3)


def at(n, i, f=0.0):
    return start[n] + tim[n]["cues"][i] + tim[n]["durs"][i] * f


def band_noise(dur, lo, hi, tilt=0.0):
    n = int(dur * SR); x = rng.standard_normal(n)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR) + 1
    m = 1 / (1 + (lo / f) ** 4) / (1 + (f / hi) ** 4) * f ** (-tilt)
    y = np.fft.irfft(X * m, n)
    return y / (np.abs(y).max() + 1e-9)


def env(n, a, r, shape=1.0):
    t = np.arange(n) / SR; d = n / SR
    e = np.minimum(1, t / max(a, 1e-3)) * np.minimum(1, (d - t) / max(r, 1e-3))
    return np.clip(e, 0, 1) ** shape


def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i + len(sig) <= 0:
        return
    j = max(0, -i); sig = sig[j:]; i = max(0, i)
    k = min(len(sig), N - i)
    l, r = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
    out[i:i + k, 0] += sig[:k] * gain * l * 1.414
    out[i:i + k, 1] += sig[:k] * gain * r * 1.414


def add_moving(sig, t0, gain, p0, p1):
    i = int(t0 * SR); k = min(len(sig), N - i)
    pan = np.linspace(p0, p1, k)
    out[i:i + k, 0] += sig[:k] * gain * np.cos((pan + 1) * np.pi / 4) * 1.414
    out[i:i + k, 1] += sig[:k] * gain * np.sin((pan + 1) * np.pi / 4) * 1.414


def bell(f0=690, dur=7.0):
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for ratio, amp, dec in [(1, 1, 5.5), (2.01, .42, 3.8), (2.76, .33, 2.6), (4.07, .18, 1.5), (5.43, .1, 1.0), (6.8, .05, .7)]:
        s += amp * np.sin(2 * np.pi * f0 * ratio * t + rng.random() * 6) * np.exp(-t / dec)
    s *= (1 + .18 * np.sin(2 * np.pi * .8 * t)) * np.minimum(1, t / .004)
    return s / np.abs(s).max()


def tink(f0=2650, dur=1.2):
    t = np.arange(int(dur * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, .35), (2.31, .4, .2), (3.9, .2, .1)])
    return s * np.minimum(1, t / .002) / 1.6


def drop(f1=1500, f2=520, dur=.16):
    t = np.arange(int(dur * SR)) / SR
    f = f2 + (f1 - f2) * np.exp(-t / .018)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / .035) * np.minimum(1, t / .002)


def bubbles(dur, rate=14, lo=700, hi=1700):
    s = np.zeros(int(dur * SR))
    for _ in range(int(dur * rate)):
        d = drop(rng.uniform(lo, hi) * 1.6, rng.uniform(lo, hi) * .7, .09) * rng.uniform(.3, 1)
        i = int(rng.uniform(0, dur - .1) * SR); s[i:i + len(d)] += d
    return s * env(len(s), .2, .4) / 2.5


def water_flow(dur, lo=700, hi=5200):
    n = int(dur * SR)
    s = band_noise(dur, lo, hi, .3)
    lfo = 1 + .5 * band_noise(dur, 4, 18)
    return s * lfo * env(n, .25, .5)


def wood_tick(f0=1150):
    t = np.arange(int(.09 * SR)) / SR
    return (np.sin(2 * np.pi * f0 * t) + .4 * np.sin(2 * np.pi * f0 * 2.7 * t)) * np.exp(-t / .016)


def crickets(dur):
    s = np.zeros(int(dur * SR)); t = np.arange(int(.016 * SR)) / SR
    pulse = np.sin(2 * np.pi * 4600 * t) * np.sin(np.pi * t / .016)
    tt = rng.uniform(0, .6)
    while tt < dur - .2:
        for k in range(3):
            i = int((tt + k * .032) * SR); s[i:i + len(pulse)] += pulse
        tt += rng.uniform(.55, 1.1)
    return s * env(len(s), 1.5, 1.5)


T_END = sum(lens)

# ---- open: bell as the ring is drawn, water as the mark fills ----
add(bell(690), start["open"] + .3, .30, -.1)
add(water_flow(2.2, 400, 2500), start["open"] + 1.45, .035, .1)
add(bell(1035, 5), start["open"] + tim["open"]["cues"][0] - .05, .09, .25)

# ---- monk: mountain wind, then night crickets ----
d = lens[order.index("monk")]
add(band_noise(d, 120, 900, .4) * env(int(d * SR), 1.2, 1.0) * (1 + .4 * np.sin(np.linspace(0, 6, int(d * SR)))), start["monk"], .045)
cs = at("monk", 2) - .3
add(crickets(start["monk"] + d - cs + .3), cs, .022, -.5)
add(crickets(start["monk"] + d - cs + .3), cs + .4, .018, .5)

# ---- noise: city rumble, a passing train, the quiet of the door ----
d = lens[order.index("noise")]
rum = band_noise(d, 40, 380, 1.0) * env(int(d * SR), .8, 1.6)
rum *= np.interp(np.arange(len(rum)) / SR, [0, at("noise", 1) - start["noise"], at("noise", 2) - start["noise"], d], [.6, 1, .9, .1])
add(rum, start["noise"], .16)
add(band_noise(d, 400, 3000, .6) * env(int(d * SR), 1, 2) * .5, start["noise"], .03)
tr = band_noise(3.2, 150, 4000, .5) * np.exp(-((np.arange(int(3.2 * SR)) / SR - 1.5) / .7) ** 2)
add_moving(tr, at("noise", 1) - .5, .2, .8, -.8)

# ---- ugai: shoji slide, bamboo spout, a gargle, a bell for the word ----
add(band_noise(1.3, 900, 6000, .2) * env(int(1.3 * SR), .3, .6) * (1 + .3 * band_noise(1.3, 10, 40)), start["ugai"] + .25, .05, -.6)
w0, w1 = at("ugai", 1) - .2, at("ugai", 3) - .4
add(water_flow(w1 - w0, 900, 6500), w0, .05, .35)
for k in range(int((w1 - w0) * 3)):
    add(drop(rng.uniform(1200, 1900), rng.uniform(400, 700)), w0 + rng.uniform(0, w1 - w0 - .2), .08, .3)
add(bubbles(2.0, 22, 380, 900), at("ugai", 1, .6), .16, -.15)
add(bell(830, 5), at("ugai", 2) - .1, .11)
add(band_noise(4, 100, 700, .6) * env(int(4 * SR), .5, 1.5), at("ugai", 3) - .3, .03, -.7)

# ---- product: a glass note as the bottle appears ----
add(tink(2650), start["product"] + .25, .06, .1)
add(tink(3300, .8), at("product", 2, .2), .03, -.1)

# ---- ritual: pour, gargle, drops, breath ----
add(water_flow(1.4, 600, 4500), at("ritual", 0) - .35, .07, .2)
add(bubbles(2.4, 24, 350, 850), at("ritual", 1) + .05, .2)
for k in range(5):
    add(drop(1400, 480), at("ritual", 2) + .12 + k * .13, .14, .05)
br = band_noise(2.6, 250, 2600, .3) * env(int(2.6 * SR), 1.1, 1.3, 1.5)
add(br, at("ritual", 3) - .25, .05)

# ---- blends: a soft wood tick as each blend appears, then the vote ----
for f in [.0, .17, .36, .66, .84]:
    add(wood_tick(1150), at("blends", 1, f) - .1, .08, rng.uniform(-.4, .4))
add(tink(2300, 1.0), at("blends", 2) - .2, .04)

# ---- end: bell for the mark, a lower bell for the name ----
add(bell(690), at("end", 1) - .3, .26)
add(bell(520, 8), at("end", 2) - .05, .22)

out = out[:int(T_END * SR)]
peak = np.abs(out).max()
if peak > .9:
    out *= .9 / peak
sf.write(OUTF, out.astype(np.float32), SR)
print("sfx", round(T_END, 2), "s, peak", round(float(np.abs(out).max()), 3))
