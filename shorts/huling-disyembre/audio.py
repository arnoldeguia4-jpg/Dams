# Synthesized stems for "Huling Disyembre": out/music.wav (score per scene) and out/sfx.wav, timed from work/timing.json.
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
# 1-3 hook: cold January hallway, lonely piano over a drone
sustain(0.0, A(4) - 0.6, [45, 52, 57, 64], 0.4, 1000)
pianoline(0.3, A(4) - 0.6, sad, 1.0, 0.6)
# 4-8 office friends: warm light groove
groove(A(4) - 0.4, A(9) - 0.6, 98, warm, melW, kit='light', gain=0.7)
# 9-15 the December night: soft piano + pad, swell on the kiss
pianoline(A(9) - 0.4, A(16) - 0.6, warm, 0.9, 0.7)
sustain(A(14) - 0.2, A(16) - 0.6, [48, 55, 64, 67, 72], 0.4, 1500)
put(music, bell(NOTE(84), 2.5), AT(12, 0.85), 0.25)
# 16-20 January cold shoulder: sad piano, stop on "huwag mo na akong lapitan"
pianoline(A(16) - 0.4, AT(20, 0.6), sad, 0.95, 0.7)
# 21-24 Celine: sassy groove, drone on the reveal
groove(A(21) - 0.3, A(23) - 0.2, 104, plot, None, kit='light', gain=0.55)
put(music, drone(NOTE(33), A(25) - A(23)), A(23) - 0.2, 0.45)
# 25-28 crying, Jonas comforts: piano
pianoline(A(25) - 0.4, A(29) - 0.6, sad, 1.0, 0.75)
sustain(A(28) - 0.2, A(29) - 0.6, [48, 55, 64, 67], 0.35, 1200)
# 29-34 the stolen idea: suspense drone
put(music, drone(NOTE(33), A(35) - A(29)), A(29) - 0.4, 0.5)
# 35-39 the plan: suspense groove
groove(A(35) - 0.4, A(40) - 0.6, 96, plot, None, kit='light', gain=0.6)
# 40-48 the pitch: drone, pulse builds to the reveal
put(music, drone(NOTE(33), A(43) - A(40) + 0.3), A(40) - 0.4, 0.45)
sustain(A(43) - 0.1, A(49) - 0.3, [45, 52, 57, 60, 64], 0.4, 1100)
# 49-54 karma: comedy/brass groove
groove(A(49) - 0.3, A(54) - 0.3, 112, win, melV, gain=0.7)
# 55-59 the last talk: piano, walk away on a warm pad
pianoline(A(55) - 0.4, A(59) - 0.2, sad, 1.0, 0.7)
sustain(A(59) - 0.2, A(60) - 0.6, [48, 55, 64, 67, 72], 0.45, 1500)
# 60-63 the win: brass march
groove(A(60) - 0.3, A(64) - 0.6, 116, win, melV, gain=0.9)
# 64-66 new December: warm ending
pianoline(A(64) - 0.4, A(66), warm, 0.9, 0.7)
groove(A(66) - 0.2, B(66) + 0.4, 92, warm, melW, kit='light', gain=0.55)
put(music, pad([NOTE(m) for m in (48, 60, 64, 67, 72)], 3.8, 1600), B(66) + 0.2, 0.6)
put(music, bell(NOTE(84), 3.0), B(66) + 0.4, 0.3)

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

scene_start = [4, 9, 16, 21, 25, 29, 35, 40, 49, 55, 60, 64]
for i in scene_start: put(sfx, whoosh(), A(i) - 0.6, 0.5)
put(sfx, murmur(A(4) - 0.3, 0.1), 0.0, 0.35)                  # hallway
for k in range(6): put(sfx, click(), A(2) + 0.2 + k * 0.45, 0.35)   # footsteps passing
put(sfx, murmur(A(9) - A(4), 0.2), A(4) - 0.4, 0.45)          # office
for k in range(4): put(sfx, click(), AT(4, 0.3) + k * 0.18, 0.4)   # typing
put(sfx, rain(A(16) - A(9) + 0.4), A(9) - 0.4, 0.6)            # rain, brownout night
put(sfx, impact(), A(9) + 0.8, 0.15)                          # thunder-ish
put(sfx, paper(), A(11) + 0.2, 0.5)
for k in range(3): put(sfx, pen(), AT(13, 0.45 + k * 0.15), 0.55)
put(sfx, sparkle(), AT(14, 0.85), 0.35)
put(sfx, murmur(A(21) - A(16), 0.16), A(16) - 0.4, 0.4)
put(sfx, buzz(0.8), A(16) + 0.5, 0.35)                        # unanswered chat
put(sfx, impact(), AT(20, 0.75), 0.45)                        # "huwag mo na akong lapitan"
put(sfx, door(), A(21) - 0.5, 0.45)                           # Celine enters
put(sfx, impact(), A(23) + 0.05, 0.5)                         # "Babe."
put(sfx, laugh(1.2, 4), AT(24, 0.55), 0.35)
put(sfx, door(), A(26) - 0.2, 0.35)                           # Jonas knocks
put(sfx, murmur(A(32) - A(29), 0.12), A(29) - 0.3, 0.35)      # meeting room
put(sfx, impact(), A(31) + 0.05, 0.6)                         # "Ang sketch ko."
put(sfx, impact(), AT(33, 0.2), 0.35)                         # "Patunayan mo."
put(sfx, rain(A(40) - A(35)), A(35) - 0.4, 0.25)
for k in range(5): put(sfx, click(), AT(36, 0.15) + k * 0.2, 0.45)
put(sfx, ding(), AT(36, 0.35), 0.4)
put(sfx, sparkle(), AT(38, 0.7), 0.4)
put(sfx, murmur(A(55) - A(40), 0.08), A(40) - 0.3, 0.3)       # boardroom
put(sfx, gasp(10), A(43) + 0.1, 0.5)                          # Dani stands
put(sfx, impact(), AT(43, 0.75), 0.7)                         # "D po... para sa Danica."
put(sfx, ding(), A(45) + 0.6, 0.4); put(sfx, paper(), A(46) + 0.4, 0.55)
put(sfx, impact(), AT(47, 0.8), 0.6)                          # "Ikaw ba si P?"
put(sfx, gasp(14), A(49) - 0.1, 0.55)
put(sfx, slam(), AT(51, 0.85), 0.5)                           # "We're done."
put(sfx, pen(), AT(53, 0.7), 0.6)
put(sfx, pop(), A(54), 0.35)
for k in range(8): put(sfx, click(), A(59) + 0.2 + k * 0.5, 0.35)  # walking away
put(sfx, cheer(B(60) - A(60) + 2.0), AT(60, 0.7), 0.7)
put(sfx, applause(B(60) - A(60) + 2.5), AT(60, 0.75), 0.55)
put(sfx, murmur(A(64) - A(61), 0.15), A(61) - 0.3, 0.4)        # EDSA traffic
put(sfx, sparkle(), A(61) + 0.4, 0.45)
put(sfx, murmur(B(66) - A(64) + 3, 0.1), A(64) - 0.3, 0.3)     # rooftop party
put(sfx, paper(), AT(64, 0.4), 0.5)                           # gift
put(sfx, sparkle(), B(66) + 0.3, 0.5)

os.makedirs('out', exist_ok=True)
for name, x in (('music', music), ('sfx', sfx)):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(f'out/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print('wrote out/music.wav out/sfx.wav', round(N / SR, 1), 's')
