# Synthesized stems for Paano Kung Tumigil ang Mundo.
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
def harana(buf, a, b, bpm=96, up=0):  # slow courtship waltz: guitar oom-pah-pah, bandurria tremolo melody
    bt = 60 / bpm; pr = [(48, [60, 64, 67]), (45, [60, 64, 69]), (41, [60, 65, 69]), (43, [59, 65, 67])]; mel = [(76, 2), (79, 1), (76, 2), (72, 1), (77, 2), (81, 1), (79, 2), (74, 1)]; tmp = np.zeros(N); t = a; k = 0; q = 0
    while t < b - .05:
        root, ch = pr[(k // 3) % 4]
        if k % 3 == 0: put(tmp, ks(root + up, 1.0, .7), t, .75)
        else: [put(tmp, ks(c + up, .5, .5), t, .26) for c in ch]
        if k % 3 in (0, 2): m, d = mel[q % 8]; q += 1; trem(tmp, m + up, t, bt * d * .94, .32)
        t += bt; k += 1
    tmp[int(b * SR):] = 0; buf += tmp
def stop(at, L=.45):  # tape stop
    i0, n = int((at - L) * SR), int(L * SR); seg = music[i0:i0 + 2 * n].copy(); music[i0:i0 + n] = np.interp(np.cumsum(np.linspace(1, 0, n)), np.arange(len(seg)), seg); music[i0 + n:] = 0
def pad(ch, a, d, g=.5): t = t_(d); put(music, sum(np.sin(2 * np.pi * NOTE(c) * (1 + e) * t + c) for c in ch for e in (-.002, .002)) / len(ch) / 2 * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .4), a, g)
def add(f, *a, **k): global music; x = np.zeros(N); f(x, *a, **k); music += x
add(battle, .1, 8.8, 146); stop(8.45)
add(groove, 8.95, 14.9, 100); stop(14.45, .4); pad((48, 55, 60, 64), 14.5, 1.1, .35)
add(harana, 15.5, 24.6, 100)
add(rondalla, 24.7, 26.35, 132); add(groove, 26.4, 27.8, 100)
pad((50, 57, 62, 66), 27.8, 3.3); [put(music, bell(NOTE([74, 78, 81, 86, 81, 78][q % 6]), .8), 28.0 + q * .25, .13) for q in range(11)]
add(groove, 30.95, 38.4, 100); stop(38.02, .4)
add(battle, 38.55, 45.05, 150, 0, True); add(harana, 45.1, 47.45, 100, 5); add(groove, 47.55, 51.6, 100); stop(51.12, .4)
[put(music, taiko(), 51.35 + i * .2 - i * i * .006, .3 + .1 * i) for i in range(7)]; put(music, strings([NOTE(62), NOTE(63)], 1.25), 51.4, .5)
put(music, bell(NOTE(84), .8), 53.75, .2); add(battle, 54.08, 57.45, 160, 2, True)
put(music, brass([NOTE(m) for m in (38, 45, 50, 57)], .9), 57.5, 1.0)
add(rondalla, 59.0, 62.3, 100, minor=True); add(harana, 62.5, 68.2, 112)
for c, a, d in (((45, 57, 60, 64), 68.17, .45), ((41, 56, 60, 65), 68.72, .5)): put(music, brass([NOTE(m) for m in c], d), a, 1.0); put(music, strings([NOTE(m + 12) for m in c[1:]], d), a, .6); put(music, taiko(), a, .9)
[put(music, brass([NOTE(m)], .32 if i < 3 else .8), 69.3 + i * .33, .5) for i, m in enumerate((58, 57, 56, 55))]
add(rondalla, 70.75, 72.2, 100, minor=True); add(rondalla, 72.25, 73.0, 168); [put(music, ks(m, .9, .3), 73.02 + i * .012, .5) for i, m in enumerate((43, 55, 59, 62, 67, 71))]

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
def moo(f=128, d=1.0): t = t_(d); ff = f * (1 + .22 * np.sin(np.pi * np.minimum(1, t / d) ** .7)); x = sum(np.sin(2 * np.pi * k * np.cumsum(ff) / SR) / k ** 1.1 for k in range(1, 12)); return norm(lpv(x, 750) * np.minimum(1, t / .12) * np.minimum(1, (d - t) / .25))
def horn(): t = t_(.42); return norm(sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (415, 523)) * ((t < .13) | (t > .2)) * np.minimum(1, t / .01) * np.minimum(1, (.42 - t) / .03)) * .7
def cluck(): x = np.zeros(int(.6 * SR)); [put(x, squeak(f, d), a, .8) for a, f, d in ((0, 650, .07), (.12, 700, .07), (.24, 900, .24))]; return norm(x)
def brake(d=.8): t = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(2300 - 700 * t / d + 60 * np.sin(t * 190)) / SR) * np.minimum(1, t / .03) * np.exp(-t / (d * .6)) + .4 * hpv(nz(d, 6000, d * .5), 1800))
def rattle(d=.7, n=16): x = np.zeros(int((d + .2) * SR)); [put(x, tick(700 + 2200 * rng.random()), d * rng.random(), .3 + .7 * rng.random()) for _ in range(n)]; return norm(x)
def heart(): x = np.zeros(int(.5 * SR)); put(x, norm(taiko()), 0, .9); put(x, norm(taiko()), .17, .6); return x
def sparkle(): x = np.zeros(int(1.4 * SR)); [put(x, bell(NOTE(84 + [0, 4, 7, 12, 16][i]), .7), i * .07, .5) for i in range(5)]; return norm(x)
E_ = [(.0, wind(8.35, 1000), .45), (.9, cluck(), .3), (2.35, moo(), .45), (3.75, cluck(), .3), (3.5, whoosh(.4, 1800), .3), (5.45, flip(7, 1.4), .35), (5.9, horn(), .25), (7.5, sparkle(), .25)]
E_ += [(8.40, popp(300), .7), (8.43, tick(900), .5), (8.45, whoosh(.55, 1400), .5), (9.05, thud(), .6), (10.35, popp(520), .3), (12.0, swish(), .4), (12.1, wind(2.3, 500), .3), (14.42, brake(.6), .45), (14.45, thud(), .7), (14.5, popp(480), .4)]
E_ += [(15.4, swish(), .35), (15.6, bird(), .25), (16.6, swish(), .3), (17.0, sparkle(), .3)] + [(17.05 + i * .5, heart(), .35) for i in range(2)] + [(18.2, swish(), .4), (18.35, sparkle(), .35), (19.85, ding(), .4), (21.95, swish(), .3), (22.5, popp(620), .35)] + [(22.6 + i * .55, heart(), .3) for i in range(3)] + [(23.6, squeak(600, .2), .25)]
E_ += [(24.9, whoosh(.25, 1200), .35), (25.1, thud(), .9), (25.12, rattle(.4, 8), .4), (25.55, popp(480), .5), (26.35, swish(), .35), (26.5, tick(), .4), (27.0, tick(1900), .3), (27.75, swish(), .35), (27.9, wind(2.9, 600), .3), (29.75, popp(520), .5), (30.85, swish(), .35), (31.0, whoosh(.2, 1400), .3), (31.15, thud(), .8), (32.2, jet(1.6), .5)]
E_ += [(33.95, swish(), .35)] + [(34.3 + i * .5, boing(), .16) for i in range(5)] + [(35.6, moo(118, .8), .3), (37.97, brake(1.0), .75), (38.0, thud(), .9), (38.05, popp(480), .4), (38.55, whoosh(.9, 1500), .8), (38.7, fallw(1.1, 500, 1500), .3)]
E_ += [(40.0, wind(5.05, 1300), .55), (40.0, whoosh(.4, 1800), .6), (41.25, whoosh(.3, 1500), .6), (41.45, horn(), .55), (41.6, rattle(.6, 14), .3), (42.15, whoosh(.3, 1200), .6), (42.3, creak(.7), .5), (43.1, whoosh(.3, 1500), .5), (43.45, moo(124, 1.3), .7)]
E_ += [(45.2, bird(), .3), (46.3, sparkle(), .35), (46.45, heart(), .35), (46.95, heart(), .35), (47.4, swish(), .35), (47.8, popp(520), .3), (50.25, popp(700), .35)]
E_ += [(51.1, popp(420), .5), (51.3, creak(.7), .7), (51.95, creak(.5), .8), (52.4, thud(), 1.0), (52.42, rattle(.3, 8), .5), (52.65, whoosh(.3, 1300), .7), (52.9, brake(.6), .8), (52.95, boom(1.0), 1.1), (53.6, cricket(.45), .12), (53.75, tick(1700), .3)]
E_ += [(54.05, whoosh(.9, 1600), 1.1), (54.05, boom(1.0), .6), (54.1, rattle(.7, 22), .4), (54.75, wind(2.7, 1400), .55), (54.85, cluck(), .4), (55.3, horn(), .4), (55.8, moo(130, .8), .5), (56.45, swish(), .6), (56.6, squeak(1100, .3), .5), (56.85, whoosh(.2, 3500), .5), (57.05, slap(), .6), (57.1, fallw(.42, 1500, 350), .5), (57.5, boom(1.4), 1.3), (57.52, thud(), 1.0), (57.6, rattle(.9, 30), .6), (57.65, rub(.8, 20), .6), (58.15, cluck(), .3)]
E_ += [(60.6, popp(480), .45), (61.3, slap(), .25), (61.8, slap(), .25), (62.45, fallw(1.3, 1500, 800), .22), (62.5, whoosh(1.2, 900), .3), (63.75, popp(620), .5), (63.8, sparkle(), .5), (65.1, swish(), .5), (65.25, ding(), .4), (66.75, rub(.3, 6), .3)] + [(66.8 + i * .45, heart(), .45) for i in range(3)]
E_ += [(68.1, whoosh(.2, 2500), .5), (68.17, boom(1.0), .5), (71.4, cricket(.7), .08), (72.2, whoosh(.25, 1200), .3), (72.56, chomp(), .8)] + [(72.75 + i * .19, crunch(), .45) for i in range(3)] + [(72.95, moo(140, .4), .4)]
for at, x, g in E_: put(sfx, x, at, g)
fo = int(.8 * SR); music[-fo:] *= np.linspace(1, 0, fo)
def save(p, x):
    x = x / np.abs(x).max() * .9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('out/music.wav', music); save('out/sfx.wav', sfx)
