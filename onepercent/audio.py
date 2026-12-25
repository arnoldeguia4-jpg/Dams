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
b1 = np.zeros(N); battle(b1, .1, 8.0, 138); music += b1
# tape stop at the pause
i0, L = int(7.55 * SR), int(.45 * SR); seg = music[i0:i0 + 2 * L].copy(); pos = np.cumsum(np.linspace(1, 0, L)); music[i0:i0 + L] = np.interp(pos, np.arange(len(seg)), seg)
b2 = np.zeros(N); groove(b2, 8.45, 41.80); b2[int(41.80 * SR):] = 0; music += b2
b2 = np.zeros(N); groove(b2, 43.05, 50.95); b2[int(50.95 * SR):] = 0; music += b2
b3 = np.zeros(N); battle(b3, 51.87, 57.15, 150, 0, True); music += b3
t = t_(1.7); music[int(57.15 * SR):int(57.15 * SR) + len(t)] += .35 * np.sin(2 * np.pi * np.cumsum(70 + 160 * (t / 1.7) ** 2) / SR) * (t / 1.7)
put(music, brass([NOTE(m) for m in (38, 50, 57, 62, 66, 69)], 3.2), 59.1, 1.1); put(music, strings([NOTE(m) for m in (62, 66, 69, 74)], 3.2), 59.1, .4)
b4 = np.zeros(N); groove(b4, 62.55, 70.35, 92, True); music += b4; [put(music, ep(NOTE(m), 1.6), 70.38 + i * .05, .3) for i, m in enumerate((41, 57, 60, 64, 67, 72))]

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
E_ = [(.35, creak(1.6), .5), (.6, rub(1.4), .35), (2.4, growl(1.7), .8), (5.6, whoosh(1.5, 400), .5), (7.15, whoosh(.8, 900), .9), (7.95, popp(300), .5)]
E_ += [(8.1 + i * .22, step(), .22) for i in range(6)]
for t0, g in ((12.95, .8), (14.45, .8), (15.95, 1.0), (37.95, 1.0)): E_ += [(t0 - .2, whoosh(.25, 1200), .35), (t0, thud(), g), (t0 + .05, rub(.3, 5), .3)]
for t0 in (18.08, 21.08, 32.78, 35.23): E_ += [(t0 - .22, swish(), .5), (t0 + .02, popp(420), .45), (t0 + .05, rub(.25, 4), .25)]
E_ += [(18.6, creak(1.4), .35), (20.55, thud(), .7), (21.55, whoosh(.4), .4), (22.05, creak(.9), .2), (24.95, laugh(), .55), (25.85, swish(), .5)]
for i, t0 in enumerate((26.6, 27.6, 28.45, 29.3)): E_ += [(t0, popp(300 + 90 * i), .4), (t0, rub(.3, 6), .3)]
E_ += [(30.4, thud(), 1.0), (30.42, rub(.6, 10), .4), (33.0, creak(.9), .25), (35.5, creak(1.2), .3), (37.3, swish(), .5), (41.35, swish(), .3), (41.6, swish(), .3), (41.85, boom(1.4), 1.0), (41.85, whoosh(.9, 2500), .8), (42.75, swish(), .5)]
E_ += [(47.75, bell(1760, .6) * .5, .35), (50.95, popp(700), .35), (51.35, step(), .25), (51.55, step(), .25), (51.62, whoosh(.3), .7), (51.87, boom(2.4), 1.25), (51.95, rub(1.5, 34), .7), (53.9, rub(.7, 8), .3), (54.5, growl(.5), .4)]
E_ += [(54.78 + i * .125, step(), .5) for i in range(10)] + [(54.75, whoosh(1.2, 900), .35), (56.05, whoosh(.9, 1300), .7), (57.55, bell(2300, .7) * .5, .5), (57.5, swish(), .5), (58.0, whoosh(.85, 500), .35), (58.8, whoosh(.18, 4000), 1.0), (58.935, boom(2.8), 1.5), (58.94, rub(.9, 30), .8), (59.9, rub(1.6, 40), .8), (60.8, boom(2.2), 1.0), (60.8, thud(), .6), (60.9, rub(1.4, 44), .9), (61.4, swish(), .25)]
E_ += [(62.6 + i * .23, step(), .22) for i in range(6)] + [(64.35, popp(480), .4), (64.72, swish(), .4), (69.72, swish(), .4), (70.65, popp(560), .5), (69.8, laugh(), .18)]
for at, x, g in E_: put(sfx, x, at, g)
fo = int(.8 * SR); music[-fo:] *= np.linspace(1, 0, fo)
def save(p, x):
    x = x / np.abs(x).max() * .9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('out/music.wav', music); save('out/sfx.wav', sfx)
