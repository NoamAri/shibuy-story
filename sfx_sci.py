"""Sound design for the science explainer, synced to scene cues and individual words.
    python sfx_sci.py timings_sci.json words_sci.json audio_sci/sfx.wav 2.0"""
import json, math, sys
import numpy as np, soundfile as sf
from synth import SR, Mix, env, band_noise, bell, tink, drop, bubbles, water_flow, whoosh

TF, WF, OUTF = sys.argv[1], sys.argv[2], sys.argv[3]
END_HOLD = float(sys.argv[4]) if len(sys.argv) > 4 else 2.0
FPS = 30
tim = json.load(open(TF)); words = json.load(open(WF)); order = list(tim.keys())
lens = [math.ceil((tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)) * FPS) / FPS for n in order]
start = dict(zip(order, np.concatenate([[0], np.cumsum(lens)[:-1]])))
TOTAL = sum(lens)
m = Mix(TOTAL + 3)
rng = np.random.default_rng(7)


def word(n, w, k=0):
    hits = [x for x in words[n] if x["w"].strip(".,").lower() == w.lower()]
    return start[n] + hits[k]["t"]


def pop(f=700, dur=.09):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * (f + 900 * np.exp(-t / .012)) * t) * np.exp(-t / .03) * np.minimum(1, t / .001)


def tick():
    t = np.arange(int(.03 * SR)) / SR
    return band_noise(.03, 2500, 9000) * np.exp(-t / .006)


def splat():
    t = np.arange(int(.18 * SR)) / SR
    return (band_noise(.18, 150, 1800, .6) * np.exp(-t / .05) + .6 * np.sin(2 * np.pi * (220 - 120 * t / .18) * t) * np.exp(-t / .06))


def ding(f=1320):
    return bell(f, 1.5) * .8


# cuts
for n in order[1:]:
    m.add(whoosh(.45, 300, 7000), start[n] - .3, .06, rng.uniform(-.4, .4))

# hook: counter ticks while 11,000 counts up, a ding when it lands; bathtubs pop in
t0 = start["hook"] + tim["hook"]["cues"][0] + .5
for k in range(18):
    m.add(tick(), t0 + k * .06, .05)
m.add(ding(1568), t0 + 1.1, .06)
b0 = start["hook"] + tim["hook"]["cues"][1] + .1
for k in range(14):
    m.add(pop(500 + 40 * (k % 7)), b0 + k * .07, .045, (k % 7 - 3) / 4)
m.add(water_flow(1.2, 500, 4000), b0 + .2, .03)

# air: a lens zoom, then a pop per particle as it is named
m.add(whoosh(.7, 200, 4000, .8), start["air"] + .1, .06)
for w_, f in (("Dust", 520), ("Pollen", 660), ("Smoke", 440), ("city", 780)):
    m.add(pop(f), word("air", w_) + .02, .12, rng.uniform(-.4, .4))

# defense: particles splat into mucus, cilia sweep shimmer
d1 = start["defense"] + tim["defense"]["cues"][1]
for k in range(6):
    m.add(splat(), d1 + .4 + k * .32, .07, rng.uniform(-.5, .5))
d2 = start["defense"] + tim["defense"]["cues"][2]
sw = band_noise(4.0, 2000, 9000) * (1 + .8 * np.sin(2 * np.pi * 13 * np.arange(int(4 * SR)) / SR)) * env(int(4 * SR), .5, 1.0)
m.add(sw, d2 + .3, .012)
m.add(ding(1760), word("defense", "15") + .05, .05)

# problem: dry wind, a sad slide
p0 = start["problem"]
m.add(band_noise(3.5, 400, 5000, .3) * env(int(3.5 * SR), .6, 1.0), p0 + .1, .04, .3)
t = np.arange(int(.9 * SR)) / SR
m.add(np.sin(2 * np.pi * np.cumsum(520 - 260 * t / .9) / SR) * env(len(t), .02, .4) * .7, word("problem", "down"), .05)

# japan: door chime, then the chart: rising tone and a ding on "third"
m.add(bell(1046, 2.5), start["japan"] + .25, .06)
c = word("japan", "study") + .1
t = np.arange(int(1.2 * SR)) / SR
m.add(np.sin(2 * np.pi * np.cumsum(400 + 500 * t / 1.2) / SR) * env(len(t), .05, .2) * .5, c, .04)
m.add(ding(1976), word("japan", "third") + .05, .08)

# product: water wave swoosh in, pops for each ingredient, sparkle for ectoin
m.add(water_flow(1.0, 400, 6000), start["product"] - .3, .08)
for w_ in ("salt", "tea", "mint", "ectoin"):
    m.add(pop(720), word("product", w_) + .02, .11, rng.uniform(-.3, .3))
for k in range(6):
    m.add(tink(3200 + k * 260, .4), word("product", "water") + k * .05, .02, (k - 2.5) / 3)

# ritual: pour, gargle bubbles, breath
r0 = start["ritual"]
m.add(water_flow(.8, 600, 4500), word("ritual", "Pour") - .05, .08)
m.add(bubbles(1.3, 26, 350, 850), word("ritual", "Gargle") + .1, .18)
m.add(band_noise(1.3, 300, 2600, .4) * env(int(1.3 * SR), .4, .8, 1.4), word("ritual", "Breathe"), .05)

# cta: bell on the mark, pop on the button
m.add(bell(690, 5), start["cta"] + .05, .14)
m.add(pop(420, .12), start["cta"] + tim["cta"]["cues"][1] - .05, .1)

out = m.out[:int(TOTAL * SR)]
pk = np.abs(out).max()
if pk > .9:
    out *= .9 / pk
sf.write(OUTF, out.astype(np.float32), SR)
print("sfx", round(TOTAL, 2), "s")
