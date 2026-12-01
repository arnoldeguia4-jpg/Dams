# Original zumba/cumbia-style beat for "Zumba sa Silong" (125 BPM, 48 s) -> out/mix.wav. No voice in this video.
import numpy as np, wave
SR = 48000; BPM = 125; B = 60 / BPM; TOTAL = 1440 / 30; N = int(TOTAL * SR)
rng = np.random.default_rng(7); out = np.zeros(N)
t_ = lambda d: np.arange(int(d * SR)) / SR
def env(n, a=0.003, d=0.15): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def put(x, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(x))
    if 0 <= i < N: out[i:j] += g * x[: j - i]
def kick(): t = t_(0.35); return np.sin(2 * np.pi * (50 + 110 * np.exp(-t * 30)) * t) * env(len(t), 0.001, 0.14)
def clap(): n = len(t_(0.2)); x = rng.standard_normal(n); x = np.convolve(x, np.ones(6) / 6, 'same') - np.convolve(x, np.ones(40) / 40, 'same'); return x * env(n, 0.002, 0.06) * 1.6
def hat(o=False): n = len(t_(0.12 if o else 0.05)); x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(4) / 4, 'same'); return x * env(n, 0.001, 0.05 if o else 0.015) * 0.5
def guiro(): n = len(t_(0.16)); x = rng.standard_normal(n) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * np.arange(n) / SR))); x = x - np.convolve(x, np.ones(3) / 3, 'same'); return x * env(n, 0.01, 0.08) * 0.4
def bass(fr, d): t = t_(d); return (np.sin(2 * np.pi * fr * t) + 0.3 * np.sin(4 * np.pi * fr * t)) * env(len(t), 0.004, d * 0.6)
def lead(fr, d): t = t_(d); x = sum(np.sign(np.sin(2 * np.pi * fr * h * t * (1 + 0.003 * k))) / h for k, h in enumerate([1, 1, 2])) ; x = np.convolve(x, np.ones(8) / 8, 'same'); return x * env(len(t), 0.005, d * 0.7) * 0.35
def stab(frs, d=0.18): t = t_(d); x = sum(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) for f in frs); return x * env(len(t), 0.003, 0.08) * 0.3
def whoosh(d=0.7): n = len(t_(d)); x = rng.standard_normal(n); x = np.convolve(x, np.ones(20) / 20, 'same'); w = np.sin(np.linspace(0, np.pi, n)) ** 2; return x * w * 0.6
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [55, 60, 64]), (43, [55, 59, 62])]   # Am F C G
hook = [76, 74, 72, 74, 76, 79, 76, 74, 72, 72, 74, 72, 69, 67, 69, 72]
nb = int(TOTAL / B) + 1
for b in range(nb):
    t0 = 0.05 + b * B
    if t0 > TOTAL - 0.5: break
    bar, beat = divmod(b, 4); root, ch = prog[bar % 4]
    intro = b < 8; outro = t0 > 1290 / 30 and t0 < 1350 / 30
    if not outro:
        put(kick(), t0, 1.0)
        if beat in (1, 3) and not intro: put(clap(), t0, 0.55)
        for h in range(2): put(hat(h == 1), t0 + h * B / 2, 0.5)
        if b % 2 == 0 and not intro: put(guiro(), t0 + B * 0.5, 0.6)
        # cumbia bass: root on 1, fifth on the and of 2
        put(bass(NOTE(root), B * 0.9), t0, 0.7 if beat in (0, 2) else 0.0)
        if beat in (1, 3): put(bass(NOTE(root + 7), B * 0.45), t0 + B * 0.5, 0.55)
        if beat in (1, 3): put(stab([NOTE(m) for m in ch]), t0 + B * 0.5, 0.6)
        if b >= 16 and (bar // 4) % 2 == 0:
            for k in range(4): put(lead(NOTE(hook[(beat * 4 + k) % 16]), B / 4), t0 + k * B / 4, 0.45)
put(whoosh(0.8), 1290 / 30, 0.8); put(whoosh(0.6), 1322 / 30, 0.6)
# fade the last 0.6 s
f = int(0.6 * SR); out[-f:] *= np.linspace(1, 0, f)
out = out / np.abs(out).max() * 0.8
with wave.open('out/mix.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('beat written', TOTAL)
