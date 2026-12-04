import json, numpy as np, soundfile as sf

SR = 44100
END_HOLD = 3.0
import sys
TF = sys.argv[1] if len(sys.argv) > 1 else "timings.json"
OUTF = sys.argv[2] if len(sys.argv) > 2 else "audio/music.wav"
tim = json.load(open(TF))
order = list(tim.keys())
total = sum(tim[s]["duration"] for s in order) + END_HOLD
N = int(total * SR)
t_all = np.arange(N) / SR
rng = np.random.default_rng(7)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


out = np.zeros((N, 2), dtype=np.float64)

# ---- pad: chords from the in-sen scale on D (D Eb G A C) ----
chords = [[50, 57, 60, 62], [48, 55, 63, 67], [43, 50, 57, 62], [51, 55, 60, 65 - 0]]
seg = 15.0
pos = 0.0
ci = 0
while pos < total:
    notes = chords[ci % len(chords)]
    start, length = max(0, pos - 3), seg + 6
    a, b = int(start * SR), min(N, int((start + length) * SR))
    tt = np.arange(b - a) / SR
    env = np.minimum(1, tt / 4.0) * np.minimum(1, (length - tt) / 4.0)
    env = np.clip(env, 0, 1) ** 1.5
    sig = np.zeros((b - a, 2))
    for j, m in enumerate(notes):
        f = hz(m)
        for d, pan in ((-0.12, 0.3), (0.12, 0.7)):
            ph = rng.random() * 6.28
            w = np.sin(2 * np.pi * (f + d) * tt + ph) + 0.18 * np.sin(2 * np.pi * 2 * (f + d) * tt + ph) + 0.05 * np.sin(2 * np.pi * 3 * (f + d) * tt)
            amp = 0.05 if j == 0 else 0.032
            sig[:, 0] += w * amp * (1 - pan)
            sig[:, 1] += w * amp * pan
    lfo = 0.85 + 0.15 * np.sin(2 * np.pi * tt / 9.0)
    out[a:b] += sig * (env * lfo)[:, None]
    pos += seg
    ci += 1

# ---- plucks: koto-like additive tones ----
scale = [62, 63, 67, 69, 72, 74, 75, 79, 81]
tp = 2.5
while tp < total - 4:
    m = scale[rng.integers(len(scale))]
    f = hz(m)
    dur = 4.5
    a = int(tp * SR); b = min(N, a + int(dur * SR))
    tt = np.arange(b - a) / SR
    sig = np.zeros(b - a)
    for k, (amp, tau) in enumerate([(1.0, 1.6), (0.5, 0.9), (0.28, 0.5), (0.15, 0.3), (0.08, 0.2)], start=1):
        sig += amp * np.sin(2 * np.pi * f * k * tt * (1 + 0.0007 * k)) * np.exp(-tt / tau)
    sig *= np.minimum(1, tt / 0.004)
    vol = 0.045 * (0.6 + 0.4 * rng.random())
    pan = 0.25 + 0.5 * rng.random()
    out[a:b, 0] += sig * vol * (1 - pan)
    out[a:b, 1] += sig * vol * pan
    if rng.random() < 0.35:  # a second, softer echoing note
        tp2 = tp + 0.45
        m2 = scale[rng.integers(len(scale))]
        a2 = int(tp2 * SR); b2 = min(N, a2 + int(dur * SR))
        tt2 = np.arange(b2 - a2) / SR
        s2 = np.sin(2 * np.pi * hz(m2) * tt2) * np.exp(-tt2 / 1.3) * np.minimum(1, tt2 / 0.004)
        out[a2:b2, 0] += s2 * vol * 0.5 * pan
        out[a2:b2, 1] += s2 * vol * 0.5 * (1 - pan)
    tp += 3.2 + rng.random() * 3.6

# ---- reverb: convolve with a decaying noise impulse ----
ir_len = int(2.8 * SR)
ti = np.arange(ir_len) / SR
ir = rng.standard_normal((ir_len, 2)) * np.exp(-ti / 0.75)[:, None]
ir[:, 0] /= np.sqrt((ir[:, 0] ** 2).sum()); ir[:, 1] /= np.sqrt((ir[:, 1] ** 2).sum())
L = 1 << int(np.ceil(np.log2(N + ir_len)))
wet = np.zeros_like(out)
for c in range(2):
    W = np.fft.irfft(np.fft.rfft(out[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:N]
    wet[:, c] = W
mix = 0.55 * out + 0.45 * wet

# fade in/out
fi, fo = int(3 * SR), int(5 * SR)
mix[:fi] *= np.linspace(0, 1, fi)[:, None]
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix /= np.abs(mix).max() / 0.6
sf.write(OUTF, mix.astype(np.float32), SR)
print("music", round(total, 2), "s")
