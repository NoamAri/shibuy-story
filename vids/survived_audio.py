"""Ad 1 sound: punchy 122 BPM beat, a stab on every cut, printer + stamp for the receipt, warm groove for the product."""
import sys, numpy as np
from akit import *

tl = TL(sys.argv[1], float(sys.argv[2])); S = tl.start
mu = Mix(tl.total + 3); fx = Mix(tl.total + 3); rng = np.random.default_rng(3)
BPM = 122; B = 60 / BPM
# A minor - F - C - G
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
cut_scenes = ["coffee", "ac", "meeting", "commute", "gym", "dinner"]

def groove(t0, t1, ci0=0, full=True, gain=1.0):
    t = t0; i = 0
    while t < t1 - .02:
        ch = CH[(ci0 + i // 8) % 4]; step = i % 8
        if step in (0, 4) or (full and step == 6 and i % 16 == 14):
            mu.add(kick(.4), t, .55 * gain)
        if step in (2, 6):
            mu.add(clap(), t, .18 * gain, .1)
        mu.add(hat(i % 4 == 3), t, (.05 if i % 2 else .03) * gain, -.3)
        if step in (0, 3, 6):
            mu.add(sub(hz(ch[0] - 24), B * .9), t, .35 * gain)
        if full and step in (1, 5):
            mu.add(saw_stab([hz(n) for n in ch], .2, 2200), t + B / 2, .07 * gain, .2)
        t += B / 2; i += 1

# open: riser into the first cut, a hit on each title word
mu.add(pad([hz(n) for n in CH[0]], S["coffee"] + .2, .2), 0, .25)
mu.add(riser(S["coffee"] - .1), 0, .25)
for w in ["Things", "throat", "survived", "today"]:
    fx.add(impact(.6), tl.word("open", w), .22)
# the list: groove from the first cut to the end of dinner, a stab on every cut
groove(S["coffee"], tl.end["dinner"])
for n in cut_scenes:
    mu.add(saw_stab([hz(x + 12) for x in CH[cut_scenes.index(n) % 4]], .35, 3000), S[n], .12)
    fx.add(whoosh(.28, 800, 9000, .8), S[n] - .2, .12, .3 if cut_scenes.index(n) % 2 else -.3)
for k in range(3):
    fx.add(pop(600 + 120 * k), S["coffee"] + .1 + k * .22, .35)
fx.add(whoosh(1.4, 400, 7000, .3), S["ac"] + .05, .18, -.6)
for k in range(10):
    fx.add(pop(1200 + 300 * rng.random(), .05), tl.word("meeting", "talking") - .4 + k * .09, .12, rng.uniform(-.5, .5))
fx.add(whoosh(.9, 150, 3000, .5), S["commute"] + .1, .3, -.8)
fx.add(tink(900, .6), tl.word("gym", "gym"), .25); fx.add(tink(760, .6), tl.word("gym", "gym") + .3, .2)
fx.add(band_noise(1.1, 300, 4000, .3) * env(int(1.1 * SR), .1, .4), tl.word("dinner", "loud") - .1, .1)
fx.add(tink(3100, 1), tl.word("dinner", "dinner"), .2)
# receipt: music drops to a filtered pad, thermal printer rattle while it prints
mu.add(pad([hz(n) for n in CH[2]], tl.end["receipt"] - S["receipt"] + .5, .1), S["receipt"] - .1, .35)
pr = band_noise(1.6, 1500, 6000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 55 * T(1.6)))) * env(int(1.6 * SR), .02, .1)
fx.add(pr, S["receipt"] + .1, .12)
fx.add(glock(hz(84)), tl.word("receipt", "word"), .25)
# give: stamp
mu.add(pad([hz(n) for n in CH[3]], tl.end["give"] - S["give"] + .3, .1), S["give"], .3)
fx.add(impact(1.0), tl.word("give", "20"), .55); fx.add(clap(), tl.word("give", "20"), .25)
# product: warm major groove, water swoosh in
fx.add(water_flow(1.2), S["product"] - .3, .2)
groove(S["product"], tl.end["product"], 2, full=True, gain=.8)
for w in ["salt", "tea", "mint"]:
    fx.add(pop(900), tl.word("product", w), .25)
# cta: final hit + bell, then a pad tail
fx.add(bell(690, 4), tl.word("cta", "Shibui"), .3)
mu.add(saw_stab([hz(n + 12) for n in CH[0]], .6, 2000), S["cta"], .12)
mu.add(pad([hz(n) for n in [57, 60, 64, 69]], tl.total - S["cta"] + 1, .15), S["cta"], .4)
mu.add(kick(.6), S["cta"], .5)
save(mu, tl.dir / "music.wav"); save(fx, tl.dir / "sfx.wav", .8)
