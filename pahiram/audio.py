# Synthesized stems for the pahiram story: music.wav (mood sections tied to sentence ids) and sfx.wav.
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


import re, json
_t = open('web/timing.js').read(); P = json.loads(_t[_t.index('P = ') + 4:_t.index('];') + 1])
def T(v):
    i = int(v)
    if i >= len(P): return dur
    return (P[i][0] + (v - i) * (P[i][1] - P[i][0])) / 30
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
_c = {}
def gtr(m, d=1.6, bright=.5):   # plucked string (Karplus-Strong, one period at a time)
    k = ('g', m, d, bright)
    if k in _c: return _c[k]
    f = NOTE(m); t = t_(d); o = np.zeros(len(t))     # clean additive pluck: harmonics shaped by the pluck point, higher ones die faster
    for h in range(1, int(min(22, 8000 / f)) + 1):
        a = abs(np.sin(np.pi * h * .21)) / h ** (1.55 - .5 * bright); o += a * np.sin(2 * np.pi * f * h * (1 + .00004 * h * h) * t + h * 1.7) * np.exp(-t * (1.5 + f / 400 + .75 * h))
    o = o / (np.abs(o).max() + 1e-9) * .8 * np.minimum(1, t / .0025) * np.minimum(1, (d - t) / .06); _c[k] = o; return o
def piano(m, d=2.6):
    k = ('p', m, d)
    if k in _c: return _c[k]
    t = t_(d); f = NOTE(m); x = sum((.75 ** (h - 1)) / h * np.sin(2 * np.pi * f * h * (1 + .0003 * h * h) * t) * np.exp(-t * (1.1 + .55 * h)) for h in range(1, 7)); x *= np.minimum(1, t / .006) * np.minimum(1, (d - t) / .1); _c[k] = x; return x
def strings(ms, d):
    t = t_(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-.08, .07):
            f = NOTE(m + det); ph = 2 * np.pi * f * t + .25 * np.sin(2 * np.pi * 4.8 * t + det * 30); x += sum(np.sin(h * ph) / h / h ** .4 for h in range(1, 5))
    x = lpv(x, 1400); return x * np.minimum(1, t / min(.9, d / 3)) * np.minimum(1, (d - t) / min(.9, d / 3)) / (2 * len(ms))
def pad(ms, d): return lpv(strings(ms, d), 900)
def tick(): n = len(t_(.03)); return hpv(rng.standard_normal(n), 3000) * env(n, .0005, .006)
def shaker(): n = len(t_(.12)); return lpv(hpv(rng.standard_normal(n), 3500), 8000) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * .22
def kick():
    t = t_(.5); f = 48 + 55 * np.exp(-t * 28); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), .01, .12)
def heart(): x = np.zeros(int(.8 * SR)); k = kick(); x[:len(k)] += k; i = int(.19 * SR); x[i:i + len(k)] += .6 * k[:len(x) - i]; return x
music = np.zeros(N)
MIN = [(52, [64, 67, 71]), (48, [60, 64, 67]), (45, [60, 64, 69]), (47, [59, 63, 66])]            # Em C Am B
MAJ = [(43, [59, 62, 67]), (50, [57, 62, 66]), (52, [59, 64, 67]), (48, [60, 64, 67])]            # G D Em C
SAD = [(45, [60, 64, 69]), (41, [60, 65, 69]), (48, [60, 64, 67]), (43, [59, 62, 67])]            # Am F C G
def section(a, b, mood, g=1.0, hard=False):
    t0, t1 = T(a), T(b); L = t1 - t0; buf = np.zeros(int((L + 3) * SR)); p = lambda x, at, v=1.0: put(buf, x, at, v) if at < L - .05 else None
    if mood in ('tense', 'hopeful', 'sneaky'):
        bpm = {'tense': 104, 'hopeful': 92, 'sneaky': 100}[mood]; bt = 60 / bpm; prog = MAJ if mood == 'hopeful' else MIN; n = int(L / (4 * bt)) + 1
        for i in range(n):
            s0 = i * 4 * bt; r, ch = prog[i % 4]
            if mood == 'tense':
                pat = [0, 12, 7, 12, 3 if (r in (52, 45)) else 4, 12, 7, 12]
                for k in range(8): p(gtr(r - 12 + pat[k], .9, .8), s0 + k * bt / 2, .55 if k % 2 else .75)
                p(pad([c - 12 for c in ch], 4 * bt + .4), s0, .5)
                for k in (0, 2.5): p(kick(), s0 + k * bt, .6)
                for k in range(4): p(shaker(), s0 + (k + .5) * bt, .25)
            elif mood == 'hopeful':
                seq = [r, ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0]]
                for k in range(8): p(gtr(seq[k], 1.8), s0 + k * bt / 2, .75 if k == 0 else .5)
                mel = [[74, 71, 79, 78], [74, 69, 78, 76], [76, 71, 79, 76], [76, 72, 79, 74]][i % 4]
                if i % 8 >= 4:
                    for k, m in enumerate(mel): p(piano(m, 1.8), s0 + k * bt, .22)
                p(pad(ch, 4 * bt + .5), s0, .25)
            else:
                for k, m in ((0, r - 12), (1, r - 5), (2, r - 12), (2.75, r - 9), (3, r - 7)): p(gtr(m, .32, .3), s0 + k * bt, .9)
                for k in (1.5, 3.5): [p(gtr(c, .18, .7), s0 + k * bt, .32) for c in ch]
                if i % 2: [p(pluck(NOTE(m + 12), .16), s0 + k * bt, .16) for k, m in ((0, ch[2]), (.5, ch[2] - 1), (1, ch[1]), (2.5, ch[0]))]
                for k in range(4): p(shaker(), s0 + (k + .5) * bt, .5)
    elif mood in ('sad', 'warm'):
        bt = 60 / 66; prog = SAD if mood == 'sad' else MAJ; n = int(L / (4 * bt)) + 1; tune = [[76, 72, 71, 69], [72, 69, 67, 65], [67, 72, 76, 74], [71, 74, 72, 71]] if mood == 'sad' else [[71, 74, 79, 74], [69, 74, 78, 76], [71, 76, 79, 78], [72, 76, 79, 76]]
        for i in range(n):
            s0 = i * 4 * bt; r, ch = prog[i % 4]; p(piano(r - 12, 3.6), s0, .7); p(piano(r, 3.0), s0 + 2 * bt, .4)
            for k, m in enumerate([ch[0], ch[1], ch[2], ch[1]]): p(piano(m, 2.4), s0 + (k + .5) * bt, .33)
            for k, m in enumerate(tune[i % 4]): p(piano(m, 2.6), s0 + k * bt, .5 if k % 2 == 0 else .36)
            p(strings([r, ch[0], ch[2]], 4 * bt + .8), s0, .34 if mood == 'warm' or i > 1 else .16)
    elif mood == 'uneasy':
        bt = 60 / 84; n = int(L / (4 * bt)) + 1
        for i in range(n):
            s0 = i * 4 * bt; r = [40, 40, 41, 39][i % 4]
            for k in range(8): p(gtr(r, .5, .2), s0 + k * bt / 2, .8 if k % 4 == 0 else .5)
            p(pad([r + 12, r + 19, r + 24 + (i % 2)], 4 * bt + .6), s0, .6); p(heart(), s0, .6)
            if i % 2: p(piano(76 + (i % 4 == 3), 2.2), s0 + 2 * bt, .22)
    elif mood == 'drone':
        t = t_(L + .5); x = sum(a * np.sin(2 * np.pi * f * t + .4 * np.sin(2 * np.pi * .13 * t * k)) for k, (f, a) in enumerate(((55, 1), (82.4, .55), (110.4, .35), (164.8, .14), (174.6, .07)))) * (.8 + .2 * np.sin(2 * np.pi * .21 * t)); put(buf, x, 0, .42)
        if hard:
            k = 0.0
            while k < L: p(heart(), k, .9); k += 1.15
    n = len(buf); tt = np.arange(n) / SR; buf *= np.minimum(1, tt / .25) * np.clip((L + .25 - tt) / .5, 0, 1); buf *= .2 / (np.sqrt((buf[:int(L * SR)] ** 2).mean()) + 1e-9)
    put(music, buf, t0, g)
for q in [(0, 8, 'tense', 1.05), (8, 15, 'hopeful', .95), (15, 18, 'warm', .9), (18, 29, 'hopeful', 1.05), (29, 45, 'sneaky', .95), (45, 54, 'sneaky', 1), (54, 63, 'uneasy', .8), (63, 69, 'uneasy', .9), (69.6, 72, 'drone', .7), (72, 76, 'tense', 1.05), (76, 83, 'sneaky', .95), (83, 87, 'drone', .8),
          (87, 92, 'sad', .8), (92, 98, 'uneasy', .9), (98, 106, 'tense', 1.1), (106, 112, 'sad', 1), (112, 120, 'uneasy', .85), (120, 128, 'tense', .95), (128, 138, 'uneasy', .95), (138, 149, 'sad', 1), (149, 157, 'drone', .75), (157, 166, 'drone', .95, True), (166, 170, 'tense', 1.05),
          (170, 182, 'uneasy', .9), (182, 189, 'drone', .7), (189, 200, 'tense', 1.05), (200, 200.95, 'drone', .7), (202.2, 210, 'sad', .9), (210, 213, 'uneasy', .85), (213, 217, 'sad', 1), (217, 229, 'sneaky', .95), (229, 235, 'hopeful', 1), (235, 251, 'warm', 1), (251, 258, 'hopeful', 1.05)]: section(*q)
def room(x, wet=.22, d=1.1):   # light room so the plucks and piano sit together
    n = int(d * SR); ir = lpv(np.random.default_rng(5).standard_normal(n), 2600) * np.exp(-np.arange(n) / SR / .28); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); M = 1 << int(np.ceil(np.log2(len(x) + n)))
    return x + wet * np.fft.irfft(np.fft.rfft(x, M) * np.fft.rfft(ir, M), M)[:len(x)]
music = room(music)
n = int(1.3 * SR); music[-n:] *= np.linspace(1, 0, n)

# ---------------- sfx ----------------
sfx = np.zeros(N)
def whoosh(d=0.5):
    n = len(t_(d)); x = rng.standard_normal(n); tt = np.linspace(0, 1, n)
    y = lpv(x, 900) * np.sin(np.pi * tt) ** 2; return y / (np.abs(y).max() + 1e-9)
def clink(fr=2600): return bell(fr, 0.4) * 0.6
def crash():
    n = len(t_(1.2)); x = hpv(rng.standard_normal(n), 2500) * env(n, 0.001, 0.25)
    for k in range(10):
        c = clink(rng.uniform(2000, 4200)); i0 = int(rng.uniform(0, 0.6) * SR); m = min(len(c), n - i0); x[i0:i0 + m] += c[:m] * 0.7
    kk = kick(); x[:len(kk)] += kk * 0.8
    return x
def thunk(): t = t_(0.3); return (np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.001, 0.08) + lpv(rng.standard_normal(len(t)), 600) * env(len(t), 0.001, 0.04) * 0.6)
def pop():
    t = t_(0.12); f = 400 + 900 * np.exp(-t * 60); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.03)
def ting(fr=1760): return bell(fr, 1.4)
def boing():
    t = t_(0.5); f = 220 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 6)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.18)
def squeak(d):
    t = t_(d); f = 1900 + 500 * np.sin(2 * np.pi * 3 * t); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 + hpv(rng.standard_normal(len(t)), 3000) * 0.3
    return lpv(x, 5000) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t) ** 2) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.05)
def step(): n = len(t_(0.12)); return lpv(rng.standard_normal(n), 700) * env(n, 0.001, 0.025)
def drip(): t = t_(0.15); f = 900 + 1400 * t / 0.15; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.04)
def shimmer(d):
    out = np.zeros(len(t_(d)))
    for k in range(int(d * 14)):
        b = bell(rng.uniform(1800, 3600), 0.6) * 0.25; i0 = int(k / 14 * SR); out[i0:i0 + len(b)] += b[: len(out) - i0]
    return out * np.minimum(1, np.linspace(0, 3, len(out)))
def applause(d):
    n = len(t_(d)); x = np.zeros(n)
    for k in range(int(d * 90)):
        c = hpv(rng.standard_normal(int(0.02 * SR)), 1200) * env(int(0.02 * SR), 0.001, 0.006); i0 = rng.integers(0, n - len(c)); x[i0:i0 + len(c)] += c
    return x * np.minimum(1, np.linspace(0, 6, n)) * np.minimum(1, np.linspace(6, 0, n))
def sting():
    t = t_(2.5); x = np.sin(2 * np.pi * 41 * t) * env(len(t), 0.002, 0.9) + lpv(rng.standard_normal(len(t)), 300) * env(len(t), 0.001, 0.3)
    return x
def tick(): n = len(t_(0.03)); return hpv(rng.standard_normal(n), 3000) * env(n, 0.0005, 0.006)
def clank():
    x = np.zeros(int(0.5 * SR)); th = thunk(); x[:len(th)] += th * 0.6; b = bell(330, 0.5); x[:len(b)] += b * 0.4; return x
def birds(d):
    out = np.zeros(len(t_(d)))
    for k in range(int(d * 3)):
        t = t_(0.12); f = 3000 + 1500 * np.sin(2 * np.pi * 18 * t); c = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.005, 0.04)
        i0 = int(rng.uniform(0, d - 0.2) * SR); out[i0:i0 + len(c)] += c
    return out
def growl(): t = t_(0.6); f = 90 + 20 * np.sin(2 * np.pi * 7 * t); x = lpv(rng.standard_normal(len(t)), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(f) / SR)); return x / (np.abs(x).max() + 1e-9) * env(len(t), 0.02, 0.25)
def gulp(): t = t_(0.18); f = 500 - 300 * t / 0.18; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.005, 0.06)
def snore(d=1.4):
    t = t_(d); x = lpv(rng.standard_normal(len(t)), 300) * np.maximum(0, np.sin(2 * np.pi * 0.7 * t)) ** 2; return x / (np.abs(x).max() + 1e-9)
def stampsfx(): return thunk() * 1.0
def boom(): t = t_(1.4); return np.sin(2 * np.pi * (40 + 60 * np.exp(-t * 15)) * t) * env(len(t), 0.002, 0.4) + lpv(rng.standard_normal(len(t)), 500) * env(len(t), 0.002, 0.3)
def crowd(d):
    out = applause(d) * 0.8; t = t_(d)
    for k in range(8): v = np.sin(2 * np.pi * rng.uniform(250, 420) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(2, 5) * t)) * 0.12; out += lpv(v, 2000) * np.sin(np.pi * t / d)
    return out
F = lambda f: f / 30
def rain(d):
    n = len(t_(d)); x = hpv(rng.standard_normal(n), 1500) * 0.5 + lpv(rng.standard_normal(n), 400) * 0.6
    return x * np.minimum(1, np.linspace(0, 4, n)) * np.minimum(1, np.linspace(4, 0, n))
def honk(d=0.45):
    t = t_(d); x = (np.sign(np.sin(2 * np.pi * 330 * t)) + np.sign(np.sin(2 * np.pi * 415 * t))) * 0.5
    return lpv(x, 2200) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.05)
def engine(d):
    t = t_(d); x = np.sin(2 * np.pi * 48 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) + lpv(rng.standard_normal(len(t)), 300) * 0.5
    return x * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.4)
def stat(d):
    n = len(t_(d)); x = hpv(rng.standard_normal(n), 1800) * (0.5 + 0.5 * (rng.random(n) > 0.6))
    return x * np.minimum(1, np.linspace(0, 8, n)) * np.minimum(1, np.linspace(8, 0, n))
def beep(fr=900, d=0.18): t = t_(d); return np.sin(2 * np.pi * fr * t) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.01)
def stampsnd(): return thunk() * 1.3
def popb(): t = t_(0.06); return hpv(rng.standard_normal(len(t)), 1500) * env(len(t), 0.0005, 0.012) + np.sin(2 * np.pi * 900 * t) * env(len(t), 0.0005, 0.02) * 0.5
def squeak2(): t = t_(0.12); f = 3200 + 900 * np.sin(2 * np.pi * 14 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.003, 0.04) * 0.5
def scurry(d): n = len(t_(d)); x = np.zeros(n)
for_ = None
def scurry(d):
    n = len(t_(d)); x = np.zeros(n)
    for k in range(int(d * 18)): c = hpv(rng.standard_normal(int(0.015 * SR)), 2500) * env(int(0.015 * SR), 0.001, 0.005); i0 = int(rng.uniform(0, d - 0.02) * SR); x[i0:i0 + len(c)] += c
    return x
def coin(): return bell(2637, 0.4) * 0.6 + bell(3520, 0.4) * 0.4
def stampsnd2(): return thunk() * 1.3

S = lambda v, x, g=.4, off=0.0: put(sfx, x, max(0, T(v) + off), g)
def paperS(): n = len(t_(.3)); return hpv(rng.standard_normal(n), 2500) * (env(n, .02, .05) + np.roll(env(n, .01, .04), int(.12 * SR)) * .7)
def ping(): x = np.zeros(int(.6 * SR)); a = bell(1318, .5); b = bell(1760, .5); x[:len(a)] += a; i = int(.1 * SR); x[i:i + len(b)] += b[:len(x) - i]; return x
def buzz(): t = t_(.35); return np.sign(np.sin(2 * np.pi * 95 * t)) * .5 * np.minimum(1, t / .01) * np.minimum(1, (.35 - t) / .02)
def siren(d): t = t_(d); f = 700 + 260 * np.sin(2 * np.pi * .9 * t); return lpv(np.sin(2 * np.pi * np.cumsum(f) / SR), 1800) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .4)
def feet(a, b, n, g=.22): [put(sfx, step(), T(a) + (T(b) - T(a)) * k / n, g * (1 if k % 2 else .8)) for k in range(n)]
def span(a, b): return max(.3, T(b) - T(a))
def fanS(d): t = t_(d); x = lpv(rng.standard_normal(len(t)), 500) * (.7 + .3 * np.sin(2 * np.pi * 7 * t)); return x * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .2)
def horn(): return honk(.3)
# scene changes with a whip
for v in (4, 27, 29, 47, 49, 50, 112, 120, 166, 229, 232): S(v, whoosh(.4), .38, -.2)
for v in (8, 11.36, 102.36, 126, 127, 204, 208): S(v, whoosh(.6), .28, -.15)
# engines + rides
for a, b, g in ((0, 1, .5), (27, 28, .4), (40, 41, .45), (166, 167, .45), (232, 233, .4), (236, 237, .3), (247, 251, .22), (102.5, 103.9, .25), (44, 45, .2), (239, 240, .25)): S(a, engine(span(a, b)), g)
for v in (1, 2): S(v, tick(), .7)
for k in range(8): S(3, tick(), .6, k * .11)
for k in range(8): S(56, tick(), .5, k * .14)
S(4.25, thunk(), .5); S(4.55, crash(), .35); S(5.4, clank(), .4); S(6, paperS(), .45); S(7, ting(), .35)
S(9, bell(2200, .5), .3); S(9, bell(2200, .5), .3, .15); S(11, rain(span(11, 11.36)), .35); S(12, coin(), .5, .25); S(12.5, coin(), .5); S(13.3, shimmer(.9), .2)
S(15, drip(), .3); S(15.5, drip(), .3); feet(16, 16.55, 5, .15); S(16.65, coin(), .4); S(18, shimmer(1.1), .3); S(23.55, ting(2093), .3)
S(28, clink(), .2); feet(29, 29.6, 5); S(30, gulp(), .2); S(31.2, ting(2637), .25); S(37.65, boing(), .22); S(38.1, ting(2637), .35); S(39, clank(), .35); S(42, beep(700, .1), .15, .4); S(42, beep(600, .1), .15, .7); S(43, horn(), .2); feet(44, 45, 8)
S(46, boing(), .2); S(47.95, popb(), .3); S(49, pop(), .35); S(50, popb(), .3); S(51.55, pop(), .4); S(52.45, growl(), .0); S(52.45, pop(), .35); S(54.4, squeak(.35), .25); S(58.1, ting(2637), .35); S(59.62, crash(), .22); S(60, paperS(), .4)
S(63, clink(), .25, .2); S(63.3, clink(1900), .2); S(69, boom(), .35); S(70, clink(3000), .35, .1); S(73, thunk(), .8); S(74.5, thunk(), .5); S(77, pop(), .15); S(78, boing(), .22); feet(83, 84.3, 6, .28); S(85, sting(), .25)
for k in range(4): S(86.5, squeak(.16), .16, k * .24)
S(89, snore(1.2), .15); S(91, snore(1.3), .2); S(93, boom(), .2); S(94, clank(), .25); S(95, popb(), .3); S(97, boing(), .2)
S(98, siren(span(98, 99)), .3); S(98.95, squeak(.3), .2); S(103, crash(), .6); S(103, boom(), .5); [S(103, popb(), .3, .2 + .13 * k) for k in range(5)]; S(105, sting(), .5); S(108, squeak(.3), .06); S(109, boom(), .3)
S(112, thunk(), .3); S(119, beep(480, .4), .15); feet(120, 120.55, 5, .3); S(123, thunk(), .4); S(127.55, ting(2637), .2)
S(128.3, ping(), .4); S(129, pop(), .3); [S(v, ping(), .35) for v in (131, 132, 132.5, 134, 135, 136, 137)]; S(133, buzz(), .15); S(137.5, buzz(), .4); S(137.5, thunk(), .5); S(139.35, buzz(), .35); S(140, rain(span(140, 141)), .3); S(142, drip(), .3); S(142.5, drip(), .3); S(143, drip(), .2)
feet(149, 149.7, 6); S(150.15, clank(), .4); [S(v, tick(), .7) for v in (151.75, 152.75)]; S(153.8, paperS(), .5); S(155, paperS(), .5); [S(v, thunk(), .5) for v in (157, 159, 160, 162)]; S(163, boom(), .7); S(163, sting(), .4); S(164, thunk(), .4); S(165, paperS(), .2)
S(168, beep(1000, .08), .2); S(168.3, beep(1000, .08), .2); S(168.75, ting(2093), .35); S(170, thunk(), .25); S(172, squeak(.25), .08); feet(173, 173.7, 5, .28); S(178, boom(), .2)
S(182.6, paperS(), .6); S(182.72, thunk(), .7); S(183, fanS(span(183, 186)), .3); S(185, paperS(), .3); S(188, thunk(), .5); S(189, boom(), .8); S(190.3, tick(), 1.0, .9); S(190.3, tick(), .6, 1.05); S(191, thunk(), .7); feet(197, 199.9, 9, .28); S(200, squeak(.2), .08)
S(201, boom(), .9); S(202, lpv(crowd(1.0), 1500), .2); S(204, crash(), .2); S(206, engine(span(206, 208)), .25); S(210, step(), .3); S(210.3, step(), .3); S(211.5, clank(), .5); S(211.6, ting(2637), .4); S(212.3, clink(), .5); S(217, thunk(), .3); S(218, paperS(), .35)
[S(219, squeak(.16), .18, k * .24) for k in range(5)]; S(220.2, shimmer(1.0), .25); S(222.6, boing(), .25); [S(a, squeak(.25), .07, k * .5) for a in (223, 226) for k in range(3)]; feet(225, 226, 4, .2); S(228, honk(.25), .0)
[S(230, ping(), .28, k * .16) for k in range(9)]; [S(231, pop(), .3, k * .085) for k in range(12)]; S(233, clink(), .35); S(233.6, clink(2200), .3)
S(235, rain(T(251) - T(235)), .42); S(239, squeak(.3), .12); S(243.4, pop(), .3); S(249, paperS(), .4); S(250, shimmer(1.2), .2)
S(251, birds(5), .12); S(255, clink(), .2); S(256.05, pop(), .25); S(257.2, ting(2093), .3)

def wr(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.8
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
wr('out/music.wav', music); wr('out/sfx.wav', sfx)
print('stems written', dur)
