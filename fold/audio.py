# Synthesized stems for Fold a Paper 42 Times.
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
b1 = np.zeros(N); battle(b1, .1, 8.3, 138); music += b1
i0, L = int(7.85 * SR), int(.45 * SR); seg = music[i0:i0 + 2 * L].copy(); pos = np.cumsum(np.linspace(1, 0, L)); music[i0:i0 + L] = np.interp(pos, np.arange(len(seg)), seg); music[i0 + L:] = 0
for a, b, w in ((8.7, 20.3, False), (20.4, 30.2, True), (39.15, 49.1, False)): x = np.zeros(N); groove(x, a, b, 92, w); x[int(b * SR):] = 0; music += x
x = np.zeros(N); battle(x, 30.3, 34.2, 150); music += x
def pad(ch, a, d, g=.5): t = t_(d); put(music, sum(np.sin(2 * np.pi * NOTE(c) * (1 + e) * t + c) for c in ch for e in (-.002, .002)) / len(ch) / 2 * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .5), a, g)
pad((50, 57, 62, 66), 34.2, 3.0); pad((57, 64, 69), 37.1, 2.1, .4); pad((38, 45), 49.1, 4.6, .6)
for q in range(11): put(music, bell(NOTE([74, 78, 81, 86, 81, 78][q % 6]), .8), 34.7 + q * .245, .13)
x = np.zeros(N); battle(x, 53.7, 58.4, 150, 0, True); music += x
put(music, brass([NOTE(m) for m in (38, 45, 50, 57)], 1.0), 58.44, 1.0)
for q in range(8): put(music, bell(NOTE([74, 78, 81, 86][q % 4]), .8), 61.1 + q * .2, .13)
x = np.zeros(N); groove(x, 62.0, 71.6, 92, True); music += x; [put(music, ep(NOTE(m), 1.6), 71.62 + i * .04, .3) for i, m in enumerate((41, 57, 60, 64, 67, 72))]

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
def paper(): return norm(hpv(nz(.32, 6000, .07, .02), 900))
def grow(): t = t_(.35); return np.sin(2 * np.pi * np.cumsum(170 + 620 * (t / .35) ** 2) / SR) * np.minimum(1, t / .01) * np.minimum(1, (.35 - t) / .08)
E_ = [(.2, whoosh(2.2, 700), .5), (2.3, whoosh(2.1, 1000), .7), (4.4, whoosh(1.9, 700), .4), (6.3, whoosh(1.7, 1200), .7), (8.15, popp(300), .5), (8.35, whoosh(.6, 1400), .5), (10.45, popp(520), .3)]
E_ += [(t0 + a, x, g) for t0 in (13.45, 14.7) for a, x, g in ((-.2, whoosh(.25, 1200), .35), (0, thud(), .8), (.05, rub(.3, 5), .3))]
for t0 in (17.15, 17.75, 18.35, 19.0, 50.45): E_ += [(t0 - .02, paper(), .8), (t0, grow(), .35), (t0 + .06, thud(), .6)]
E_ += [(20.3, swish(), .5)] + [(21.8 + i * .16, rub(.12, 3), .3) for i in range(5)] + [(22.65, popp(700), .45), (23.75, bell(1760, .8), .3), (24.55, paper(), 1.0)]
for i, t0 in enumerate((25.25, 25.55, 25.9)): E_ += [(t0, paper(), .8), (t0, grow(), .3)]
for i, t0 in enumerate((27.85, 28.15, 28.5)): E_ += [(t0, paper(), .8), (t0, grow(), .35), (t0 + .05, thud(), .6 + .1 * i)]
E_ += [(25.0, swish(), .4), (27.6, swish(), .4), (29.15, boing(), .3)]
for i, t0 in enumerate((30.45, 30.85, 31.3, 31.95)): E_ += [(t0, paper(), .8), (t0, grow(), .4), (t0 + .04, thud(), .7 + .12 * i)]
E_ += [(30.25, swish(), .4), (31.3, whoosh(1.2, 900), .5), (32.35, popp(480), .5), (34.2, whoosh(.9, 1600), 1.0), (34.9, popp(480), .45), (35.8, bell(1568, .5), .25), (36.1, bell(1568, .5), .2), (37.2, swish(), .4)]
for t0 in (39.4, 39.7, 40.05, 40.5): E_ += [(t0, paper(), .6), (t0, grow(), .45)]
E_ += [(40.75, popp(480), .45), (41.9, popp(620), .45), (44.4, creak(.4), .2), (45.0, bell(1318, .8), .25), (46.6, swish(), .4), (47.5, popp(520), .3), (49.1, paper(), .5), (52.5, popp(700), .35)]
E_ += [(53.7, whoosh(1.4, 900), .8), (54.2, boing(), .5), (55.1, whoosh(1.3, 1100), .6), (55.15, creak(1.1), .3), (56.4, whoosh(1.2, 900), .6), (57.1, popp(420), .6), (57.12, swish(), .5), (57.65, whoosh(.75, 1500), .9), (58.33, whoosh(.14, 4000), 1.0), (58.435, boom(1.8), 1.3), (58.44, thud(), 1.1), (58.6, rub(.9, 24), .6)]
E_ += [(59.75, popp(420), .35), (60.2, boing(), .3), (61.2, paper(), .9), (61.65, paper(), .9), (61.95, ding(), .6), (63.2, swish(), .25), (65.75, popp(620), .4), (65.8, ding(), .45), (71.0, popp(560), .4), (71.02, bell(1568, .9), .3)]
for at, x, g in E_: put(sfx, x, at, g)
fo = int(.8 * SR); music[-fo:] *= np.linspace(1, 0, fo)
def save(p, x):
    x = x / np.abs(x).max() * .9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('out/music.wav', music); save('out/sfx.wav', sfx)
