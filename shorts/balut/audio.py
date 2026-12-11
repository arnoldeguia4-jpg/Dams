# Synthesized stems for "Ang Payong": out/music.wav (score per scene) and out/sfx.wav, timed from work/timing.json.
import json, numpy as np, wave, os
SR = 48000
TM = json.load(open('work/timing.json')); LT = {int(k): v for k, v in TM['LT'].items()}
N = int(TM['TOTAL'] / 30 * SR) + SR
A = lambda i: LT[i][0] / 30
B = lambda i: LT[i][1] / 30
rng = np.random.default_rng(11)
t_ = lambda d: np.arange(int(d * SR)) / SR
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if lo: X *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X, len(x))
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0: return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += g * x
def fade(x, a=0.5, b=0.5):
    n = len(x); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    x[:ia] *= np.linspace(0, 1, ia); x[n - ib:] *= np.linspace(1, 0, ib); return x
noise = lambda d: rng.standard_normal(int(d * SR))

# ---------------- instruments ----------------
def kick():
    t = t_(0.35); ph = 2 * np.pi * np.cumsum(50 + 90 * np.exp(-t * 30)) / SR; return np.sin(ph) * env(len(t), 0.002, 0.12)
def snare():
    n = len(t_(0.22)); return filt(rng.standard_normal(n), lo=1500) * env(n, 0.001, 0.07) * 0.6 + np.sin(2 * np.pi * 190 * t_(0.22)) * env(n, 0.001, 0.05) * 0.5
def hat():
    n = len(t_(0.06)); return filt(rng.standard_normal(n), lo=7000) * env(n, 0.001, 0.015) * 0.35
def pluck(fr, d=0.35):
    t = t_(d); return (np.sin(2 * np.pi * fr * t) + 0.4 * np.sin(4 * np.pi * fr * t)) * env(len(t), 0.003, 0.14)
def piano(fr, d=1.6):
    t = t_(d); x = sum((0.6 ** k) * np.sin(2 * np.pi * fr * (k + 1) * t * (1 + 0.0004 * k)) for k in range(5))
    return x * env(len(t), 0.004, 0.5) * np.minimum(1, (d - t) / 0.05)
def pad(freqs, d, bright=1400):
    t = t_(d); x = np.zeros(len(t))
    for fr in freqs:
        for det in (-0.004, 0, 0.004):
            ph = 2 * np.pi * fr * (1 + det) * t; x += sum((1 / k) * np.sin(k * ph) for k in range(1, 6))
    return fade(filt(x, hi=bright) / (3 * len(freqs)), 0.4 * d, 0.4 * d)
def brass(freqs, d):
    t = t_(d); x = np.zeros(len(t))
    for fr in freqs:
        ph = 2 * np.pi * np.cumsum(fr * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t))) / SR; x += sum((1 / k) * np.sin(k * ph) for k in range(1, 7))
    return filt(x * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.08), hi=1800) / len(freqs)
def organ(freqs, d):
    t = t_(d); x = sum(sum(g * np.sin(2 * np.pi * fr * h * t) for h, g in ((0.5, 0.5), (1, 1), (2, 0.6), (3, 0.3), (4, 0.25))) for fr in freqs)
    return fade(x / len(freqs) / 2.6, 0.08, 0.15)
def bell(fr, d=1.6):
    t = t_(d); return (np.sin(2 * np.pi * fr * t) + 0.5 * np.sin(2 * np.pi * fr * 2.76 * t) + 0.25 * np.sin(2 * np.pi * fr * 5.4 * t)) * env(len(t), 0.002, 0.45)
def drone(fr, d):
    t = t_(d); x = np.sin(2 * np.pi * fr * t) + 0.5 * np.sin(2 * np.pi * fr * 1.5 * t + 0.3) + 0.3 * filt(rng.standard_normal(len(t)), lo=fr, hi=fr * 4)
    return fade(x * (0.8 + 0.2 * np.sin(2 * np.pi * 0.15 * t)), 1.5, 1.5)

music = np.zeros(N); sfx = np.zeros(N)

def groove(t0, t1, bpm, prog, mel=None, drums=True, gain=1.0, kit='full'):
    beat = 60 / bpm; bar = 4 * beat; nb = int((t1 - t0) / bar) + 1
    for b in range(nb):
        s = t0 + b * bar; root, chd = prog[b % len(prog)]
        for k in range(4):
            tb = s + k * beat
            if tb >= t1 - 0.05: break
            if drums: put(music, kick(), tb, (0.85 if k % 2 == 0 else 0.45) * gain)
            if drums and kit == 'full' and k % 2: put(music, snare(), tb, 0.45 * gain)
            if drums: put(music, hat(), tb + beat / 2, 0.35 * gain)
            put(music, pluck(NOTE(root - 12 + (7 if k % 2 else 0))), tb, 0.5 * gain)
        if s + bar <= t1: put(music, brass([NOTE(m) for m in chd], bar * 0.95), s, 0.2 * gain)
        if mel and b % 8 >= 4:
            for i in range(8):
                tn = s + i * beat / 2
                if tn < t1 - 0.1: put(music, pluck(NOTE(mel[(b % 4) * 8 + i]), 0.25), tn, 0.28 * gain)

def pianoline(t0, t1, prog, beat=0.75, gain=1.0):
    t = t0; k = 0
    while t < t1 - 0.4:
        root, chd = prog[(k // 8) % len(prog)]
        arp = [root] + chd + [chd[1] + 12, chd[2], chd[0] + 12, chd[1]]
        put(music, piano(NOTE(arp[k % 8]), 1.8), t, 0.35 * gain)
        if k % 8 == 0: put(music, pad([NOTE(m) for m in chd], 8 * beat, 900), t, 0.35 * gain)
        t += beat; k += 1

def sustain(t0, t1, freqs, gain, bright=1200):
    put(music, pad([NOTE(m) for m in freqs], t1 - t0, bright), t0, gain)

warm = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])]
melW = [72, 74, 76, 79, 76, 74, 72, 74, 69, 72, 76, 74, 72, 69, 67, 69, 65, 69, 72, 74, 72, 69, 65, 64, 67, 71, 74, 72, 71, 67, 62, 67]
sad = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (40, [56, 59, 64])]
plot = [(45, [57, 60, 64]), (45, [57, 60, 64]), (41, [57, 60, 65]), (40, [56, 59, 64])]
win = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
melV = [72, 74, 76, 79, 76, 74, 72, 74, 71, 72, 74, 71, 67, 69, 71, 74, 72, 71, 69, 72, 76, 74, 72, 69, 69, 71, 72, 74, 72, 69, 65, 67]

AT = lambda i, f: A(i) + (B(i) - A(i)) * f
# "Saan Nagsimula ang Balut?": light, almost hidden explainer score
penta = [(45, [57, 60, 64]), (43, [55, 59, 62]), (41, [53, 57, 60]), (43, [55, 59, 62])]
def pentaline(t0, t1, beat=0.42, gain=1.0):
    sc = [69, 72, 74, 76, 79, 81, 79, 76, 74, 72, 69, 67]; t = t0; k = 0
    while t < t1 - 0.3:
        if k % 4 != 3: put(music, pluck(NOTE(sc[(k * 5 + (k // 8)) % len(sc)]), 0.3), t, 0.3 * gain)
        if k % 16 == 0: put(music, pad([NOTE(m) for m in penta[(k // 16) % 4][1]], 16 * beat, 900), t, 0.3 * gain)
        t += beat; k += 1
groove(0.2, A(4) - 0.4, 104, warm, melW, drums=True, gain=0.55, kit='light')
pianoline(A(4) - 0.4, A(7) - 0.4, warm, 0.6, 0.5)
pentaline(A(7) - 0.4, A(13) - 0.3, 0.42, 0.9)
groove(A(13) - 0.3, A(14) - 0.2, 104, win, melV, drums=True, gain=0.5, kit='light')
sustain(A(14) - 0.2, A(15) - 0.2, [45, 52, 57], 0.3, 800)
pianoline(A(15) - 0.2, A(21) - 0.4, warm, 0.6, 0.45)
groove(A(21) - 0.4, A(29) - 0.4, 100, warm, melW, drums=True, gain=0.5, kit='light')
pentaline(A(29) - 0.4, A(31) - 0.2, 0.42, 0.9)
groove(A(31) - 0.2, A(32) - 0.3, 104, win, melV, drums=True, gain=0.5, kit='light')
pianoline(A(32) - 0.3, TM['TOTAL'] / 30, warm, 0.6, 0.5)
put(music, bell(NOTE(84), 2.5), B(35) + 0.2, 0.25)

# ---------------- SFX ----------------
def whoosh(d=0.45):
    n = int(d * SR); x = rng.standard_normal(n); t = np.arange(n) / n
    lo = filt(x, lo=400, hi=3500); return lo * np.sin(np.pi * t) ** 2
def buzz(d=0.9):
    t = t_(d); x = np.sign(np.sin(2 * np.pi * 160 * t)) * 0.4 + np.sin(2 * np.pi * 320 * t) * 0.3
    gate = ((t % 0.45) < 0.3).astype(float); return filt(x * gate, hi=2500) * 0.6
def ding():
    return bell(NOTE(88), 0.8) * 0.6 + bell(NOTE(93), 0.8) * 0.4
def click():
    n = int(0.03 * SR); return filt(rng.standard_normal(n), lo=2000) * env(n, 0.0005, 0.004)
def heartbeat(t0, t1, period=0.85, g=1.0):
    t = t0
    while t < t1: put(sfx, kick(), t, 0.9 * g); put(sfx, kick(), t + 0.22, 0.6 * g); t += period
def rain(d):
    x = filt(noise(d), lo=800, hi=7000) * 0.25
    drops = np.zeros(len(x)); idx = rng.integers(0, len(x) - 400, int(d * 60))
    for i in idx: drops[i:i + 400] += rng.uniform(0.2, 0.6) * np.exp(-np.arange(400) / 60) * rng.standard_normal(400)
    return fade(x + filt(drops, lo=1500), 1.5, 1.5)
def murmur(d, g=0.25):
    x = filt(noise(d), lo=200, hi=1200); m = 0.6 + 0.4 * np.abs(filt(noise(d), hi=4))
    m /= np.abs(m).max(); return fade(x * m * g, 1.0, 1.0)
def door(open_=True):
    d = 0.9; t = t_(d); creak = np.sin(2 * np.pi * np.cumsum(300 + 120 * np.sin(2 * np.pi * 3 * t)) / SR) * 0.15 * np.exp(-t * 2)
    thud = kick() * 0.8; x = creak.copy(); put_i = int(0.6 * SR); x[put_i:put_i + len(thud)] += thud[:len(x) - put_i]; return x
def slam():
    x = kick() * 1.2; n = int(0.4 * SR); y = np.zeros(n); y[:len(x)] += x[:n]; return y + filt(rng.standard_normal(n), hi=600) * env(n, 0.001, 0.08)
def gasp(nv=14, d=1.0):
    out = np.zeros(int(d * SR) + SR)
    for _ in range(nv):
        f = rng.uniform(700, 1600); n = int(rng.uniform(0.35, 0.7) * SR); x = filt(rng.standard_normal(n), lo=f * 0.6, hi=f * 2)
        e = np.minimum(1, np.arange(n) / (0.06 * SR)) * np.exp(-np.arange(n) / (0.2 * SR)); put(out, x * e * 0.5, rng.uniform(0, 0.15))
    return out
def laugh(d, voices=18):
    out = np.zeros(int(d * SR) + SR)
    for _ in range(voices):
        t = rng.uniform(0, d * 0.3); rate = rng.uniform(4.5, 6.5); f0 = rng.uniform(140, 320); stop = rng.uniform(d * 0.5, d)
        while t < stop:
            n = int(0.11 * SR); tt = np.arange(n) / SR
            v = np.sin(2 * np.pi * f0 * tt) + 0.6 * np.sin(4 * np.pi * f0 * tt) + 0.4 * filt(rng.standard_normal(n), lo=900, hi=3000)
            put(out, v * np.sin(np.pi * tt / tt[-1]) * 0.12, t); t += 1 / rate + rng.uniform(-0.02, 0.03); f0 *= 0.995
    return fade(out, 0.1, 0.6)
def applause(d, rate=320):
    out = np.zeros(int(d * SR) + SR); k = int(d * rate)
    for at in rng.uniform(0, d, k):
        n = 500; put(out, filt(rng.standard_normal(n), lo=900, hi=6000) * np.exp(-np.arange(n) / 80) * rng.uniform(0.2, 0.5), at)
    return fade(out, 0.3, 1.2)
def cheer(d):
    x = filt(noise(d), lo=500, hi=3000); t = t_(d); x *= 0.5 + 0.5 * np.sin(2 * np.pi * 1.7 * t + rng.uniform(0, 6)) ** 2
    return fade(x * 0.35, 0.15, 1.0)
def pop():
    x = slam() * 0.6; x[:int(0.3*SR)] += filt(noise(0.3), lo=3000) * env(int(0.3 * SR), 0.001, 0.05) * 0.8; return x
def sparkle(d=1.5):
    out = np.zeros(int(d * SR) + SR)
    for j in range(14): put(out, bell(NOTE(rng.integers(84, 100)), 0.5) * 0.2, j * d / 14)
    return out
def pen():
    n = int(0.6 * SR); return filt(rng.standard_normal(n), lo=2500, hi=7000) * (np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 9)) ** 4) * 0.4
def paper():
    n = int(0.5 * SR); return filt(rng.standard_normal(n), lo=1500, hi=8000) * env(n, 0.02, 0.15) * 0.5
def birds(d):
    out = np.zeros(int(d * SR) + SR)
    for at in rng.uniform(0, d - 1, int(d * 0.8)):
        n = int(0.12 * SR); tt = np.arange(n) / SR; f = rng.uniform(2800, 4200)
        put(out, np.sin(2 * np.pi * np.cumsum(f + 1200 * np.sin(2 * np.pi * 14 * tt)) / SR) * np.sin(np.pi * tt / tt[-1]) * 0.1, at)
    return out
def impact():
    t = t_(1.4); ph = 2 * np.pi * np.cumsum(40 + 60 * np.exp(-t * 6)) / SR
    return np.sin(ph) * env(len(t), 0.002, 0.5) + filt(rng.standard_normal(len(t)), hi=900) * env(len(t), 0.001, 0.12) * 0.6

def quack(f0=None):
    d = 0.16; t = t_(d); f0 = f0 or rng.uniform(380, 520); ph = 2 * np.pi * np.cumsum(f0 * (1 - 0.35 * t / d)) / SR
    x = sum(np.sign(np.sin(k * ph)) / k for k in (1, 2, 3)); return filt(x, lo=700, hi=2600) * np.sin(np.pi * t / d) ** 0.6 * 0.5
def quacks(t0, t1, n, g):
    for at in rng.uniform(t0, t1, n): put(sfx, quack(), at, g * rng.uniform(0.6, 1.0)); put(sfx, quack(), at + 0.2, g * 0.6)
def bubbles(d):
    out = np.zeros(int(d * SR) + SR)
    for at in rng.uniform(0, d, int(d * 25)):
        n = int(0.05 * SR); tt = np.arange(n) / SR; f = rng.uniform(300, 900); put(out, np.sin(2 * np.pi * f * (1 + 4 * tt) * tt) * np.exp(-tt * 60) * 0.3, at)
    return fade(out, 0.3, 0.5)
def water(d):
    x = filt(noise(d), lo=150, hi=900); m = 0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * t_(d)) ** 2; return fade(x * m * 0.3, 1, 1)
def tap():
    n = int(0.05 * SR); return filt(rng.standard_normal(n), lo=1800, hi=6000) * env(n, 0.0005, 0.006) * 1.2
def slurp(d=0.7):
    t = t_(d); x = filt(noise(d), lo=600, hi=3500) * (0.4 + 0.6 * np.sin(2 * np.pi * 7 * t) ** 2); return x * np.sin(np.pi * t / d) * 0.4
def softpop():
    t = t_(0.12); return np.sin(2 * np.pi * (600 + 900 * t / 0.12) * t) * env(len(t), 0.001, 0.04) * 0.5
def tick():
    t = t_(0.03); return np.sin(2 * np.pi * 2400 * t) * env(len(t), 0.0005, 0.008) * 0.4
crick = lambda d: fade(sum(np.sin(2 * np.pi * 4300 * t_(d)) * (np.sin(2 * np.pi * r * t_(d)) > 0.7) for r in (19, 23)) * 0.03, 0.5, 0.5)

for i in (4, 5, 7, 8, 11, 14, 16, 21, 26, 29, 31, 32): put(sfx, whoosh(), A(i) - 0.35, 0.15)
for a_, b_ in ((0, A(4) - 0.3), (A(31) - 0.3, TM['TOTAL'] / 30)): put(sfx, crick(b_ - a_), a_, 0.25)
put(sfx, murmur(A(4) - 0.3, 0.2), 0, 0.3)
put(sfx, murmur(A(8) - A(7) + 0.4, 0.25), A(7) - 0.4, 0.45)                        # old market
put(sfx, murmur(A(32) - A(31), 0.2), A(31) - 0.2, 0.35); put(sfx, laugh(1.5, 8), AT(31, 0.5), 0.12)
put(sfx, water(A(11) - A(8) + 0.4), A(8) - 0.4, 0.4)                               # lake
put(sfx, water(A(16) - A(11)), A(11) - 0.3, 0.3)                                    # river
quacks(A(9) - 0.2, A(11), 8, 0.22); quacks(A(11), A(13), 4, 0.18); quacks(A(13), A(15), 12, 0.22); quacks(A(15), A(16) - 0.5, 3, 0.15)
put(sfx, bubbles(B(5) - A(5) + 0.4), A(5) - 0.3, 0.35)                              # boiling pot
for k in range(3): put(sfx, tap(), AT(22, 0.2) + k * 0.28, 0.35)                     # tap the egg
put(sfx, slurp(), AT(23, 0.45), 0.25)
put(sfx, laugh(1.6, 4), AT(25, 0.5), 0.12)
put(sfx, slam() * 0.5, AT(28, 0.55), 0.25)                                          # myth stamp
v = AT(13, 0.2)
for k in range(24): put(sfx, tick(), v + k * 0.1, 0.25)
# a soft pop for every overlay that appears
for i in (3, 4, 6, 8, 12, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 35): put(sfx, softpop(), A(i) + 0.05, 0.2)
for i, fr in ((7, 0.52), (10, 0.15), (11, 0.6), (14, 0.1), (15, 0.35), (21, 0.25), (31, 0.45), (32, 0.15)): put(sfx, softpop(), AT(i, fr) + 0.05, 0.2)
os.makedirs('out', exist_ok=True)
for name, x in (('music', music), ('sfx', sfx)):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(f'out/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print('wrote out/music.wav out/sfx.wav', round(N / SR, 1), 's')
