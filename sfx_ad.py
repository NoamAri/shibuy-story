"""Sound design for the shibui ad, synced to the voice cues.
    python sfx_ad.py timings_ad.json audio_ad/sfx.wav 2.0"""
import json, math, sys
import numpy as np, soundfile as sf
from synth import SR, Mix, env, band_noise, bell, tink, drop, bubbles, water_flow, whoosh

TF, OUTF = sys.argv[1], sys.argv[2]
END_HOLD = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
FPS = 30
tim = json.load(open(TF)); order = list(tim.keys())
lens = [math.ceil((tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)) * FPS) / FPS for n in order]
start = dict(zip(order, np.concatenate([[0], np.cumsum(lens)[:-1]])))
TOTAL = sum(lens)
m = Mix(TOTAL + 2)
rng = np.random.default_rng(8)


def at(n, i, f=0.0):
    return start[n] + tim[n]["cues"][i] + tim[n]["durs"][i] * f


# hook: a water drop lands on each line; a low swell on "But your throat?"
for i in range(3):
    m.add(drop(1600, 560), at("hook", i) - .3 + .4, .28, (-.4, 0, .4)[i])
sw = band_noise(1.6, 60, 500, .8) * env(int(1.6 * SR), .25, 1.2)
m.add(sw, at("hook", 3) - .25, .22)
m.add(bell(520, 4), at("hook", 3) + .2, .07)

# transitions: soft whooshes on scene cuts
for n in order[1:]:
    m.add(whoosh(.5), start[n] - .38, .07, rng.uniform(-.3, .3))

# air: city wind and particles rushing in
a0 = start["air"]; d = lens[order.index("air")]
m.add(band_noise(d, 150, 3500, .5) * env(int(d * SR), .5, .6) * np.linspace(.4, 1, int(d * SR)), a0, .06, .5)
for k, f in enumerate([.0, .2, .43, .72]):
    m.add(tink(1900 + k * 220, .4), at("air", 1, f) - .05, .035, .6)

# japan: door slide and a calm room
m.add(band_noise(1.1, 900, 6000, .2) * env(int(1.1 * SR), .25, .5), at("japan", 0, .45), .06, -.2)

# reveal: bell and glass
m.add(bell(690, 6), start["reveal"] + .02, .22)
m.add(tink(2650, 1.0), at("reveal", 0) + .1, .05, .2)

# ritual: pour, gargle, drops, breath
m.add(water_flow(.9, 600, 4500), at("ritual", 0) - .25, .09, .2)
m.add(bubbles(1.9, 26, 350, 850), at("ritual", 1) + .05, .22)
for k in range(5):
    m.add(drop(1400, 480), at("ritual", 2) + .05 + k * .11, .16)
m.add(band_noise(1.8, 250, 2600, .3) * env(int(1.8 * SR), .7, 1.0, 1.5), at("ritual", 3) - .15, .06)

# clean: a light tick per line
for f in (0, .33, .64):
    m.add(tink(3100, .35), at("clean", 0, f) - .05, .03)

# cta: bell as the mark draws, soft pop for the button
m.add(bell(690, 6), start["cta"] + .02, .2)
t = np.arange(int(.12 * SR)) / SR
m.add(np.sin(2 * np.pi * (420 + 300 * np.exp(-t / .02)) * t) * np.exp(-t / .03), at("cta", 1) - .1, .12)

out = m.out[:int(TOTAL * SR)]
pk = np.abs(out).max()
if pk > .9:
    out *= .9 / pk
sf.write(OUTF, out.astype(np.float32), SR)
print("sfx", round(TOTAL, 2), "s")
