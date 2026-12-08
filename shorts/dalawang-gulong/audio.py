# Synthesized stems for "Dalawang Gulong": out/music.wav (score per scene) and out/sfx.wav, timed from work/timing.json.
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
# 1-3 hook: night lot, proud warm pad + light groove
sustain(0.0, A(2) - 0.2, [48, 55, 64, 67], 0.45, 1500)
groove(A(2) - 0.3, A(4) - 0.6, 92, win, None, kit='light', gain=0.55)
# 4-9 hard times: sad piano
pianoline(A(4) - 0.4, A(10) - 0.6, sad, 0.85, 0.8)
# 10-14 first sale: hopeful groove
groove(A(10) - 0.4, A(15) - 0.6, 100, warm, melW, kit='light', gain=0.75)
# 15-18 corner at night: lazy groove
groove(A(15) - 0.3, A(19) - 0.6, 88, plot, None, kit='light', gain=0.55)
# 19-22 hustle montage: upbeat
groove(A(19) - 0.4, A(23) - 0.6, 116, win, melV, gain=0.75)
# 23-28 the scam: suspense drone, drop on "Naka-lock"
put(music, drone(NOTE(33), AT(25, 0.1) - A(23) + 0.4), A(23) - 0.4, 0.5)
pianoline(AT(25, 0.6), A(29) - 0.6, sad, 1.0, 0.7)
# 29-34 Nanay's lesson: piano, then resolve
pianoline(A(29) - 0.3, A(33) - 0.3, sad, 0.9, 0.8)
groove(A(33) - 0.2, A(35) - 0.6, 90, warm, None, kit='light', gain=0.55)
# 35-41 the first motor: warm groove
groove(A(35) - 0.4, A(42) - 0.6, 98, warm, melW, kit='light', gain=0.75)
# 42-47 D-TRADE and Jomar
groove(A(42) - 0.4, A(43) - 0.2, 104, win, melV, gain=0.7)
sustain(A(43) - 0.1, A(46) - 0.1, [45, 52, 57, 60], 0.4, 900)
pianoline(A(46) - 0.1, A(48) - 0.6, warm, 0.8, 0.7)
# 48-51 the first car: drive groove
groove(A(48) - 0.4, A(52) - 0.6, 108, win, melV, gain=0.7)
# 52-58 the present: calm pad + piano
sustain(A(52) - 0.4, A(56) - 0.1, [45, 52, 60, 64], 0.38, 900)
pianoline(A(56) - 0.1, A(59) - 0.6, warm, 0.85, 0.7)
# 59-63 the gift: emotional piano + pad
pianoline(A(59) - 0.4, A(64) - 0.2, warm, 0.9, 0.8)
sustain(A(61) - 0.2, A(64) - 0.2, [48, 55, 64, 67, 72], 0.4, 1500)
# 64-65 celebration: brass groove
groove(A(64) - 0.15, A(66) - 0.6, 112, win, melV, gain=1.0)
# 66-70 the lesson + ending
groove(A(66) - 0.4, B(70) + 0.4, 94, warm, melW, kit='light', gain=0.65)
put(music, pad([NOTE(m) for m in (48, 60, 64, 67, 72)], 3.8, 1600), B(70) + 0.2, 0.6)
put(music, bell(NOTE(84), 3.0), B(70) + 0.4, 0.3)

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

scene_start = [4, 10, 15, 19, 23, 29, 35, 42, 48, 52, 59, 66]
for i in scene_start: put(sfx, whoosh(), A(i) - 0.6, 0.5)
put(sfx, murmur(A(4) - 0.3, 0.12), 0.0, 0.4)                 # night lot ambience
put(sfx, sparkle(), AT(1, 0.85), 0.4)
put(sfx, impact(), A(2) - 0.05, 0.3)                          # "Daniel?!"
for k in range(3): put(sfx, paper(), A(4) + 0.6 + k * 1.1, 0.25)  # boxes
put(sfx, click(), A(6) + 0.3, 0.7); put(sfx, click(), A(6) + 1.4, 0.7)
put(sfx, ding(), AT(6, 0.45), 0.4)                            # the post appears
put(sfx, sparkle(1.0), AT(7, 0.3), 0.35)                      # idea
put(sfx, birds(A(15) - A(10)), A(10) - 0.5, 0.35)
for k in range(int((B(10) - A(10)) / 0.5)): put(sfx, filt(rng.standard_normal(int(0.18 * SR)), 1500, 7000) * env(int(0.18 * SR), 0.01, 0.1) * 0.25, A(10) + 0.3 + k * 0.5)  # scrubbing
put(sfx, sparkle(), AT(10, 0.82), 0.6)
put(sfx, ding(), A(11) + 0.4, 0.5); put(sfx, ding(), A(11) + 1.6, 0.4)
put(sfx, paper(), AT(12, 0.85), 0.6)                          # cash
put(sfx, ding(), A(14) + 0.2, 0.5)
put(sfx, murmur(A(19) - A(15), 0.2), A(15) - 0.4, 0.5)        # street at night
for k in range(7): put(sfx, pop(), A(19) + (k + 0.5) * (B(19) - A(19)) / 7, 0.35)
put(sfx, impact(), AT(21, 0.6), 0.25)
put(sfx, rain(A(29) - A(23) + 0.6), A(23) - 0.5, 0.65)        # rain at the corner
put(sfx, impact(), AT(25, 0.05), 0.8)                         # "Naka-lock?!"
put(sfx, buzz(0.8), AT(25, 0.6), 0.4)
put(sfx, rain(A(35) - A(29), ), A(29) - 0.5, 0.3)             # rain outside the house
put(sfx, paper(), AT(33, 0.3), 0.5)
for k in range(3): put(sfx, pen(), AT(34, 0.3 + k * 0.22), 0.6)
put(sfx, birds(A(42) - A(35)), A(35) - 0.5, 0.4)
put(sfx, paper(), AT(37, 0.2), 0.6)
for k in range(int((B(38) - A(38)) / 0.7)): put(sfx, click(), A(38) + 0.4 + k * 0.7, 0.5)  # tools
put(sfx, sparkle(), AT(38, 0.85), 0.5)
for f_ in (0.62, 0.8): put(sfx, pop(), AT(41, f_), 0.5)
put(sfx, sparkle(), AT(42, 0.85), 0.6)
put(sfx, impact(), A(44) + 0.05, 0.45)                        # "Hindi kita pauutangin"
put(sfx, paper(), A(49) + 0.3, 0.5)
for k in range(3): put(sfx, pen(), AT(50, 0.55 + k * 0.13), 0.6)
put(sfx, sparkle(), AT(51, 0.7), 0.6); put(sfx, ding(), AT(51, 0.82), 0.5)
put(sfx, murmur(A(64) - A(52), 0.12), A(52) - 0.3, 0.4)       # back at the lot
put(sfx, sparkle(), AT(61, 0.35), 0.6)                        # the key
put(sfx, cheer(B(65) - A(64) + 1.5), A(64) - 0.05, 0.8)
put(sfx, pop(), A(64), 0.8); put(sfx, applause(B(65) - A(64) + 2.0), A(64) + 0.3, 0.5)
put(sfx, murmur(B(70) - A(66) + 3, 0.12), A(66) - 0.3, 0.35)
put(sfx, impact(), AT(68, 0.9), 0.4)                          # "All in."
put(sfx, sparkle(), B(70) + 0.3, 0.5)

os.makedirs('out', exist_ok=True)
for name, x in (('music', music), ('sfx', sfx)):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(f'out/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print('wrote out/music.wav out/sfx.wav', round(N / SR, 1), 's')
