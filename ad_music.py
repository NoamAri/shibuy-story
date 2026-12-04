"""Music bed for the shibui ad: calm, but with a pulse. 92 BPM, in-sen scale on D.
Arrangement follows the scenes: sparse hook, a pulse that builds through the city air,
a breath for Japan, the full groove from the reveal, resolve on the call to action.
    python ad_music.py timings_ad.json audio_ad/music.wav 2.0"""
import json, math, sys
import numpy as np, soundfile as sf
from synth import SR, Mix, env, hz, pluck, kick, shaker, band_noise

TF, OUTF = sys.argv[1], sys.argv[2]
END_HOLD = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
FPS = 30
tim = json.load(open(TF)); order = list(tim.keys())
lens = [math.ceil((tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)) * FPS) / FPS for n in order]
start = dict(zip(order, np.concatenate([[0], np.cumsum(lens)[:-1]])))
TOTAL = sum(lens)
m = Mix(TOTAL + 4)
rng = np.random.default_rng(5)
BEAT = 60 / 92


def sec(name):
    return start[name], start[name] + lens[order.index(name)]


# ---- pad: four chords, warm sine stack with slow movement ----
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 63], [43, 50, 55, 62]]   # Dm, Bb, Cm(ish), Gm: in-sen colour
bar = BEAT * 4
t = 0.0; ci = 0
while t < TOTAL + 2:
    notes = chords[ci % 4]; L = bar * 2 + 1.5
    tt = np.arange(int(L * SR)) / SR; sig = np.zeros_like(tt)
    for j, n_ in enumerate(notes):
        f = hz(n_)
        for d in (-.15, .15):
            sig += (np.sin(2 * np.pi * (f + d) * tt) + .2 * np.sin(4 * np.pi * (f + d) * tt)) * (.05 if j == 0 else .03)
    sig *= env(len(sig), 1.2, 1.5) * (.85 + .15 * np.sin(2 * np.pi * tt / 7))
    m.add(sig, t - .7, 1.0, -.2 + .4 * (ci % 2))
    t += bar * 2; ci += 1

# ---- sub bass on the chord roots, from the reveal ----
r0 = start["reveal"]
t = r0; ci = 0
while t < TOTAL - .5:
    root = chords[int((t // (bar * 2)) % 4)][0] - 12
    for b in range(8):
        tb = t + b * BEAT
        if tb > TOTAL - .3:
            break
        tt = np.arange(int(BEAT * .95 * SR)) / SR
        m.add(np.sin(2 * np.pi * hz(root) * tt) * np.exp(-tt / .5) * np.minimum(1, tt / .01), tb, .12)
    t += bar * 2

# ---- plucks: in-sen motif ----
scale = [62, 63, 67, 69, 72, 74, 75, 79, 81]
motif = [0, 2, 4, 3, 5, 4, 2, 1]
hs, he = sec("hook")
for i in range(4):   # one soft note under each hook line
    c = start["hook"] + tim["hook"]["cues"][i]
    m.add(pluck(hz(scale[[4, 5, 6, 2][i]]), 2.0, .6), c, .10 if i < 3 else .07, (-.3, 0, .3, 0)[i])
# air: plucks every beat, building
a0, a1 = sec("air")
k = 0; t = a0
while t < a1 - .2:
    g = .04 + .06 * (t - a0) / (a1 - a0)
    m.add(pluck(hz(scale[motif[k % 8]]), 1.2, .8), t, g, .3 * math.sin(k)); t += BEAT / 2; k += 1
# reveal onward: eighth-note arpeggio
t = r0; k = 0
c_end = start["cta"] + tim["cta"]["cues"][1] + 1.0
while t < c_end:
    g = .07 if t < start["ritual"] else .06
    m.add(pluck(hz(scale[motif[k % 8]] + (12 if k % 16 > 11 else 0)), 1.3, .9), t, g, .35 * math.sin(k * 1.3)); t += BEAT / 2; k += 1
# final resolving chord
m.add(sum(pluck(hz(n_), 4.0, .7) for n_ in [62, 69, 74, 77]) / 3, start["cta"] + tim["cta"]["cues"][1] + .1, .16)

# ---- rhythm: kick and shaker; silent in the hook and Japan scenes ----
def groove(t0, t1, kick_g, shake_g, kick_every=2):
    """eighth-note grid: kick every `kick_every` beats, shaker on every eighth (offbeats accented)."""
    t = t0; i = 0
    while t < t1 - .05:
        if i % (2 * kick_every) == 0:
            m.add(kick(), t, kick_g)
        m.add(shaker(), t, shake_g * (1.0 if i % 2 else .55), .4)
        t += BEAT / 2; i += 1


groove(a0 + (a1 - a0) * .35, a1 - .1, .18, .05, kick_every=1)
groove(r0 + .1, start["clean"], .3, .07)
groove(start["clean"], start["cta"] + tim["cta"]["cues"][1] + .2, .32, .08)

# swell into the reveal
sw = band_noise(1.4, 200, 7000, .4) * (np.linspace(0, 1, int(1.4 * SR)) ** 3)
m.add(sw, r0 - 1.4, .09)

out = m.out[:int(TOTAL * SR)]
out = np.tanh(out * 1.2) / 1.2
out *= .85 / (np.abs(out).max() + 1e-9)
sf.write(OUTF, out.astype(np.float32), SR)
print("music", round(TOTAL, 2), "s")
