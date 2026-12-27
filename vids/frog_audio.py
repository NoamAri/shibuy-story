"""Blender cartoon reel "The Frog": bouncy pizzicato + marimba score, cartoon foley locked to the Blender animation.
Animation beats here mirror blender/frog_reel.py (24 fps frames, converted to seconds)."""
import sys, numpy as np
from akit import *

tl = TL(sys.argv[1], float(sys.argv[2])); S = tl.start
mu = Mix(tl.total + 3); fx = Mix(tl.total + 3); rng = np.random.default_rng(11)
fr = lambda n: n / 24.0  # blender frames -> seconds


def croak(f0=170, dur=.13, rasp=36):
    t = T(dur); f = f0 * (1 + .3 * t / dur); ph = 2 * np.pi * np.cumsum(f) / SR; s = np.zeros_like(t)
    for k in range(1, 14):
        fk = k * f0; w = np.exp(-((fk - 750) / 330) ** 2) + .35 * np.exp(-((fk - 1700) / 500) ** 2) + .25 / k
        s += w * np.sin(k * ph)
    am = .5 + .5 * (np.sin(2 * np.pi * rasp * t) > -.3)
    return s * am * env(len(t), .008, .045)


def ribbit(hi=1.0):
    out = np.zeros(int(.4 * SR)); a = croak(150 * hi, .11); b = croak(185 * hi, .16)
    out[:len(a)] += a; j = int(.16 * SR); out[j:j + len(b)] += b
    return out


def boing(dur=.32, up=True):
    t = T(dur); base = (170 + 380 * (t / dur)) if up else (520 - 300 * (t / dur))
    f = base * (1 + .06 * np.sin(2 * np.pi * 17 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * .5)) * np.minimum(1, t / .003)


def thud():
    t = T(.18)
    return lay(np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-t / .02)) / SR) * np.exp(-t / .05), band_noise(.18, 150, 1200)[:len(t)] * np.exp(-t / .02) * .4)


def lay(*parts):
    n = max(len(p) for p in parts); o = np.zeros(n)
    for p in parts:
        o[:len(p)] += p
    return o


def clink(f=2100):
    return lay(tink(f, .5) * .8, pop(1200, .05) * .3)


def wind(dur):
    t = T(dur)
    return band_noise(dur, 250, 2200, .5) * (.55 + .45 * np.sin(2 * np.pi * .9 * t + 1)) * env(len(t), .35, .6)


def squish():
    t = T(.16)
    return lay(band_noise(.16, 500, 3200, .3)[:len(t)] * np.exp(-t / .04) * (1 + np.sin(2 * np.pi * 40 * t)) * .6, pop(260, .1) * .5)


def splash():
    t = T(.7)
    s = band_noise(.7, 400, 7500, .3) * np.exp(-t / .12)
    for _ in range(7):
        d = drop(rng.uniform(900, 1700), rng.uniform(380, 600)); i = int(rng.uniform(.03, .4) * SR); s[i:i + len(d)] += d * .35
    return s


# ---------------- score: C major bounce, a sleepy dip in the evening, calm for the ritual, bounce back for the frog
BPM = 112; B = 60 / BPM
PROG = [(48, [60, 64, 67]), (53, [60, 65, 69]), (55, [59, 62, 67]), (48, [60, 64, 67])]
MEL = [72, 74, 76, 79, 76, 74, 72, 67]


def bounce(t0, t1, g=1.0, mel=True):
    t = t0; i = 0
    while t < t1 - .02:
        bar = (i // 8) % 4; step = i % 8; root, ch = PROG[bar]
        if step in (0, 4):
            mu.add(pizz(hz(root), .5), t, .4 * g)
        if step in (2, 6):
            for n in ch:
                mu.add(marimba(hz(n), .45), t, .1 * g, rng.uniform(-.3, .3))
        if step in (1, 3, 5, 7):
            mu.add(shaker(), t, .025 * g, .35)
        if mel and step in (0, 3, 6) and rng.random() < .7:
            mu.add(glock(hz(MEL[(i // 3) % len(MEL)]), .6), t, .07 * g, -.2)
        t += B / 2; i += 1


def sleepy(t0, t1, g=1.0):
    t = t0; k = 0
    for root, ch in [(45, [57, 60, 64]), (41, [57, 60, 65])]:
        if t >= t1:
            break
        mu.add(pad([hz(n) for n in ch], min(2.2, t1 - t) + .6, .15), t, .16 * g)
        mu.add(pizz(hz(root), .8), t, .3 * g)
        t += 1.6; k += 1


def calm(t0, t1, g=1.0):
    t = t0; notes = [64, 67, 72, 71, 67, 64, 62, 67]; i = 0
    mu.add(pad([hz(n) for n in (48, 55, 64)], t1 - t0 + .8, .2), t0, .12 * g)
    while t < t1 - .1:
        mu.add(koto(hz(notes[i % len(notes)]), 1.4), t, .12 * g, rng.uniform(-.3, .3)); t += B; i += 1


bounce(0, S["evening"], .95)
sleepy(S["evening"], S["japan"], .9)
calm(S["japan"], S["frog"], .9)
bounce(S["frog"] + fr(14), tl.total - 1.0, 1.0)
mu.add(pizz(hz(48), 1.2), tl.total - 1.0, .45); mu.add(glock(hz(72), 1.6), tl.total - 1.0, .12); mu.add(glock(hz(79), 1.6), tl.total - .9, .1)

# ---------------- foley
# hook: typing, then the ribbit
for k in range(int(.62 / (4 / 24))):
    fx.add(tick(), k * 4 / 24 + .02, .18, rng.uniform(-.3, .3))
fx.add(ribbit(), .75 + .02, .7)
fx.add(ribbit(1.06), 1.45, .45, .25)
fx.add(boing(.25), 1.45, .18, .25)
fx.add(boing(.22), tl.word("hook", "did") + .02, .15, .2)
# day: typing under the lines, coffee clinks, frog hops, the cold air con, the endless call
for k in range(int(4.5 / (4 / 24))):
    fx.add(tick(), S["day"] + k * 4 / 24, .09, rng.uniform(-.3, .3))
for i, w in enumerate(["coffee", "number", "three"]):
    fx.add(clink(1900 + 220 * i), tl.word("day", w) + fr(3), .3, -.3)
for w in ["three", "con", "call"]:
    t0 = tl.word("day", w) + fr(2)
    fx.add(boing(.3), t0, .2, .1); fx.add(thud(), t0 + fr(12), .25, .1)
a0 = tl.word("day", "freezing") - fr(4); a1 = tl.cue("day", 2)
fx.add(wind(a1 - a0 + .6), a0, .32, .2)
fx.add(whoosh(.6, 800, 7000, .5), a0, .14)
for k in range(5):
    fx.add(tick(), a0 + .1 + k * .19, .06)
fx.add(pop(600), tl.word("day", "two-hour"), .25)
for k in range(14):
    fx.add(clock(2400 if k % 2 else 2000), tl.cue("day", 2) + .35 + k * .13, .1, .3)
# evening: home, the frog unpacks
fx.add(whoosh(.5, 300, 4000, .7), S["evening"] - .3, .14)
fx.add(thud(), tl.word("evening", "moved") + fr(4), .35, .2)
fx.add(pop(500), tl.word("evening", "moved") + fr(2), .2, .2)
fx.add(boing(.22, False), tl.word("evening", "in") + .02, .15, .2)
# japan: two pump presses and the pour
pj = tl.word("japan", "Japan")
for k in range(2):
    fx.add(squish(), pj + fr(k * 9 + 3), .4, .3)
fx.add(water_flow(fr(20), 900, 6500), pj + fr(3), .28, .25)
fx.add(bubbles(.6, 22, 500, 1300), pj + fr(8), .2, .25)
# gargle
gg = S["gargle"]
fx.add(clink(1500), gg + fr(8), .2, .2)
g0 = gg + fr(30); g1 = S["ingredients"] + 3.9
fx.add(gargle(g1 - g0 + .2), g0, .55)
for w in ["salt", "tea", "mint"]:
    fx.add(pop(850), tl.word("ingredients", w), .25)
    fx.add(glock(hz(84), .5), tl.word("ingredients", w) + .02, .06)
fx.add(crystal(rng, 6, 1.0), tl.word("ingredients", "salt") + .05, .18)
for k in range(6):
    fx.add(clock(2200), tl.word("ingredients", "20") + k * .25, .1)
# frog: the question sting, the hop into the sink, the tap, the shower cap, a happy ribbit
mu.add(pizz(hz(67), .4), tl.word("frog", "frog") + .1, .3); mu.add(pizz(hz(71), .5), tl.word("frog", "frog") + .32, .3)
fl = tl.word("frog", "Turns")
fx.add(boing(.32), fl + fr(2), .22, -.2)
fx.add(splash(), fl + fr(15), .4, -.3)
fx.add(water_flow(tl.total - fl - fr(8), 1100, 7000), fl + fr(8), .12, -.35)
fx.add(pop(950), tl.word("frog", "loved") + fr(3), .25, -.3)
for k in range(6):
    fx.add(pop(rng.uniform(700, 1300), .07), tl.word("frog", "shower") + k * fr(2), .12, -.3)
fx.add(ribbit(1.15), S["frog"] + 3.0, .4, -.3)
# cta
fx.add(bell(690, 3), tl.word("cta", "Shibui"), .28)
fx.add(ribbit(1.2), tl.total - .9, .35, -.3)
save(mu, tl.dir / "music.wav"); save(fx, tl.dir / "sfx.wav", .85)
