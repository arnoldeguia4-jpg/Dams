# Synthesized stems for One Percent.
import numpy as np, wave, subprocess, sys
SR = 48000
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'voice.wav']))
N = int(dur * SR) + 1
rng = np.random.default_rng(7)
t_ = lambda d: np.arange(int(d * SR)) / SR

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def lp(x, cut):  # one-pole lowpass
    a = np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y

def lpv(x, cut):  # vectorised-ish lowpass via FFT
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (f / cut) ** 4); return np.fft.irfft(X, len(x))

def hpv(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (cut / np.maximum(f, 1)) ** 4); return np.fft.irfft(X, len(x))

def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += g * x

# ---------------- instruments ----------------
def kick():
    t = t_(0.35); f = 50 + 90 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(len(t), 0.002, 0.12)
def snare():
    n = len(t_(0.22)); x = hpv(rng.standard_normal(n), 1500) * env(n, 0.001, 0.07) * 0.6 + np.sin(2 * np.pi * 190 * t_(0.22)) * env(n, 0.001, 0.05) * 0.5
    return x
def hat():
    n = len(t_(0.06)); return hpv(rng.standard_normal(n), 7000) * env(n, 0.001, 0.015) * 0.35
def pluck(freq, d=0.35):
    t = t_(d); x = np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(4 * np.pi * freq * t) + 0.2 * np.sign(np.sin(2 * np.pi * freq * t)) * 0.3
    return x * env(len(t), 0.003, 0.14)
def brass(freqs, d):
    t = t_(d); x = np.zeros(len(t))
    for fr in freqs:
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t)
        ph = 2 * np.pi * np.cumsum(fr * vib) / SR
        x += sum((1 / k) * np.sin(k * ph) for k in range(1, 7))
    a = np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.08)
    return lpv(x * a, 1800) / len(freqs)
def bell(freq, d=1.2):
    t = t_(d); return (np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 2.76 * t) + 0.25 * np.sin(2 * np.pi * freq * 5.4 * t)) * env(len(t), 0.002, 0.35)

NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N); sfx = np.zeros(N)
def taiko(g=1.0):
    t = t_(0.6); f = 62 + 70 * np.exp(-t * 22); return g * (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.2) + 0.25 * lpv(rng.standard_normal(len(t)), 700) * env(len(t), 0.001, 0.05))
def strings(freqs, d):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * k * (1 + dt) * t + k) / k for f in freqs for k in (1, 2, 3, 4) for dt in (-.003, .003)); return lpv(x * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .06), 2600) / len(freqs) / 2
def ep(freq, d=1.2):
    t = t_(d); return (np.sin(2 * np.pi * freq * t + 0.9 * np.exp(-t * 5) * np.sin(2 * np.pi * freq * 2 * t)) + .3 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 4)) * env(len(t), 0.004, 0.55)
def battle(buf, a, b, bpm, up=0, big=False):
    bt = 60 / bpm; prog = [(38, [50, 57, 62, 65]), (34, [46, 53, 58, 62]), (41, [53, 57, 60, 65]), (36, [48, 55, 60, 64])]; k = 0; t = a
    while t < b - .05:
        root, ch = prog[(k // 8) % 4]; root += up; ch = [c + up for c in ch]; put(buf, strings([NOTE(root)], bt / 2 * .8), t, .55)
        if k % 8 in (0, 3, 6): put(buf, taiko(), t, .9)
        if k % 8 == 4: put(buf, taiko(), t, .6); put(buf, snare(), t, .4)
        if big: put(buf, hat(), t, .5)
        if k % 8 == 0: put(buf, brass([NOTE(c) for c in ch], min(bt * 3.8, max(.2, b - t))), t, .75)
        if big and k % 2 == 0: put(buf, strings([NOTE([74, 77, 81, 77][(k // 2) % 4] + up)], bt * .9), t, .28)
        t += bt / 2; k += 1
    i = int(b * SR); buf[i:] = 0
def groove(buf, a, b, bpm=92, warm=False):
    bt = 60 / bpm; prog = [(41, [57, 60, 64, 67]), (40, [55, 59, 62, 67]), (38, [53, 57, 60, 65]), (43, [53, 59, 62, 65])]; mel = [76, 0, 74, 72, 0, 69, 72, 0, 74, 0, 71, 67, 0, 69, 71, 0]; k = 0; t = a
    while t < b - .05:
        root, ch = prog[(k // 8) % 4]; s = bt * .06 if k % 2 else 0
        if k % 8 in (0, 5): put(buf, kick(), t, .8)
        if k % 8 in (2, 6): put(buf, snare(), t, .38)
        put(buf, hat(), t + s, .32 if k % 2 else .5)
        if k % 8 in (0, 3): [put(buf, ep(NOTE(c), 1.4), t + s, .16) for c in ch]
        if k % 8 in (0, 3, 6): put(buf, ep(NOTE(root), .5), t + s, .5)
        m = mel[k % 16]
        if m and (k // 16) % 2 == (0 if warm else 1): put(buf, bell(NOTE(m), .7), t + s, .09)
        t += bt / 2; k += 1
b1 = np.zeros(N); battle(b1, .1, 8.8, 138); music += b1
i0, L = int(8.35 * SR), int(.45 * SR); seg = music[i0:i0 + 2 * L].copy(); pos = np.cumsum(np.linspace(1, 0, L)); music[i0:i0 + L] = np.interp(pos, np.arange(len(seg)), seg); music[i0 + L:] = 0
for a, b, w in ((9.2, 24.8, False), (26.6, 34.5, True), (45.6, 51.1, False)): x = np.zeros(N); groove(x, a, b, 92, w); x[int(b * SR):] = 0; music += x
x = np.zeros(N); battle(x, 34.5, 36.95, 150); music += x
def pad(ch, a, d, g=.5): t = t_(d); put(music, sum(np.sin(2 * np.pi * NOTE(c) * (1 + e) * t + c) for c in ch for e in (-.002, .002)) / len(ch) / 2 * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .5), a, g)
pad((57, 64, 69), 24.8, 1.8, .4); pad((50, 57, 62, 66), 37.0, 2.4); pad((48, 55, 60, 64), 39.0, 1.6); pad((46, 53, 58, 62), 40.2, 1.6); pad((44, 51, 56, 60), 41.4, 1.6); pad((38, 50, 57, 64), 42.5, 3.1, .7)
for q in range(26): put(music, bell(NOTE([74, 78, 81, 86, 81, 78][q % 6] - 2 * (q // 7)), .8), 38.95 + q * .245, .13)
pad((38, 45), 51.1, 3.4, .6); x = np.zeros(N); battle(x, 54.5, 58.4, 150, 0, True); music += x
put(music, brass([NOTE(m) for m in (38, 45, 50, 57)], 1.0), 58.53, 1.0)
x = np.zeros(N); groove(x, 61.2, 73.6, 92, True); music += x; [put(music, ep(NOTE(m), 1.6), 73.62 + i * .04, .3) for i, m in enumerate((41, 57, 60, 64, 67, 72))]

def nz(d, cut, dec, a=.002): n = len(t_(d)); return lpv(rng.standard_normal(n), cut) * env(n, a, dec)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def whoosh(d=.45, c=1100): n = len(t_(d)); return norm(lpv(hpv(rng.standard_normal(n), 250), c) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2)
def thud(): return norm(taiko() + nz(.6, 500, .12))
def boom(d=2.2): t = t_(d); return norm(1.3 * np.sin(2 * np.pi * np.cumsum(34 + 60 * np.exp(-t * 9)) / SR) * env(len(t), .002, .55) + 3 * nz(d, 420, .5) + .8 * nz(d, 2600, .10))
def rub(d=1.2, n=18): x = np.zeros(int((d + .4) * SR)); [put(x, nz(.18, 500 + 1500 * rng.random(), .035), d * rng.random() ** 1.3, .4 + rng.random()) for _ in range(n)]; return norm(x)
def step(): return norm(nz(.12, 1300, .03))
def popp(f=520): t = t_(.12); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * t / .12)) / SR) * env(len(t), .002, .04)
def creak(d=.8): t = t_(d); return norm(np.sign(np.sin(2 * np.pi * np.cumsum(24 + 12 * np.sin(t * 9)) / SR)) * lpv(rng.standard_normal(len(t)), 900) * np.sin(np.pi * t / d))
def laugh(): x = np.zeros(int(1.2 * SR)); [put(x, np.sin(2 * np.pi * np.cumsum(np.linspace(f, f * .75, int(.09 * SR))) / SR) * np.hanning(int(.09 * SR)), k * .125 + o, .5) for f, o in ((520, 0), (690, .04), (410, .07)) for k in range(8)]; return norm(x)
def swish(): return whoosh(.22, 3500)
def growl(d=1.5): t = t_(d); return norm(lpv(np.sign(np.sin(2 * np.pi * np.cumsum(46 + 9 * np.sin(t * 5) + 10 * t) / SR)) * (1 + .6 * rng.standard_normal(len(t))), 520) * np.sin(np.pi * t / d) ** .6)
def tick(f=2600): return norm(bell(f, .10) * .5 + nz(.10, 5000, .008))
def chomp(): x = np.zeros(int(.7 * SR)); put(x, thud(), 0); put(x, nz(.2, 4500, .02), 0, 1.5); put(x, tick(900), .01, .8); return norm(x)
def shrink(): t = t_(.38); return np.sin(2 * np.pi * np.cumsum(1300 * np.exp(-t * 5.5) + 160) / SR) * env(len(t), .003, .16)
def splash(): return norm(hpv(nz(.5, 3500, .11), 500) + .7 * popp(260).sum() * 0 + np.pad(popp(300), (0, len(t_(.5)) - len(t_(.12)))) * .5)
def ding(): return norm(bell(1568, 1.6) + .7 * bell(2093, 1.6))
def crunch(): x = np.zeros(int(.35 * SR)); [put(x, nz(.05, 3800, .012), .3 * rng.random(), .5 + rng.random()) for _ in range(9)]; return norm(x)
def boing(): t = t_(.5); return norm(np.sin(2 * np.pi * np.cumsum(240 + 120 * np.sin(t * 38) * np.exp(-t * 5)) / SR) * env(len(t), .004, .16))
E_ = [(.4, creak(1.6), .5), (.6, rub(1.4), .35), (2.5, growl(1.8), .8), (5.0, creak(1.4), .3), (7.5, whoosh(1.3, 900), .9), (7.5, growl(1.2), .5), (8.78, popp(300), .5)]
E_ += [(8.9 + i * .22, step(), .22) for i in range(6)]
for t0 in (13.85, 14.7, 17.4, 28.35, 45.7): E_ += [(t0 - .2, whoosh(.25, 1200), .35), (t0, thud(), .8), (t0 + .05, rub(.3, 5), .3)]
for t0 in (19.7, 26.6, 29.4): E_ += [(t0 - .2, swish(), .5), (t0 + .04, popp(420), .45), (t0 + .05, rub(.25, 4), .25)]
E_ += [(17.5 + i * .12, tick(), .25) for i in range(4)] + [(18.02, ding(), .7), (18.04, shrink(), .9)]
E_ += [(21.0, creak(.7), .2), (22.3, popp(500), .4), (23.15, crunch(), .7), (23.5, whoosh(.4, 1800), .25), (23.93, popp(900), .45), (24.1, tick(1300), .2), (24.9, bell(1760, .8) * .5, .35)]
E_ += [(32.4 + i * .365, step(), .3) for i in range(6)] + [(34.5 + i * .28, step(), .4) for i in range(6)] + [(34.45 + a, splash(), g) for a, g in ((.1, .8), (.45, .9), (.75, .8), (1.1, .7), (1.35, .8), (1.7, .7), (1.9, .6), (1.82, 1.1))] + [(36.1, nz(1.0, 2500, .5), .1)]
for i, t0 in enumerate((38.9, 40.1, 41.3, 42.5)): E_ += [(t0 - .15, swish(), .55), (t0, shrink(), .55)]
E_ += [(40.4, boing(), .35), (42.6, whoosh(2.4, 700), .3), (45.25, swish(), .5), (48.5, popp(520), .3), (50.0, swish(), .35)] + [(51.2 + i * .4, tick(), .35) for i in range(4)] + [(53.9, popp(700), .35)]
E_ += [(54.5, growl(1.2), .8), (54.5, whoosh(1.1, 700), .5)] + [(55.77 + i * .4, tick(), .95) for i in range(3)] + [(56.95, tick(), .5), (57.0, growl(.9), .6), (57.95, tick(), .8), (58.11, ding(), 1.0), (58.42, whoosh(.14, 4000), 1.0), (58.535, boom(1.8), 1.2), (58.535, chomp(), 1.4), (58.55, shrink(), .9), (58.7, rub(.8, 20), .5)]
E_ += [(59.5 + i * .35, tick(1100), .3) for i in range(2)] + [(60.0, boing(), .5), (61.1, whoosh(.8, 1000), .4), (62.2, popp(620), .35)] + [(63.0 + i * .30, thud(), .7 - .06 * i) for i in range(8)] + [(65.35 + i * .3, thud(), .3 - .05 * i) for i in range(5)]
E_ += [(66.2, swish(), .3), (67.75, crunch(), .8), (68.3, creak(.7), .3), (69.15, crunch(), .7), (69.35, popp(480), .4)] + [(69.9 + i * .7, crunch(), .16) for i in range(6)] + [(73.12, popp(560), .5)]
for at, x, g in E_: put(sfx, x, at, g)
fo = int(.8 * SR); music[-fo:] *= np.linspace(1, 0, fo)
def save(p, x):
    x = x / np.abs(x).max() * .9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('out/music.wav', music); save('out/sfx.wav', sfx)
