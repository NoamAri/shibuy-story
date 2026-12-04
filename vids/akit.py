"""Shared timeline + instruments for the vids/ ads (all synthesized, no samples)."""
import json, math, sys, pathlib
import numpy as np, soundfile as sf
sys.path.insert(0, str(pathlib.Path(__file__).parent.parent))
from synth import SR, Mix, env, hz, pluck, kick, shaker, band_noise, bell, tink, drop, bubbles, water_flow, whoosh  # noqa

FPS = 30


class TL:
    """scene starts/ends (seconds, frame-rounded like the Remotion timeline) and spoken-word times"""
    def __init__(self, out_dir, end_hold):
        d = pathlib.Path(out_dir)
        self.tim = json.load(open(d / "timings.json")); self.words = json.load(open(d / "words.json"))
        self.order = list(self.tim.keys())
        lens = [math.ceil((self.tim[n]["duration"] + (end_hold if n == self.order[-1] else 0)) * FPS) / FPS for n in self.order]
        st = np.concatenate([[0], np.cumsum(lens)[:-1]])
        self.start = dict(zip(self.order, st)); self.end = {n: st[i] + lens[i] for i, n in enumerate(self.order)}
        self.total = float(sum(lens)); self.dir = d

    def cue(self, n, i=0):
        return self.start[n] + self.tim[n]["cues"][i]

    def word(self, n, w, k=0):
        hits = [x for x in self.words[n] if x["w"].strip(".,!?").lower() == w.lower()]
        return self.start[n] + hits[min(k, len(hits) - 1)]["t"]


def save(m, path, peak=.9):
    o = m.out / (np.abs(m.out).max() + 1e-9) * peak
    sf.write(path, o, SR)


def T(dur):
    return np.arange(int(dur * SR)) / SR


def marimba(f, dur=.7, g=1.0):
    t = T(dur)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / .35) + .35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / .05) + .15 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t / .02)
    return s * np.minimum(1, t / .002) * g


def clap():
    t = T(.25); s = np.zeros_like(t)
    for k, o in enumerate([0, .011, .022]):
        i = int(o * SR); s[i:] += band_noise(.25, 900, 6000)[: len(s) - i] * np.exp(-(t[: len(s) - i]) / (.012 if k < 2 else .07))
    return s / np.abs(s).max()


def snap():
    t = T(.12)
    return band_noise(.12, 1200, 7000) * np.exp(-t / .025)


def hat(open_=False):
    d = .25 if open_ else .05; t = T(d)
    return band_noise(d, 7000, 16000) * np.exp(-t / (.08 if open_ else .012))


def sub(f, dur):
    t = T(dur)
    s = np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 2 * f * t)
    return s * env(len(t), .005, .08)


def saw_stab(fs, dur=.35, cutoff=2500):
    t = T(dur); s = np.zeros_like(t)
    for f in fs:
        for k in range(1, 12):
            if f * k > cutoff * 2.5:
                break
            s += np.sin(2 * np.pi * f * k * t * (1 + .002 * ((k % 3) - 1))) / k * np.exp(-t * k * 6 / (cutoff / 1000))
    return s * env(len(t), .004, .12) / len(fs)


def pad(fs, dur, bright=.3):
    t = T(dur); s = np.zeros_like(t)
    for f in fs:
        for det in (-.003, .003):
            s += np.sin(2 * np.pi * f * (1 + det) * t) + bright * np.sin(2 * np.pi * 2 * f * (1 + det) * t)
    return s * env(len(t), min(.8, dur / 3), min(1.2, dur / 3)) / (2 * len(fs))


def piano(f, dur=2.5, g=1.0):
    t = T(dur); s = np.zeros_like(t)
    for k, (a, d) in enumerate([(1, 1.6), (.45, .9), (.22, .5), (.1, .3), (.05, .2)], 1):
        s += a * np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t / d)
    return s * np.minimum(1, t / .004) * g / 1.6


def pizz(f, dur=.45):
    t = T(dur); s = np.zeros_like(t)
    for k, a in enumerate([1, .5, .3, .2, .1], 1):
        s += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (.18 / k ** .5))
    return s * np.minimum(1, t / .002)


def glock(f, dur=1.2):
    t = T(dur)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / .5) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .15)) * np.minimum(1, t / .001)


def koto(f, dur=1.6):
    t = T(dur); s = np.zeros_like(t)
    bend = 1 + .012 * np.exp(-t / .05)
    for k, (a, d) in enumerate([(1, .9), (.7, .5), (.45, .3), (.3, .2), (.2, .12), (.12, .08)], 1):
        s += a * np.sin(2 * np.pi * f * k * np.cumsum(bend) / SR) * np.exp(-t / d)
    return s * np.minimum(1, t / .001) / 2


def taiko(dur=.9, f0=70):
    t = T(dur)
    f = f0 + 60 * np.exp(-t / .04)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .28)
    skin = band_noise(dur, 200, 2500) * np.exp(-t / .03) * .5
    return (body + skin) * np.minimum(1, t / .001)


def riser(dur=1.0):
    t = T(dur); e = (t / dur) ** 2
    return band_noise(dur, 400, 9000, .2) * e * .7 + np.sin(2 * np.pi * np.cumsum(300 + 1200 * e) / SR) * e * .15


def impact(dur=1.2):
    t = T(dur)
    return np.sin(2 * np.pi * np.cumsum(40 + 80 * np.exp(-t / .05)) / SR) * np.exp(-t / .35) + band_noise(dur, 60, 3000, .6) * np.exp(-t / .12) * .6


def pop(f=700, dur=.09):
    t = T(dur)
    return np.sin(2 * np.pi * (f + 900 * np.exp(-t / .012)) * t) * np.exp(-t / .03) * np.minimum(1, t / .001)


def tick():
    t = T(.03)
    return band_noise(.03, 2500, 9000) * np.exp(-t / .006)


def clock(f=2200):
    t = T(.06)
    return (np.sin(2 * np.pi * f * t) * .6 + band_noise(.06, 1500, 8000) * .5) * np.exp(-t / .01)


def chime_up(base=72):
    out = np.zeros(int(1.4 * SR))
    for i, n in enumerate([base, base + 4, base + 7, base + 12]):
        g = glock(hz(n), 1.0); j = int(i * .07 * SR); out[j:j + len(g)] += g[: len(out) - j] * .7
    return out


def bwomp():
    t = T(.55); f = 330 * np.exp(-t / .4) + 90
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    return s * env(len(t), .01, .15) * (1 + .3 * np.sin(2 * np.pi * 9 * t)) / 1.3


def gargle(dur=1.5, f=110):
    """low wet bubbling, amplitude-modulated like a throat gargle"""
    t = T(dur)
    am = (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t + 3 * np.sin(2 * np.pi * 2.3 * t))) ** 2
    s = band_noise(dur, f * 2, f * 18, .4) * am + bubbles(dur, 40, 180, 600) * 2.5
    return s * env(len(t), .08, .2)


def swish(dur=1.0):
    t = T(dur)
    sl = np.sin(2 * np.pi * 2.2 * t) ** 2
    return (band_noise(dur, 300, 3500, .3) * (.4 + .6 * sl) + bubbles(dur, 26, 300, 900) * 2) * env(len(t), .06, .15)


def breath(dur=1.6, inhale=True):
    t = T(dur); x = t / dur
    e = np.sin(np.pi * x) ** 1.5
    return band_noise(dur, 500 if inhale else 300, 4500 if inhale else 2600, .4) * e


def crystal(rng, n=8, dur=1.0):
    s = np.zeros(int(dur * SR))
    for _ in range(n):
        g = tink(rng.uniform(3200, 6500), .5) * rng.uniform(.2, .6)
        i = int(rng.uniform(0, dur - .3) * SR); s[i:i + len(g)] += g[: len(s) - i]
    return s


def rustle(dur=.8):
    t = T(dur)
    return band_noise(dur, 1500, 9000, .2) * (band_noise(dur, 6, 30) ** 2) * env(len(t), .05, .3) * 2
