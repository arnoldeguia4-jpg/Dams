# Synthesized stems for "Ang mga Bisitang Hindi Umalis" Ep3 "Ang Pirma": out/music.wav (score per scene) and out/sfx.wav, timed from work/timing.json.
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
def musicbox(t0, t1, notes, step=0.42, g=0.1):
    t = t0; k = 0
    while t < t1 - 0.3: put(music, bell(NOTE(notes[k % len(notes)] + 12), 1.2), t, g); t += step; k += 1
mbox = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 81, 77, 79, 76]
# Ep4: hook (drone) -> recap -> the hearing (tension pulse) -> box & permit (hope) -> contractor cracks (dead stop after 17)
#      -> agreement (pad) -> karma (light comic groove) -> workshop (warm piano) -> birthday (happy groove) -> gate (tender) -> WiFi + photo (music box) -> ending (warm)
bday = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])]
melB = [76, 76, 74, 72, 74, 76, 79, 76, 77, 76, 74, 72, 71, 72, 74, 76, 79, 81, 79, 76, 77, 74, 72, 71, 72, 74, 76, 74, 72, 71, 69, 67]
sustain(0.1, A(2) - 0.4, [38, 45, 50, 53], 0.2, 600)                                 # hook: Berta's last card
sustain(A(2) - 0.4, A(3) - 0.4, [40, 47, 52, 55], 0.15, 650)                         # recap
musicbox(A(2), A(3) - 0.6, [69, 72, 76, 72, 74, 71, 68, 71], 0.55, 0.03)
sustain(A(3) - 0.4, A(11) - 0.4, [38, 45, 50], 0.15, 650)                            # the hearing opens
sustain(A(5), A(11) - 0.4, [39, 46, 51], 0.07, 900)
pianoline(A(11) - 0.4, A(14) - 0.4, warm, 1.3, 0.22)                                 # Tatay's box, the receipts, the permit
sustain(A(14) - 0.4, B(17) + 0.1, [38, 45, 50, 53], 0.17, 650)                      # the two receipts, the crack
sustain(AT(15, 0.0), B(17) + 0.1, [39, 46, 51], 0.08, 900)
sustain(A(18) + 0.3, A(22) - 0.4, [40, 47, 52, 55], 0.13, 600)                       # second fake paper, the agreement (dead stop after 17)
pianoline(A(20), A(22) - 0.4, sad, 1.5, 0.16)
groove(A(22) - 0.4, A(28) - 0.4, 96, plot, None, True, 0.08, 'light')                # karma montage
pianoline(A(28) - 0.4, A(30) - 0.4, warm, 1.2, 0.22)                                 # first salary
pianoline(A(30) - 0.4, A(34) - 0.4, warm, 1.4, 0.24)                                 # the workshop
musicbox(A(31), A(34) - 0.6, mbox, 0.6, 0.025)
groove(A(34) - 0.4, A(39) - 0.4, 112, bday, melB, True, 0.11, 'light')              # the birthday, the chair
sparkle_at = AT(37, 0.0)
sustain(A(39) - 0.4, A(45) - 0.4, [45, 52, 57, 60], 0.12, 900)                       # the gate
pianoline(A(40), A(45) - 0.4, warm, 1.4, 0.2)
musicbox(A(45), A(47) - 0.6, mbox, 0.55, 0.035)                                      # WiFi, Tatay's photo
sustain(A(45) - 0.4, A(47) - 0.4, [36, 43, 48, 52], 0.1, 700)
pianoline(A(47) - 0.4, N / SR - 0.5, win, 1.3, 0.26)                                 # ending
musicbox(A(47), N / SR - 1.0, mbox, 0.5, 0.03)
sustain(A(47) - 0.4, N / SR - 0.5, [36, 43, 48, 52], 0.12, 700)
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

def steps(t0, t1, per=0.5, g=0.12):
    t = t0
    while t < t1: n = int(0.06 * SR); put(sfx, filt(rng.standard_normal(n), lo=300, hi=2500) * env(n, 0.001, 0.02), t, g); t += per * rng.uniform(0.9, 1.1)
def swish(d=0.8):
    n = int(d * SR); tt = np.arange(n) / n; return filt(rng.standard_normal(n), lo=600, hi=4000) * np.sin(np.pi * tt) ** 2 * 0.4
def splash():
    n = int(0.7 * SR); return filt(rng.standard_normal(n), lo=400, hi=5000) * env(n, 0.003, 0.15) * 0.7
def crickets(d):
    out = np.zeros(int(d * SR) + SR); t = 0
    while t < d - 0.5:
        n = int(0.25 * SR); tt = np.arange(n) / SR; put(out, np.sin(2 * np.pi * 4300 * tt) * ((tt * 30) % 1 < 0.5) * 0.06, t); t += rng.uniform(0.6, 1.2)
    return out
def motor(d, idle=False):
    t = t_(d); f = (38 if idle else 55) + (0 if idle else 8 * np.sin(2 * np.pi * 0.3 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sign(np.sin(ph)) * 0.3 + np.sin(2 * ph) * 0.3
    return fade(filt(x, lo=40, hi=900) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * t)), 0.6, 0.8)
def sputter():
    out = np.zeros(int(2.2 * SR))
    for k, at in enumerate([0, 0.35, 0.6, 0.95, 1.4]): put(out, motor(0.25, True) * (1 - k * 0.15), at)
    return out
def knock():
    n = int(0.12 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 900 * tt) * 0.5 + filt(rng.standard_normal(n), lo=1200, hi=6000)) * np.exp(-tt * 45)
def meow(f0=620, d=0.55):
    t = t_(d); fr = f0 * (1 + 0.35 * np.sin(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph); return filt(x * np.sin(np.pi * t / d) ** 1.5, lo=300, hi=4000) * 0.3
def thunder():
    d = 3.0; x = filt(noise(d), hi=300) * np.exp(-t_(d) * 1.2); x[:int(0.25 * SR)] += filt(noise(0.25), lo=500, hi=4000) * 0.6
    return fade(x, 0.02, 1.0)
def sorbetes(at, n=8, g=0.12):                                           # the cart's hand bell
    for k in range(n): put(sfx, bell(NOTE(93), 0.4) * 0.6 + bell(NOTE(100), 0.4) * 0.3, at + k * 0.13, g)
def coins(at, n=6, g=0.1):
    for k in range(n): put(sfx, bell(NOTE(int(rng.integers(96, 104))), 0.25), at + k * rng.uniform(0.07, 0.16), g)
def beeps(t0, t1, g=0.06):
    t = t0
    while t < t1: put(sfx, np.sin(2 * np.pi * 1000 * t_(0.12)) * env(int(0.12 * SR), 0.005, 0.2), t, g); t += 1.0
def lid(at, g=0.12):
    n = int(0.35 * SR); tt = np.arange(n) / SR
    put(sfx, (np.sin(2 * np.pi * 620 * tt) + 0.6 * np.sin(2 * np.pi * 1530 * tt)) * np.exp(-tt * 14) * 0.5 + filt(rng.standard_normal(n), lo=1500, hi=6000) * np.exp(-tt * 40) * 0.4, at, g)
def rooster(at, g=0.08):
    d = 1.4; t = t_(d); fr = 520 + 380 * np.sin(np.pi * np.minimum(1, t / 1.1)) ** 0.6 - 200 * (t > 1.0)
    ph = 2 * np.pi * np.cumsum(fr) / SR; x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2)
    put(sfx, filt(x, lo=300, hi=3500) * 0.35, at, g)
def taps(t0, t1, g=0.05):
    t = t0
    while t < t1: put(sfx, click(), t, g); t += rng.uniform(0.09, 0.2)
def ring(t0, t1, g=0.06):                                                   # phone ringing
    t = t0
    while t < t1 - 0.6:
        n = int(0.9 * SR); tt = np.arange(n) / SR; x = (np.sin(2 * np.pi * 880 * tt) + np.sin(2 * np.pi * 1320 * tt)) * ((tt * 12) % 1 < 0.5) * env(n, 0.01, 0.1) * 0.4
        put(sfx, x, t, g); t += 2.0
TT = N / SR
for i in (2, 3, 22, 26, 27, 28, 30, 34, 39, 45, 47): put(sfx, whoosh(), A(i) - 0.45, 0.06)      # scene changes
put(sfx, birds(A(1) * 0 + 3.8), 0.0, 0.03)
steps(AT(1, 0.38), AT(1, 0.66), 0.5, 0.04); put(sfx, impact(), AT(1, 0.74), 0.06); put(sfx, paper(), AT(1, 0.75), 0.06)   # the receipts hit the table
put(sfx, murmur(A(2) - AT(1, 0.36), 0.12), AT(1, 0.36), 0.025)
put(sfx, crickets(A(3) - AT(2, 0.7) + 0.3), AT(2, 0.7), 0.035); ring(AT(2, 0.72), AT(2, 0.95), 0.03)
put(sfx, murmur(A(22) - A(3), 0.1), A(3) - 0.3, 0.025)                                         # the barangay hall
put(sfx, knock() * 0.8, A(4) - 0.2, 0.05); put(sfx, knock() * 0.8, A(4) - 0.05, 0.05)           # the Kapitan taps the table
put(sfx, paper(), A(6) + 0.2, 0.06); put(sfx, impact() * 0.6, A(6) + 0.25, 0.04)
put(sfx, paper(), AT(11, 0.5), 0.05); put(sfx, impact() * 0.5, AT(11, 0.7), 0.04)              # Tatay's box on the table
for k in range(3): put(sfx, paper(), AT(12, 0.42 + k * 0.08), 0.05)
put(sfx, paper(), AT(13, 0.28), 0.06); put(sfx, impact(), AT(13, 0.62), 0.05)                  # the permit, APRUBADO
put(sfx, paper(), A(14) + 0.1, 0.05); put(sfx, impact(), AT(14, 0.45), 0.05)
heartbeat(A(15), B(16), 0.8, 0.045); put(sfx, gasp(14, 1.0), AT(16, 0.4), 0.05)              # the contractor cracks
put(sfx, impact(), A(17) + 0.05, 0.06); put(sfx, gasp(10, 0.8), B(17) + 0.1, 0.04)
put(sfx, pen(), AT(21, 0.7), 0.06); put(sfx, pen(), AT(21, 0.85), 0.05)                       # she signs
put(sfx, birds(A(26) - A(22) + 0.3), A(22) - 0.4, 0.02)
fan = filt(rng.standard_normal(int((A(26) - A(22) + 0.5) * SR)), lo=200, hi=1800) * 0.25; put(sfx, fade(fan, 0.5, 0.5), A(22) - 0.3, 0.04)  # the electric fan
put(sfx, buzz(0.6), A(24) + 0.1, 0.04); put(sfx, ding() * 0.5, AT(24, 0.4), 0.04)
put(sfx, murmur(A(27) - A(26) + 0.3, 0.2), A(26) - 0.4, 0.05); coins(AT(26, 0.65), 5, 0.06)   # palengke, first sale
for k in range(7): put(sfx, impact() * 0.25, A(27) + 0.6 + k * 1.3, 0.03)                     # construction thuds
put(sfx, motor(A(28) - A(27), True) * 0.3, A(27) - 0.3, 0.02)
put(sfx, door(True), A(28) - 0.3, 0.04); put(sfx, paper(), AT(28, 0.7), 0.05)
put(sfx, birds(A(34) - A(30) + 0.3), A(30) - 0.4, 0.025)
for k in range(10): put(sfx, swish(0.5) * 0.4, AT(31, 0.05) + k * 0.9, 0.025)                  # sanding
put(sfx, knock() * 0.6, AT(30, 0.55), 0.05)                                                     # the hammer goes back on the wall
put(sfx, birds(TT * 0 + A(45) - A(34) + 0.4), A(34) - 0.4, 0.03); put(sfx, murmur(A(45) - A(34), 0.15), A(34) - 0.3, 0.03)
steps(A(35) - 0.1, AT(35, 0.8), 0.32, 0.04); put(sfx, laugh(1.4, 6) * 0.5, AT(35, 0.6), 0.03)
put(sfx, swish(0.9), AT(36, 0.45), 0.06); put(sfx, sparkle(1.6), AT(36, 0.55), 0.04)            # the cloth comes off
put(sfx, gasp(8, 0.8), A(37) - 0.1, 0.04); put(sfx, applause(2.2) * 0.5, AT(37, 0.6), 0.04); put(sfx, cheer(1.6) * 0.4, AT(37, 0.7), 0.03)
steps(AT(39, 0.45), B(39), 0.5, 0.035)
put(sfx, sparkle(1.3), AT(41, 0.4), 0.03); put(sfx, laugh(1.2, 5) * 0.4, AT(42, 0.3), 0.025)
put(sfx, laugh(1.6, 8) * 0.5, AT(44, 0.5), 0.03); put(sfx, applause(1.6) * 0.4, B(44) + 0.1, 0.03)
put(sfx, crickets(TT - A(45) + 0.4), A(45) - 0.4, 0.04)
taps(AT(45, 0.2), AT(45, 0.55), 0.04); put(sfx, ding() * 0.6, AT(45, 0.6), 0.04)               # WiFi renamed
put(sfx, sparkle(2.0), AT(46, 0.6), 0.03)
put(sfx, laugh(2.0, 8) * 0.35, AT(47, 0.2), 0.02)
os.makedirs('out', exist_ok=True)
for name, x in (('music', music), ('sfx', sfx)):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(f'out/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print('wrote out/music.wav out/sfx.wav', round(N / SR, 1), 's')
