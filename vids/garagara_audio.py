"""Ad 3 sound: playful Japanese pentatonic (koto + taiko + shaker), manga hits, swish / spit / gargle foley."""
import sys, numpy as np
from akit import *

tl = TL(sys.argv[1], float(sys.argv[2])); S = tl.start
mu = Mix(tl.total + 3); fx = Mix(tl.total + 3); rng = np.random.default_rng(8)
BPM = 112; B = 60 / BPM
YO = [62, 64, 67, 69, 71, 74, 76, 79]  # D yo-style pentatonic
ROOT = [38, 38, 43, 45]

def bed(t0, t1, dense=True, g=1.0):
    t = t0; i = 0
    while t < t1 - .02:
        step = i % 8; r = ROOT[(i // 8) % 4]
        if step in (0, 5):
            mu.add(taiko(.7, 60), t, .45 * g)
        if step == 4:
            mu.add(taiko(.4, 140), t, .18 * g, .3)
        if dense:
            mu.add(shaker(), t, .03 * g, -.3)
        if step in (0, 2, 3, 6) and (dense or step == 0):
            mu.add(koto(hz(YO[rng.integers(len(YO))])), t, .14 * g, rng.uniform(-.4, .4))
        if step == 0:
            mu.add(koto(hz(r), 2.0), t, .25 * g)
        t += B / 2; i += 1

# hook: dramatic manga sting
fx.add(impact(1.4), tl.word("hook", "wrong"), .5)
fx.add(whoosh(.5, 500, 9000, .85), tl.word("hook", "wrong") - .45, .2)
mu.add(koto(hz(50), 2.5), tl.word("hook", "wrong"), .4)
bed(S["japan"], tl.end["gara"], dense=True)
bed(S["product"], tl.total - 1.2, dense=True, g=.9)
mu.add(koto(hz(62), 3), tl.total - 1.3, .3); mu.add(koto(hz(74), 3), tl.total - 1.25, .2); mu.add(taiko(1.2, 55), tl.total - 1.3, .5)
# SFX words: a taiko hit on every onomatopoeia
for n in ["buku", "gara"]:
    for k in range(2):
        fx.add(taiko(.6, 90), tl.word(n, n, k), .35)
        fx.add(swish(.7) if n == "buku" else gargle(.7), tl.word(n, n, k), .35)
    fx.add(whoosh(.4, 600, 9000, .8), S[n] - .3, .15)
fx.add(swish(1.4), tl.word("buku", "Swish"), .4)
fx.add(swish(.9), tl.word("buku", "puffed") - .1, .3)
sp = water_flow(.35, 900, 6000) + drop(1300, 400, .15).tolist().__len__() * 0
fx.add(water_flow(.35, 900, 6000), tl.word("buku", "spit"), .35)
fx.add(gargle(2.2), tl.word("gara", "gargle"), .5)
for k in range(5):
    fx.add(clock(2600), tl.word("gara", "15") + k * .3, .2)
fx.add(gargle(1.0), tl.word("gara", "more"), .3)
fx.add(whoosh(.5, 600, 9000, .8), tl.word("japan", "steps") - .2, .1)
for w in ["Sea", "green", "mint"]:
    fx.add(pop(900), tl.word("product", w), .25)
fx.add(crystal(rng, 6, 1.0), S["product"] + .1, .25)
for k, w in enumerate(["buku", "buku", "gara", "gara"]):
    fx.add(taiko(.5, 80 + 10 * k), tl.word("cta", w, k % 2), .35)
fx.add(bell(690, 3), tl.word("cta", "Shibui"), .3)
save(mu, tl.dir / "music.wav"); save(fx, tl.dir / "sfx.wav", .85)
