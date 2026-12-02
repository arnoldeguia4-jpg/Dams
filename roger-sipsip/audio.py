# Music bed (quirky pizzicato loop) + SFX for "Ano Ka Noon?" -> out/music.wav, out/sfx.wav
import numpy as np, wave, re, subprocess
SR = 48000
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'voice.mp3'])); N = int(dur * SR) + SR
music = np.zeros(N); sfx = np.zeros(N); rng = np.random.default_rng(3)
t_ = lambda d: np.arange(int(d * SR)) / SR
def env(n, a=0.003, d=0.15): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def put(buf, x, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(x))
    if 0 <= i < N: buf[i:j] += g * x[: j - i]
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(fr, d=0.25): t = t_(d); return (np.sin(2 * np.pi * fr * t) + 0.4 * np.sin(4 * np.pi * fr * t) + 0.15 * np.sin(6 * np.pi * fr * t)) * env(len(t), 0.002, 0.07)
def bass(fr, d=0.3): t = t_(d); return np.sin(2 * np.pi * fr * t) * env(len(t), 0.004, 0.12)
def tick(): n = len(t_(0.04)); x = rng.standard_normal(n); x -= np.convolve(x, np.ones(4) / 4, 'same'); return x * env(n, 0.0005, 0.01) * 0.4
BPM = 112; B = 60 / BPM
prog = [(48, [64, 67, 72]), (45, [64, 69, 72]), (41, [65, 69, 72]), (43, [62, 67, 71])]
mel = [72, None, 74, 76, None, 74, 72, 67, 69, None, 72, None, 71, 69, 67, None]
for b in range(int(dur / B)):
    t0 = b * B; bar = b // 4; root, ch = prog[bar % 4]
    put(music, bass(NOTE(root - 12 + (7 if b % 2 else 0))), t0, 0.8)
    put(music, tick(), t0 + B / 2, 0.6)
    for k in range(2):
        m = mel[(b * 2 + k) % 16]
        if m: put(music, pluck(NOTE(m)), t0 + k * B / 2, 0.35)
    if b % 2 == 0: put(music, sum(pluck(NOTE(n), 0.4) for n in ch) * 0.3, t0, 0.5)
# SFX: a pop on every card, plus hits/stings on key moments
def pop(): t = t_(0.09); return np.sin(2 * np.pi * (500 + 900 * np.exp(-t * 40)) * t) * env(len(t), 0.001, 0.03)
def whoosh(d=0.35): n = len(t_(d)); x = np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same'); return x * np.sin(np.linspace(0, np.pi, n)) ** 2 * 1.5
def hit(): t = t_(0.5); return np.sin(2 * np.pi * (60 + 80 * np.exp(-t * 20)) * t) * env(len(t), 0.001, 0.2) + np.convolve(rng.standard_normal(len(t)), np.ones(8) / 8, 'same') * env(len(t), 0.001, 0.05) * 0.6
def buzz(): t = t_(0.4); return np.sign(np.sin(2 * np.pi * 110 * t)) * env(len(t), 0.005, 0.25) * 0.35
def ding(): t = t_(0.9); return (np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2352 * t)) * env(len(t), 0.001, 0.3)
def tock(): t = t_(0.08); return np.sin(2 * np.pi * 900 * t) * env(len(t), 0.0005, 0.02)
js = open('web/main.js').read()
cards = [int(x) for x in re.findall(r"^\s*K\((\d+),", js, re.M)]
F = lambda f: f / 30
for a in cards[1:]: put(sfx, whoosh(), F(a) - 0.12, 0.25); put(sfx, pop(), F(a), 0.4)
for a in (663, 1208, 1538, 1871): put(sfx, hit(), F(a), 0.7)
for a in (113, 1192, 1508, 2424, 3093): put(sfx, buzz(), F(a), 0.5)
for a in (939, 3063): put(sfx, ding(), F(a), 0.4)
for a in range(332, 484, 30): put(sfx, tock(), F(a), 0.35)
for a in (332, 359, 385, 448, 3236, 3254, 3274, 3290, 779, 808, 1319, 1348, 2014, 2059, 137): put(sfx, pop(), F(a), 0.4)
put(sfx, hit(), F(2110), 0.5); put(sfx, ding(), F(2116), 0.4); put(sfx, pop(), F(3340), 0.5)
# music ducks out on the hook and at "ang pinakamasakit…"
def duck(a, b, lvl): i, j = int(F(a) * SR), int(F(b) * SR); music[i:j] *= lvl
duck(1786, 1871, 0.2)
f = int(1.0 * SR); music[int(dur * SR) - f:int(dur * SR)] *= np.linspace(1, 0, f); music[int(dur * SR):] = 0
def wr(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.8
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
wr('out/music.wav', music[:int(dur * SR)]); wr('out/sfx.wav', sfx[:int(dur * SR)]); print('stems', len(cards), 'cards')
