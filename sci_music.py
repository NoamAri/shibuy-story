"""Bright, playful bed for the science explainer: 104 BPM, D major pentatonic, marimba plucks, snaps, soft kick.
Drops out for the "problem" beat, goes soft for Japan, full for the product, resolves on the call to action.
    python sci_music.py timings_sci.json audio_sci/music.wav 2.0"""
import json, math, sys
import numpy as np, soundfile as sf
from synth import SR, Mix, env, hz, pluck, kick, shaker, band_noise

TF, OUTF = sys.argv[1], sys.argv[2]
END_HOLD = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
FPS = 30
tim = json.load(open(TF)); order = list(tim.keys())
lens = [math.ceil((tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)) * FPS) / FPS for n in order]
start = dict(zip(order, np.concatenate([[0], np.cumsum(lens)[:-1]])))
end = {n: start[n] + lens[i] for i, n in enumerate(order)}
TOTAL = sum(lens)
m = Mix(TOTAL + 4)
BEAT = 60 / 104
rng = np.random.default_rng(4)


def marimba(f, dur=.7, g=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / .35) + .35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / .05) + .15 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t / .02)
    return s * np.minimum(1, t / .002) * g


def snap():
    n = int(.12 * SR); t = np.arange(n) / SR
    return band_noise(.12, 1200, 7000) * np.exp(-t / .025)


# chord loop: D, Bm, G, A (one bar each)
CH = [[50, 62, 66, 69], [47, 59, 62, 66], [43, 55, 59, 62], [45, 57, 61, 64]]
PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81]
bar = 4 * BEAT
chord_at = lambda t: CH[int(t // bar) % 4]

# soft pad all the way
t = 0.0
while t < TOTAL:
    ch = chord_at(t); L = bar + 1.0; tt = np.arange(int(L * SR)) / SR
    sig = sum(np.sin(2 * np.pi * hz(n_ + 12) * tt) * (.02 if j else .03) for j, n_ in enumerate(ch))
    m.add(sig * env(len(tt), .5, .8), t - .3, 1.0)
    t += bar


def section(n):
    return start[n], end[n]


def groove(t0, t1, kick_g=.25, snap_g=.06, shake_g=.04, arp_g=.07, bass_g=.12, arp_div=2):
    t = math.ceil(t0 / (BEAT / 2)) * BEAT / 2; i = int(round(t / (BEAT / 2)))
    while t < t1 - .05:
        beat8 = i % 8
        if kick_g and beat8 in (0, 4, 7) and not (beat8 == 7 and rng.random() < .5):
            m.add(kick(.4), t, kick_g)
        if snap_g and beat8 in (2, 6):
            m.add(snap(), t, snap_g, .15)
        if shake_g:
            m.add(shaker(), t, shake_g * (1 if i % 2 else .5), -.4)
        ch = chord_at(t)
        if bass_g and beat8 in (0, 3, 4, 6):
            tt = np.arange(int(BEAT * .45 * SR)) / SR
            m.add(np.sin(2 * np.pi * hz(ch[0] - 12) * tt) * np.exp(-tt / .25) * np.minimum(1, tt / .005), t, bass_g)
        if arp_g and i % (2 // arp_div if arp_div <= 2 else 1) == 0:
            pat = [ch[1] + 12, ch[2] + 12, ch[3] + 12, PENTA[(i * 3) % 9] + 12]
            m.add(marimba(hz(pat[i % 4])), t, arp_g * (1 if beat8 % 2 == 0 else .7), .35 * math.sin(i))
        t += BEAT / 2; i += 1


h0, h1 = section("hook")
groove(h0, h1, kick_g=0, snap_g=0, shake_g=.025, arp_g=.06, bass_g=0)
m.add(band_noise(1.2, 300, 8000, .4) * np.linspace(0, 1, int(1.2 * SR)) ** 3, h1 - 1.2, .05)    # riser into the groove
for n in ("air", "defense"):
    a, b = section(n); groove(a, b)
p0, p1 = section("problem")
groove(p0, p1, kick_g=.12, snap_g=0, shake_g=0, arp_g=.03, bass_g=.08)          # deflated
j0, j1 = section("japan")
groove(j0, j1, kick_g=0, snap_g=0, shake_g=.02, arp_g=.05, bass_g=.06)
for n in ("product", "ritual"):
    a, b = section(n); groove(a, b, kick_g=.28, snap_g=.07, arp_g=.08)
c0, c1 = section("cta")
cue = c0 + tim["cta"]["cues"][1]
groove(c0, cue, kick_g=.2, snap_g=.05, arp_g=.07)
for j, n_ in enumerate([62, 66, 69, 74, 78]):
    m.add(marimba(hz(n_), 2.5), cue + j * .06, .12)
tt = np.arange(int(3 * SR)) / SR
m.add(sum(np.sin(2 * np.pi * hz(n_) * tt) for n_ in (50, 57, 62)) * env(len(tt), .02, 2.5) * .05, cue, 1.0)

out = m.out[:int(TOTAL * SR)]
out = np.tanh(out * 1.3) / 1.3
out *= .85 / (np.abs(out).max() + 1e-9)
sf.write(OUTF, out.astype(np.float32), SR)
print("music", round(TOTAL, 2), "s")
