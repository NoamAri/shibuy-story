"""Ad 4 sound: ASMR-forward. A slow ambient bed with sparse piano; close, satisfying foley carries the film."""
import sys, numpy as np
from akit import *

tl = TL(sys.argv[1], float(sys.argv[2])); S = tl.start; E = tl.end
mu = Mix(tl.total + 3); fx = Mix(tl.total + 3); rng = np.random.default_rng(12)
CH = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]
bar = 3.2; t = 0; i = 0
while t < tl.total:
    mu.add(pad([hz(n) for n in CH[i % 4]], bar + 1.5, .15), t - .2, .5)
    for k, n in enumerate(CH[i % 4][1:] + [CH[i % 4][1] + 12]):
        if rng.random() < .55:
            mu.add(piano(hz(n + 12), 2.4), t + k * .8 + rng.uniform(0, .1), .12, rng.uniform(-.4, .4))
    t += bar; i += 1
# pour: stream, then rising bubbles as it fills
fx.add(water_flow(2.4, 500, 5000), S["pour"] + .5, .5)
fx.add(bubbles(2.6, 22, 350, 900), S["pour"] + .8, .45)
fx.add(tink(2650, 1.2), S["pour"] + .3, .2)
# salt: crystals tinkling then soft plops
fx.add(crystal(rng, 10, 1.6), S["salt"] + .2, .5)
for k in range(5):
    fx.add(drop(rng.uniform(900, 1500), rng.uniform(380, 600), .15), S["salt"] + 1.0 + k * .28, .3, rng.uniform(-.5, .5))
# tea: swirl + leaf rustle
fx.add(band_noise(2.6, 300, 2500, .4) * (.5 + .5 * np.sin(2 * np.pi * 1.6 * T(2.6))) * env(int(2.6 * SR), .4, .6), S["tea"] + .1, .25)
fx.add(rustle(1.0), S["tea"] + .3, .3)
# mint: crisp leaf + frost shimmer
fx.add(rustle(.6), S["mint"] + .2, .35)
fx.add(crystal(rng, 14, 2.2), S["mint"] + .5, .25)
# count: soft clock tick per number, bubbly gargle under it
cnt0, cnt1 = S["count"] + .4, E["count"] - .6
for k in range(21):
    fx.add(clock(1800 if k < 20 else 2600), cnt0 + k * (cnt1 - cnt0) / 20, .18)
fx.add(gargle(cnt1 - cnt0, 120) * .6, cnt0, .4)
fx.add(tink(2650, 1.5), cnt1 + .05, .3)
# breathe: in, out
fx.add(breath(1.6, True), S["breathe"] + .1, .45)
fx.add(breath(1.9, False), S["breathe"] + 1.8, .35)
# end
fx.add(bell(690, 5), S["end"] + .3, .35)
save(mu, tl.dir / "music.wav", .8); save(fx, tl.dir / "sfx.wav", .9)
