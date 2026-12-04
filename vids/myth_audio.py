"""Ad 2 sound: quirky pizzicato + glockenspiel quiz bed, clock ticks while you think, chime for FACT, bwomp for MYTH."""
import sys, numpy as np
from akit import *

tl = TL(sys.argv[1], float(sys.argv[2])); S = tl.start
mu = Mix(tl.total + 3); fx = Mix(tl.total + 3); rng = np.random.default_rng(5)
BPM = 100; B = 60 / BPM
CH = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]]  # C Am F G
MEL = [72, 74, 76, 79, 81, 84]
quiet = []  # (t0, t1) windows where the bed stops for the "think" countdown
for q in ["q1", "q2", "q3"]:
    t0 = tl.cue(q, 0) + tl.tim[q]["durs"][0]; t1 = tl.cue(q, 1)
    quiet.append((t0 - .05, t1))

def is_quiet(t):
    return any(a <= t < b for a, b in quiet)

t = 0.0; i = 0
while t < tl.total - 1.0:
    ch = CH[(i // 8) % 4]; step = i % 8
    if not is_quiet(t):
        if step in (0, 4):
            mu.add(pizz(hz(ch[0] - 12)), t, .45)
        if step in (2, 6):
            mu.add(pizz(hz(ch[2] - 12)), t, .3)
        if step in (3, 7):
            mu.add(snap(), t, .05, .3)
        mu.add(shaker(), t, .025, -.3)
        if step in (0, 3, 5) and rng.random() < .7:
            mu.add(glock(hz(MEL[rng.integers(len(MEL))])), t, .05, rng.uniform(-.4, .4))
    t += B / 2; i += 1
mu.add(glock(hz(84), 2), tl.total - 1.6, .12); mu.add(pizz(hz(36), 1), tl.total - 1.6, .5)
for k, (a, b) in enumerate(quiet):
    n = 3
    for j in range(n):
        fx.add(clock(2400 if j < n - 1 else 3000), a + .1 + j * (b - a - .2) / n, .35)
# answers
for q, ans in [("q1", "fact"), ("q2", "myth"), ("q3", "myth")]:
    ta = tl.cue(q, 1)
    fx.add(impact(.5), ta - .02, .3)
    fx.add(chime_up(76) if ans == "fact" else bwomp(), ta + .05, .4 if ans == "fact" else .3)
    fx.add(whoosh(.35, 600, 8000, .8), tl.start[q] - .15, .12)
    fx.add(pop(500), tl.start[q] + .25, .25)  # sticky note slap
# intro: marker squeaks as the title writes
for k in range(5):
    fx.add(band_noise(.12, 2500, 7000) * env(int(.12 * SR), .02, .05), .15 + k * .32, .05)
# doodle pops on key words
for n, ws in [("q1", ["mucus", "cilia", "dust"]), ("q2", ["Dry", "flights", "days"]), ("q3", ["Japan", "home", "ugai"]), ("product", ["salt", "tea", "mint"])]:
    for w in ws:
        fx.add(pop(800 + 200 * rng.random()), tl.word(n, w), .2)
fx.add(water_flow(.9), S["product"] - .2, .12)
fx.add(bell(690, 3), tl.word("cta", "comments"), .2)
save(mu, tl.dir / "music.wav"); save(fx, tl.dir / "sfx.wav", .8)
