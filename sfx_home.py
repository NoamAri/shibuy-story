"""Sound design for "Come home", synced to the voice cues: morning birds, the train, the door and keys,
water, a gargle, a breath. All synthesized.
    python sfx_home.py timings_home.json audio_home/sfx.wav 2.5"""
import json, math, sys
import numpy as np, soundfile as sf
from synth import SR, Mix, env, band_noise, bell, tink, drop, bubbles, water_flow, whoosh

TF, OUTF = sys.argv[1], sys.argv[2]
END_HOLD = float(sys.argv[3]) if len(sys.argv) > 3 else 2.5
FPS = 30
tim = json.load(open(TF)); order = list(tim.keys())
lens = [math.ceil((tim[n]["duration"] + (END_HOLD if n == order[-1] else 0)) * FPS) / FPS for n in order]
start = dict(zip(order, np.concatenate([[0], np.cumsum(lens)[:-1]])))
TOTAL = sum(lens)
m = Mix(TOTAL + 3)
rng = np.random.default_rng(12)


def at(n, i, f=0.0):
    return start[n] + tim[n]["cues"][i] + tim[n]["durs"][i] * f


def L(n):
    return lens[order.index(n)]


def chirp(f0=3800, dur=.09):
    t = np.arange(int(dur * SR)) / SR
    f = f0 * (1 + .35 * np.sin(np.pi * t / dur)) * (1 + .03 * np.sin(2 * np.pi * 55 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 2


def birds(t0, dur, gain, density=1.2):
    t = t0
    while t < t0 + dur:
        f0 = rng.uniform(3200, 5200); pan = rng.uniform(-.7, .7)
        for k in range(rng.integers(2, 5)):
            m.add(chirp(f0 * rng.uniform(.9, 1.1), rng.uniform(.05, .11)), t + k * .12, gain * rng.uniform(.5, 1), pan)
        t += rng.exponential(1 / density) + .3


def room(t0, dur, g, lo=80, hi=1200):
    m.add(band_noise(dur, lo, hi, .8) * env(int(dur * SR), .4, .5), t0, g)


# hook: a quiet morning, birds outside
room(0, L("hook"), .02)
birds(.3, L("hook") - .4, .035)

# transitions: soft air on each cut
for n in order[1:]:
    m.add(whoosh(.6, 200, 3000), start[n] - .45, .035, rng.uniform(-.3, .3))

# day: the train, a low rumble with wheel clacks
d0, dd = start["day"], L("day")
rum = band_noise(dd, 30, 260, 1.0) * (1 + .25 * np.sin(2 * np.pi * 1.3 * np.arange(int(dd * SR)) / SR)) * env(int(dd * SR), .5, .6)
m.add(rum, d0, .12)
t = d0 + .4
while t < d0 + dd - .4:
    for k in (0, .11):
        c = band_noise(.05, 300, 2400) * np.exp(-np.arange(int(.05 * SR)) / SR / .012)
        m.add(c, t + k, .05, -.2)
    t += .86
m.add(band_noise(dd, 400, 3000, .3) * env(int(dd * SR), .8, .8), d0, .012)
for k, f in enumerate([0, .3, .55]):
    m.add(tink(2400 + 200 * k, .5), at("day", 1, f) - .05, .02, .5)

# home: door, a few soft steps, keys set down, a sigh of relief
h0 = start["home"]
m.add(band_noise(.5, 120, 900, .5) * env(int(.5 * SR), .05, .3), h0 + .05, .08, -.5)       # door swing
c = band_noise(.04, 800, 5000) * np.exp(-np.arange(int(.04 * SR)) / SR / .008)
m.add(c, h0 + .02, .08, -.5)                                                                # latch
for k in range(4):
    st = band_noise(.12, 60, 500, .8) * np.exp(-np.arange(int(.12 * SR)) / SR / .03)
    m.add(st, h0 + .55 + k * .48, .09, -.4 + k * .15)
for k in range(5):
    m.add(tink(4200 + rng.uniform(-400, 600), .25), h0 + 2.35 + k * .045 + rng.uniform(0, .02), .025, .3)
m.add(band_noise(1.6, 200, 2200, .4) * env(int(1.6 * SR), .5, 1.0, 1.4), h0 + 2.5, .035)
room(h0, L("home"), .02, 60, 600)

# pour
m.add(water_flow(1.3, 600, 4500), at("pour", 0) - .2, .09, .2)
m.add(tink(2650, .8), at("pour", 0) - .3, .02)

# gargle: bubbles while the head is back, then the drops
g0 = start["gargle"]
m.add(bubbles(2.4, 24, 300, 800), g0 + 1.05, .2)
m.add(band_noise(2.4, 120, 700, .6) * (1 + .6 * np.sin(2 * np.pi * 9 * np.arange(int(2.4 * SR)) / SR)) * env(int(2.4 * SR), .2, .4), g0 + 1.05, .025)
for k in range(5):
    m.add(drop(1300, 460), at("gargle", 1) + k * .12, .12)
m.add(water_flow(1.2, 800, 5000), at("gargle", 1) + .5, .03, .4)
m.add(bell(880, 4), at("gargle", 1, .9), .04)

# breathe: a long inhale and exhale, birds again, the light
b0 = start["breathe"]
m.add(band_noise(1.8, 300, 3000, .4) * env(int(1.8 * SR), 1.2, .5, 1.4), b0 + .5, .045)
m.add(band_noise(1.4, 200, 2200, .6) * env(int(1.4 * SR), .2, 1.0, 1.3), b0 + 2.4, .04)
birds(b0 + .4, L("breathe") - .6, .03, 1.5)

# product: a bell as the photo opens, a glass tink, a soft light shimmer
p0 = start["product"]
m.add(bell(690, 6), p0 + .05, .14)
m.add(tink(2650, 1.0), at("product", 1) + .1, .03, .2)
m.add(tink(3100, .6), at("product", 2) - .3, .02, -.2)

# end: bell as the mark draws, soft pop for the button
m.add(bell(690, 6), start["end"] + .05, .13)
t = np.arange(int(.12 * SR)) / SR
m.add(np.sin(2 * np.pi * (420 + 300 * np.exp(-t / .02)) * t) * np.exp(-t / .03), at("end", 1) - .1, .1)

out = m.out[:int(TOTAL * SR)]
pk = np.abs(out).max()
if pk > .9:
    out *= .9 / pk
sf.write(OUTF, out.astype(np.float32), SR)
print("sfx", round(TOTAL, 2), "s")
