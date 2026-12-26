# Synthesized stems for Paano Kung Butasin Mo ang Mundo.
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
# ---- rondalla: plucked strings (Karplus-Strong) with bandurria tremolo, bass + guitar oom-pah
_ks = {}
def ks(m, d=1.0, br=.5):
    k = (m, d, br)
    if k in _ks: return _ks[k]
    p = int(SR / NOTE(m)); r = np.random.default_rng(m); b = r.uniform(-1, 1, p); b -= b.mean(); n = int(d * SR); out = np.zeros(n); damp = .996
    for q in range(0, n, p):
        w = min(p, n - q); out[q:q + w] = b[:w]; b = damp * ((1 - br * .5) * b + br * .5 * np.roll(b, 1))
    out *= np.minimum(1, (d - np.arange(n) / SR) / .05); _ks[k] = out / (np.abs(out).max() + 1e-9); return _ks[k]
def trem(buf, m, a, d, g): 
    n = max(1, int(d / .075)); [put(buf, ks(m, .22, .25), a + i * d / n, g * (.75 + .25 * (i % 2 == 0))) for i in range(n)]
def rondalla(buf, a, b, bpm=112, minor=False):
    bt = 60 / bpm; M_ = [(43, [59, 62, 67]), (43, [59, 62, 67]), (48, [60, 64, 67]), (50, [60, 66, 69])] if not minor else [(45, [60, 64, 69]), (41, [60, 65, 69]), (40, [59, 64, 68]), (40, [59, 64, 68])]
    mel = [[79, 83, 86, 83], [79, 78, 76, 74], [76, 79, 84, 79], [78, 81, 86, 0]] if not minor else [[81, 80, 81, 84], [81, 77, 76, 77], [76, 80, 83, 80], [76, 74, 72, 71]]; t = a; k = 0; tmp = np.zeros(N)
    while t < b - .05:
        root, ch = M_[(k // 4) % 4]; put(tmp, ks(root if k % 4 < 2 else root + 7, .7, .7), t, .75) if k % 2 == 0 else [put(tmp, ks(c, .3, .5), t, .28) for c in ch]
        m = mel[(k // 4) % 4][k % 4]
        if m: trem(tmp, m, t, bt * .92, .34)
        t += bt; k += 1
    tmp[int(b * SR):] = 0; buf += tmp
def shaker(): n = len(t_(.05)); return hpv(rng.standard_normal(n), 6000) * env(n, .008, .018) * .5
def surdo(o): t = t_(.45); f = (58 if o else 82) + 30 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), .003, .16)
def agogo(h): return bell(1180 if h else 880, .18) * .6
def samba(buf, a, b, bpm=104, full=True):
    s = 60 / bpm / 4; tam = [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0]; ag = [1, 0, 2, 0, 0, 2, 0, 1, 0, 2, 2, 0, 1, 0, 2, 0]; ch = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]]; bs = [48, 45, 50, 43]; tmp = np.zeros(N); t = a; k = 0
    while t < b - .03:
        q = k % 16; put(tmp, shaker(), t, .7 if q % 4 == 0 else .4)
        if q % 4 == 0: put(tmp, surdo(q % 8 == 4), t, 1.0 if q % 8 == 4 else .55); put(tmp, ks(bs[(k // 16) % 4], .5, .7), t, .5)
        if tam[q]: [put(tmp, ks(c, .25, .4), t, .22) for c in ch[(k // 16) % 4]]
        if full and ag[q]: put(tmp, agogo(ag[q] == 2), t, .30)
        t += s; k += 1
    tmp[int(b * SR):] = 0; buf += tmp
b1 = np.zeros(N); battle(b1, .1, 7.25, 142); music += b1
i0, L = int(6.8 * SR), int(.45 * SR); seg = music[i0:i0 + 2 * L].copy(); pos = np.cumsum(np.linspace(1, 0, L)); music[i0:i0 + L] = np.interp(pos, np.arange(len(seg)), seg); music[i0 + L:] = 0
x = np.zeros(N); groove(x, 7.7, 19.05, 96, False); music += x
rondalla(music, 19.1, 25.3, 118)
x = np.zeros(N); battle(x, 25.35, 30.8, 142); music += x; x = np.zeros(N); battle(x, 30.8, 34.1, 156, 2, True); music += x
def pad(ch, a, d, g=.5): t = t_(d); put(music, sum(np.sin(2 * np.pi * NOTE(c) * (1 + e) * t + c) for c in ch for e in (-.002, .002)) / len(ch) / 2 * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .5), a, g)
pad((50, 57, 62, 66), 34.2, 3.6); [put(music, bell(NOTE([74, 78, 81, 86, 81, 78][q % 6]), .8), 34.7 + q * .25, .13) for q in range(11)]
samba(music, 37.7, 47.45, 104, False); samba(music, 47.5, 50.05, 104, True)
pad((38, 45), 50.1, 3.7, .6); x = np.zeros(N); battle(x, 53.75, 56.2, 156, 2, True); music += x
put(music, brass([NOTE(m) for m in (38, 45, 50, 57)], .9), 56.24, 1.0)
samba(music, 60.62, 64.35, 112, True); rondalla(music, 64.4, 66.1, 140)
for c, a, d in (((45, 57, 60, 64), 66.18, .45), ((41, 56, 60, 65), 66.75, .5), ((40, 56, 59, 64, 68), 67.55, 1.1)): put(music, brass([NOTE(m) for m in c], d), a, 1.0); put(music, strings([NOTE(m + 12) for m in c[1:]], d), a, .6); put(music, taiko(), a, .9)
rondalla(music, 68.75, 72.25, 108, True); rondalla(music, 72.3, 73.15, 168, True); [put(music, ks(m, .9, .3), 73.2 + i * .012, .5) for i, m in enumerate((43, 55, 59, 62, 67, 71))]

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
def slap(): return norm(hpv(nz(.16, 7000, .012), 700) * 1.4 + nz(.16, 900, .03))
def flip(n=5, d=.6): x = np.zeros(int((d + .3) * SR)); [put(x, whoosh(.12, 2600), i * d / n, .6 + .1 * i) for i in range(n)]; return norm(x)
def fallw(d=.7, a=1500, b=300): t = t_(d); return np.sin(2 * np.pi * np.cumsum(np.linspace(a, b, len(t)) * (1 + .012 * np.sin(t * 40))) / SR) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .1)
def drill(d=.8): t = t_(d); return norm(lpv(np.sign(np.sin(2 * np.pi * 38 * t)) * (1 + .8 * rng.standard_normal(len(t))), 1400) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .1))
def jet(d=2.0): t = t_(d); return norm(lpv(rng.standard_normal(len(t)), 1300) * np.exp(-((t - d * .5) / (d * .2)) ** 2) + .25 * np.sin(2 * np.pi * np.cumsum(np.linspace(900, 480, len(t))) / SR) * np.exp(-((t - d * .5) / (d * .2)) ** 2))
def bubble(d=2.0, n=22): x = np.zeros(int((d + .3) * SR)); [put(x, popp(110 + 160 * rng.random()), d * rng.random(), .3 + .7 * rng.random()) for _ in range(n)]; return norm(x)
def bird(): x = np.zeros(int(.6 * SR)); [put(x, np.sin(2 * np.pi * np.cumsum(np.linspace(2600 + 500 * i, 3400, int(.07 * SR))) / SR) * np.hanning(int(.07 * SR)), i * .11) for i in range(4)]; return norm(x)
def cricket(d=1.4): t = t_(d); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0) * (np.sin(2 * np.pi * 2.6 * t) > 0)
def squeak(f=900, d=.22): t = t_(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.sin(np.pi * t / d))) / SR) * np.sin(np.pi * t / d) ** .7
def wind(d, c=900): t = t_(d); return norm(lpv(rng.standard_normal(len(t)), c) * (1 + .35 * np.sin(t * 9)) * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .15))
E_ = [(.05, wind(7.1, 1000), .45), (2.05, whoosh(.5, 1500), .6), (3.5, whoosh(.4, 1800), .3), (5.6, flip(7, 1.4), .4), (7.2, popp(300), .5), (7.35, whoosh(.6, 1400), .5), (9.3, popp(520), .3)]
E_ += [(10.95, swish(), .4), (11.7, drill(.6), .45), (13.3, popp(480), .5), (14.2, drill(1.0), .6), (15.1, popp(620), .5), (15.75, swish(), .3), (16.5, whoosh(.25, 1200), .35), (16.7, thud(), .8), (16.75, rub(.3, 5), .3)]
E_ += [(19.05, swish(), .4), (19.25, bird(), .25), (19.2, popp(480), .3), (19.95, squeak(700, .2), .4), (19.98, flip(5, .65), .6), (20.68, fallw(.75, 1300, 300), .35), (21.45, wind(2.2, 1100), .35), (21.5, flip(6, 1.8), .3), (22.4, bell(1760, .8), .3), (23.8, bird(), .2), (24.05, creak(.2), .3), (24.3, whoosh(.5, 1500), .6), (24.98, thud(), .5), (25.0, fallw(.5, 1500, 700), .35)]
E_ += [(25.35, wind(5.4, 1300), .5), (25.55, popp(480), .5), (26.5, jet(1.9), .9), (28.45, whoosh(.5, 1500), .6), (28.6, popp(480), .5), (28.5, bubble(2.4, 26), .6), (29.4, nz(1.2, 4500, .5), .2), (30.8, whoosh(1.5, 1200), .8), (30.9, bubble(1.4, 16), .4), (32.35, boom(1.2), .7), (32.4, wind(1.7, 1500), .6), (32.5, popp(480), .5)]
E_ += [(34.1, swish(), .4), (34.35, ding(), .3)] + [(t0 + a, x, g) for t0 in (36.0, 36.75) for a, x, g in ((-.2, whoosh(.25, 1200), .3), (0, thud(), .7))]
E_ += [(37.7, fallw(1.7, 1700, 500), .35), (37.85, popp(480), .4), (39.45, popp(620), .5), (39.5, ding(), .45), (40.9, fallw(.9, 400, 1400), .35), (41.95, squeak(500, .25), .4), (42.85, ding(), .6), (42.0, tick(), .3), (43.0, tick(), .3), (44.8, fallw(1.35, 1500, 350), .4), (46.1, popp(480), .4), (46.2, boing(), .35)]
E_ += [(47.5, bird(), .35), (48.9, bird(), .25)] + [(47.8 + i * .35, crunch(), .16) for i in range(6)] + [(50.1, swish(), .35), (50.5, popp(520), .3), (52.75, popp(700), .4)]
E_ += [(53.75, whoosh(1.3, 1400), 1.0), (53.8, wind(1.2, 1700), .5), (55.05, growl(1.15), .7)] + [(55.1 + i * .16, rub(.15, 4), .3 + .06 * i) for i in range(7)] + [(56.12, whoosh(.14, 4000), .9), (56.24, boom(1.4), 1.2), (56.26, thud(), 1.0), (56.4, rub(.8, 22), .6), (56.45, squeak(1100, .2), .5), (56.8, boing(), .35)]
E_ += [(57.35, cricket(1.5), .10), (57.99, tick(1300), .35), (58.12, tick(1300), .25), (58.95, swish(), .5), (59.25, slap(), .7), (59.42, fallw(.6, 1400, 300), .5), (59.75, thud(), .5), (60.0, squeak(800, .25), .35), (61.4, squeak(520, .35), .35)]
E_ += [(62.3, wind(2.1, 1200), .4), (62.55, swish(), .5), (62.75, ding(), .5), (64.4, whoosh(.5, 1500), .6), (64.42, rub(.6, 14), .5), (65.76, thud(), .6), (66.15, boom(1.0), .5), (66.45, swish(), .35), (67.55, whoosh(.3, 2200), .5)]
E_ += [(69.0 + i * .628, slap(), .22) for i in range(6)] + [(72.32, swish(), .6), (72.6, flip(6, .4), .8), (72.62, boing(), .3), (73.0, slap(), .5), (73.12, fallw(.7, 1500, 350), .45), (73.18, thud(), .6)]
for at, x, g in E_: put(sfx, x, at, g)
fo = int(.8 * SR); music[-fo:] *= np.linspace(1, 0, fo)
def save(p, x):
    x = x / np.abs(x).max() * .9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('out/music.wav', music); save('out/sfx.wav', sfx)
