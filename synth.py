"""Small synthesis kit shared by the ad's music and sound design. Everything is generated: no samples, no licensing."""
import numpy as np

SR = 48000
_rng = np.random.default_rng(11)


def band_noise(dur, lo, hi, tilt=0.0, rng=_rng):
    n = max(1, int(dur * SR)); x = rng.standard_normal(n)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR) + 1
    m = 1 / (1 + (lo / f) ** 4) / (1 + (f / hi) ** 4) * f ** (-tilt)
    y = np.fft.irfft(X * m, n)
    return y / (np.abs(y).max() + 1e-9)


def env(n, a, r, shape=1.0):
    t = np.arange(n) / SR; d = n / SR
    e = np.minimum(1, t / max(a, 1e-3)) * np.minimum(1, (d - t) / max(r, 1e-3))
    return np.clip(e, 0, 1) ** shape


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def bell(f0=690, dur=6.0, rng=_rng):
    t = np.arange(int(dur * SR)) / SR; s = np.zeros_like(t)
    for ratio, amp, dec in [(1, 1, 5.0), (2.01, .42, 3.4), (2.76, .33, 2.4), (4.07, .18, 1.4), (5.43, .1, .9)]:
        s += amp * np.sin(2 * np.pi * f0 * ratio * t + rng.random() * 6) * np.exp(-t / dec)
    s *= (1 + .15 * np.sin(2 * np.pi * .8 * t)) * np.minimum(1, t / .004)
    return s / np.abs(s).max()


def tink(f0=2650, dur=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, .3), (2.31, .4, .18), (3.9, .2, .09)])
    return s * np.minimum(1, t / .002) / 1.6


def drop(f1=1500, f2=520, dur=.16):
    t = np.arange(int(dur * SR)) / SR
    f = f2 + (f1 - f2) * np.exp(-t / .018)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .035) * np.minimum(1, t / .002)


def bubbles(dur, rate=18, lo=400, hi=1000, rng=_rng):
    s = np.zeros(int(dur * SR))
    for _ in range(int(dur * rate)):
        d = drop(rng.uniform(lo, hi) * 1.6, rng.uniform(lo, hi) * .7, .09) * rng.uniform(.3, 1)
        i = int(rng.uniform(0, max(.01, dur - .1)) * SR); s[i:i + len(d)] += d[:len(s) - i]
    return s * env(len(s), .15, .3) / 2.5


def water_flow(dur, lo=700, hi=5200):
    n = int(dur * SR)
    return band_noise(dur, lo, hi, .3) * (1 + .5 * band_noise(dur, 4, 18)) * env(n, .15, .35)


def whoosh(dur=.55, lo=300, hi=6000, rise=.65):
    n = int(dur * SR); t = np.arange(n) / SR
    e = np.where(t < dur * rise, (t / (dur * rise)) ** 2, np.exp(-(t - dur * rise) / (dur * (1 - rise) / 3)))
    return band_noise(dur, lo, hi, .5) * e


def pluck(f, dur=1.6, bright=1.0):
    t = np.arange(int(dur * SR)) / SR; s = np.zeros_like(t)
    for k, (amp, tau) in enumerate([(1.0, 1.4), (.5 * bright, .8), (.28 * bright, .45), (.15 * bright, .28), (.08 * bright, .18)], start=1):
        s += amp * np.sin(2 * np.pi * f * k * t * (1 + .0007 * k)) * np.exp(-t / tau)
    return s * np.minimum(1, t / .003)


def kick(dur=.45, soft=1.0):
    t = np.arange(int(dur * SR)) / SR
    f = 48 + 70 * np.exp(-t / .03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (.16 * soft)) * np.minimum(1, t / .002)


def shaker(dur=.07):
    n = int(dur * SR); t = np.arange(n) / SR
    return band_noise(dur, 5000, 14000) * np.exp(-t / .018) * np.minimum(1, t / .004)


class Mix:
    def __init__(self, seconds):
        self.N = int(seconds * SR); self.out = np.zeros((self.N, 2))

    def add(self, sig, t0, gain=1.0, pan=0.0):
        i = int(t0 * SR)
        if i >= self.N or i + len(sig) <= 0:
            return
        j = max(0, -i); sig = sig[j:]; i = max(0, i); k = min(len(sig), self.N - i)
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        self.out[i:i + k, 0] += sig[:k] * gain * l * 1.414
        self.out[i:i + k, 1] += sig[:k] * gain * r * 1.414

    def add_moving(self, sig, t0, gain, p0, p1):
        i = int(t0 * SR); k = min(len(sig), self.N - i)
        pan = np.linspace(p0, p1, k)
        self.out[i:i + k, 0] += sig[:k] * gain * np.cos((pan + 1) * np.pi / 4) * 1.414
        self.out[i:i + k, 1] += sig[:k] * gain * np.sin((pan + 1) * np.pi / 4) * 1.414
