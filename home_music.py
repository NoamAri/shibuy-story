"""Music bed for "Come home": slow and warm, 66 BPM, felt-piano plucks over a soft pad, no drums.
    python home_music.py timings_home.json audio_home/music.wav 2.5"""
import json, math, sys
import numpy as np, soundfile as sf
from synth import SR, Mix, env, hz, pluck, band_noise

TF, OUTF = sys.argv[1], sys.argv[2]
END_HOLD = float(sys.argv[3]) if len(sys.argv) > 3 else 2.5
FPS = 30
tim = json.load(open(TF)); order = list(tim.keys())
lens = [math.ceil((tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)) * FPS) / FPS for n in order]
start = dict(zip(order, np.concatenate([[0], np.cumsum(lens)[:-1]])))
TOTAL = sum(lens)
m = Mix(TOTAL + 6)
BEAT = 60 / 66


def felt(f, dur=2.6, g=1.0):
    """soft piano-like note: dull pluck with a slow attack and a little detune"""
    s = pluck(f, dur, .35) + .5 * pluck(f * 1.003, dur, .25)
    n = len(s); t = np.arange(n) / SR
    return s * np.minimum(1, t / .012) * np.exp(-t / 2.2) * g


# chords (in-sen colour on D): Dmaj9-ish, Bbmaj7, Gm9, Asus
CH = [[50, 57, 62, 64, 69], [46, 53, 57, 62, 65], [43, 50, 58, 62, 65], [45, 52, 57, 62, 64]]
bar = BEAT * 4

# pad: one chord per bar, warm and slow
t = 0.0; ci = 0
while t < TOTAL + 1:
    notes = CH[ci % 4]; L = bar + 2.0
    tt = np.arange(int(L * SR)) / SR; sig = np.zeros_like(tt)
    for j, n_ in enumerate(notes):
        f = hz(n_)
        for d in (-.12, .12):
            sig += (np.sin(2 * np.pi * (f + d) * tt) + .15 * np.sin(4 * np.pi * (f + d) * tt)) * (.045 if j == 0 else .022)
    sig *= env(len(sig), 1.6, 1.8) * (.85 + .15 * np.sin(2 * np.pi * tt / 6))
    m.add(sig, t - 1.0, 1.0, -.25 + .5 * (ci % 2))
    t += bar; ci += 1

# piano: sparse in the hook, a gentle broken chord from the day on, open again for the breath
scale = [62, 64, 66, 69, 71, 74, 76, 78, 81]
rng = np.random.default_rng(3)


def chord_at(t):
    return CH[int(t // bar) % 4]


def broken(t0, t1, g, every=1.0):
    t = t0; k = 0
    while t < t1:
        ch = chord_at(t); pat = [ch[0] + 12, ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 12, ch[2] + 12]
        m.add(felt(hz(pat[k % 6])), t, g * (1 if k % 6 == 0 else .75), .3 * math.sin(k * 1.1))
        t += BEAT * every; k += 1


hk = start["hook"]
for i, (dt, n_) in enumerate([(0.3, 74), (1.4, 69), (2.3, 76), (3.4, 71)]):
    m.add(felt(hz(n_), 3.5), hk + dt, .09, (-.3, .2, -.1, .3)[i])
broken(start["day"], start["home"] + 2.0, .07, every=1.0)
broken(start["home"] + 2.0, start["breathe"], .06, every=1.5)
# breath: a held, open chord
b0 = start["breathe"]
for j, n_ in enumerate([62, 69, 74, 78, 81]):
    m.add(felt(hz(n_), 5.0), b0 + .4 + j * .12, .07)
broken(start["product"], start["end"] + tim["end"]["cues"][1] + .5, .075, every=.5)
# soft bass from the product on
t = start["product"]
while t < start["end"] + tim["end"]["cues"][1]:
    tt = np.arange(int(bar * SR)) / SR
    m.add(np.sin(2 * np.pi * hz(chord_at(t)[0] - 12) * tt) * env(len(tt), .3, 1.0) , t, .10)
    t += bar
# resolve
e1 = start["end"] + tim["end"]["cues"][1] + .2
for j, n_ in enumerate([50, 62, 69, 74, 78]):
    m.add(felt(hz(n_), 6.0), e1 + j * .05, .1)

out = m.out[:int(TOTAL * SR)]
out = np.tanh(out * 1.1) / 1.1
out *= .85 / (np.abs(out).max() + 1e-9)
sf.write(OUTF, out.astype(np.float32), SR)
print("music", round(TOTAL, 2), "s")
