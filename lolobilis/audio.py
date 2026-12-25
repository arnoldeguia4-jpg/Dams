# Synthesized stems for "Si Lolo Ben at ang 100 Metro" (100 s): out/music.wav and out/sfx.wav.
# Music follows the scenes: tense slow-mo pulse (cold open) -> tape stop on PAUSE -> rewind -> bouncy registration ->
# mysterious secret -> nostalgic dawn piano -> race-day tension -> sparse "science" plucks + riser (wind-up) ->
# silence on the BANG freeze -> fast drums (the race) -> slow-mo swell + hit on the ribbon -> cap theme -> playful button.
import numpy as np, wave, os
SR = 48000; DUR = 100.0; N = int(DUR * SR)
rng = np.random.default_rng(23)
os.makedirs('out', exist_ok=True)
t_ = lambda d: np.arange(int(d * SR)) / SR
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def lpv(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (f / cut) ** 4); return np.fft.irfft(X, len(x))
def hpv(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (cut / np.maximum(f, 1)) ** 4); return np.fft.irfft(X, len(x))
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0: return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += g * x
def piano(m, d=2.0, vel=1.0):
    f = NOTE(m); t = t_(d); x = np.zeros(len(t))
    for k, a in enumerate([1, 0.45, 0.22, 0.12, 0.06], 1): x += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.0 + 0.6 * k))
    return x * np.minimum(1, t / 0.005) * vel * 0.3
def pluck(m, d=0.5, vel=1.0):
    f = NOTE(m); t = t_(d); x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.15 * np.sign(np.sin(2 * np.pi * f * t))
    return x * np.exp(-t * 9) * np.minimum(1, t / 0.003) * vel * 0.22
def pad(ms, d, cut=1400):
    t = t_(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-0.1, 0.1): x += np.sin(2 * np.pi * NOTE(m) * (1 + det / 100) * t + rng.random() * 6) + 0.3 * np.sin(4 * np.pi * NOTE(m) * t)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6); return lpv(x * a, cut) / len(ms) * 0.12
def bass(m, d, vel=1.0):
    t = t_(d); f = NOTE(m); x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t); return x * np.minimum(1, t / 0.01) * np.exp(-t * 3) * 0.35 * vel
def kick(g=1.0):
    t = t_(0.35); f = 45 + 110 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.9 * g
def snare(g=1.0):
    t = t_(0.22); return (hpv(rng.standard_normal(len(t)), 1500) * 0.6 + np.sin(2 * np.pi * 190 * t) * 0.4) * np.exp(-t * 16) * 0.55 * g
def hat(g=1.0):
    t = t_(0.06); return hpv(rng.standard_normal(len(t)), 7000) * np.exp(-t * 70) * 0.3 * g
def noise(d, lo, hi, env):
    x = rng.standard_normal(int(d * SR)); x = lpv(hpv(x, lo), hi); return x * env(np.linspace(0, 1, len(x)))

music = np.zeros(N)
# --- 0-12.6 cold open: slow heartbeat pulse + low drone, rising
for k in range(16): s = 0.2 + k * 0.78; put(music, kick(0.9), s); put(music, kick(0.5), s + 0.24)
put(music, pad([38, 45, 50], 12.8, 900), 0.0, 1.3); put(music, pad([62, 69], 6.5, 2200), 6.2, 0.8)
# --- 12.6-14.6 PAUSE: music cut (tape stop handled in SFX); 14.6-16.8 rewind warble
tw = t_(2.2); put(music, np.sin(2 * np.pi * np.cumsum(600 + 400 * np.sin(tw * 31)) / SR) * 0.05 * np.hanning(len(tw)), 14.6)
# --- 16.8-32.9 registration: bouncy major (C F G C), pluck melody + light drums at 116 bpm
bt = 60 / 116; prog = [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55]]
mel = [72, 76, 79, 76, 77, 81, 79, 77, 74, 79, 77, 74, 76, 72, 74, 76]
k = 0; s = 16.8
while s < 32.8:
    bar = int((s - 16.8) / (bt * 4)) % 4; ch = prog[bar]
    put(music, bass(ch[0] - 12, bt * 0.9), s); put(music, hat(0.8), s + bt / 2)
    if k % 2 == 0: put(music, kick(0.55), s)
    else: put(music, snare(0.4), s)
    put(music, pluck(mel[k % 16], 0.45, 0.85), s); put(music, pluck(ch[(k + 1) % 3] + 12, 0.3, 0.4), s + bt / 2)
    s += bt; k += 1
# --- 32.9-35.5 secret: mysterious minor pad + celesta-ish notes
put(music, pad([45, 48, 52, 56], 2.9, 1800), 32.8, 1.2)
for j, m in enumerate([81, 80, 76, 72]): put(music, piano(m + 12, 1.2, 0.5), 33.0 + j * 0.55)
# --- 35.5-51.5 dawn flashback: warm nostalgic piano (Am F C G) ; montage ticks
beat = 60 / 84; chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
s = 35.5; n = 0
while s < 51.4:
    ch = chords[int((s - 35.5) / (beat * 4)) % 4]
    if n % 4 == 0: put(music, pad(ch, beat * 4 + 0.6), s, 0.9)
    put(music, piano(ch[n % 3] if n % 4 else ch[0] - 12, 1.8, 0.6), s); s += beat; n += 1
for j, m in enumerate([76, 74, 72, 74, 76, 79, 76]): put(music, piano(m, 2.4, 0.8), 36.0 + j * 2.1)
# --- 51.5-60.2 race day tension: bass ostinato + toms
s = 51.5; n = 0
while s < 60.1:
    put(music, bass([45, 45, 48, 45][n % 4] - 12, 0.3, 0.9), s); put(music, hat(0.6), s + 0.13)
    if n % 4 == 0: put(music, kick(0.7), s)
    s += 0.26; n += 1
put(music, pad([45, 52, 57], 8.8, 1100), 51.5, 0.9)
# --- 60.2-70.7 science plucks; 70.7-73.28 wind-up riser
s = 60.2; n = 0; arp = [69, 72, 76, 81, 76, 72]
while s < 70.6: put(music, pluck(arp[n % 6], 0.35, 0.6), s); s += 0.21; n += 1
put(music, pad([45, 52, 57], 10.6, 900), 60.2, 0.8)
rise = t_(2.55); put(music, np.sin(2 * np.pi * np.cumsum(200 + 900 * (rise / 2.55) ** 2) / SR) * 0.08 * (rise / 2.55) ** 2, 70.7)
put(music, noise(2.55, 400, 6000, lambda u: u ** 3 * 0.25), 70.7)
for j in range(10): put(music, snare(0.2 + 0.07 * j), 71.8 + j * 0.145)
# --- 73.28-73.85 frozen: silence (ring in SFX). 73.85-78.1 the race: fast drums 150 bpm + driving bass
bt = 60 / 150; s = 73.85; n = 0
while s < 78.05:
    put(music, kick(0.95) if n % 2 == 0 else snare(0.7), s); put(music, hat(0.9), s + bt / 2); put(music, bass([45, 45, 52, 50][(n // 2) % 4] - 12, bt * 0.95), s)
    if n % 2 == 0: put(music, pluck([81, 79, 76, 79][(n // 2) % 4], 0.3, 0.7), s)
    s += bt; n += 1
# --- 78.1-82.9 slow-mo swell; hit at the ribbon (81.0); timer chord
put(music, pad([45, 52, 57, 64, 69], 3.0, 2500), 78.1, 1.2); put(music, pad([41, 48, 53, 60, 65], 2.0, 2800), 81.0, 1.2)
put(music, kick(1.0), 81.0); put(music, snare(0.8), 81.0)
# --- 82.9-88.3 the cap comes back: triumphant major theme
for j, (ch, m) in enumerate([([48, 52, 55], 76), ([53, 57, 60], 77), ([55, 59, 62], 79), ([48, 52, 55, 60], 84)]):
    put(music, pad(ch, 1.6, 2400), 82.9 + j * 1.35, 1.0); put(music, piano(m, 2.4, 0.9), 82.95 + j * 1.35); put(music, piano(m - 12, 2.4, 0.6), 82.95 + j * 1.35)
# --- 88.3-93.7 the question: playful pizzicato, sly; 93.7-100 button
s = 88.3; n = 0; sly = [69, 72, 71, 69, 76, 74, 72, 71]
while s < 93.6: put(music, pluck(sly[n % 8], 0.3, 0.6), s); put(music, pluck(45 if n % 2 == 0 else 52, 0.25, 0.5), s); s += 0.34; n += 1
bt = 60 / 132; s = 95.8; n = 0
while s < 99.0: put(music, kick(0.7) if n % 2 == 0 else snare(0.5), s); put(music, pluck([72, 76, 79, 84][n % 4], 0.25, 0.7), s); s += bt; n += 1
for j, m in enumerate([72, 76, 79, 84]): put(music, piano(m, 1.8, 0.9), 99.0 + j * 0.0)
# gate: tape-stop cut on PAUSE and the BANG freeze
gate = np.ones(N)
def cut(a, b, fi=0.03, fo=0.15):
    i0, i1 = int(a * SR), int(b * SR); gate[i0 - int(fi * SR):i0] *= np.linspace(1, 0, int(fi * SR)); gate[i0:i1] = 0; gate[i1:i1 + int(fo * SR)] *= np.linspace(0, 1, int(fo * SR))
cut(12.75, 14.6); cut(73.3, 73.85, 0.01, 0.01)
music *= gate
wet = np.zeros(N)
for d, g in [(0.09, 0.3), (0.19, 0.2), (0.33, 0.12)]: k = int(d * SR); wet[k:] += music[:-k] * g
music = lpv(music + wet, 9000)
f0 = int(99.3 * SR); music[f0:] *= np.linspace(1, 0, N - f0)

# ---------------- SFX ----------------
sfx = np.zeros(N)
crowd = lambda d, g=0.3: noise(d, 300, 2500, lambda u: (0.6 + 0.4 * np.sin(u * 40 + rng.random() * 6)) * np.minimum(1, u * 8) * np.minimum(1, (1 - u) * 8)) * g
put(sfx, crowd(12.6, 0.28), 0.0)                                   # finish-line crowd under the cold open
tw = t_(0.6); put(sfx, np.sin(2 * np.pi * np.cumsum(300 * np.exp(-tw * 6)) / SR) * np.exp(-tw * 3) * 0.6, 12.68)   # tape stop
put(sfx, noise(2.2, 800, 9000, lambda u: (0.3 + 0.7 * u) * np.minimum(1, (1 - u) * 10)) * 0.4, 14.6)             # rewind whoosh
def chirp(f0=3200):
    t = t_(0.09); f = f0 + 1400 * np.sin(np.pi * t / 0.09); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.09) * 0.2
for k in range(18): s = 16.9 + rng.random() * 15; put(sfx, chirp(2800 + rng.random() * 1500), s)
put(sfx, crowd(16, 0.12), 16.8)
def tok(g=0.6):
    t = t_(0.08); return (np.sin(2 * np.pi * 900 * t) * 0.6 + hpv(rng.standard_normal(len(t)), 2000) * 0.3) * np.exp(-t * 55) * g
for k in range(8): put(sfx, tok(0.45), 26.9 + k * 0.62)                        # cane taps walking in
put(sfx, tok(0.9), 29.3); put(sfx, crowd(2.3, 0.4), 30.8)                     # "May tungkod." + the laugh
def engine(d, pitch=1.0):
    t = t_(d); f = 38 * pitch * (1 + 0.05 * np.sin(t * 9)); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR)
    return lpv(x, 600) * 0.35
eng = engine(7.0); env = np.interp(np.linspace(0, 7, len(eng)), [0, 2.8, 3.5, 4.3, 7], [0.1, 0.8, 1.0, 0.6, 0.05]); put(sfx, eng * env, 36.0)
def honk(d=0.25):
    t = t_(d); return (np.sign(np.sin(2 * np.pi * 420 * t)) + np.sign(np.sin(2 * np.pi * 530 * t))) * 0.15 * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.02)
put(sfx, lpv(honk(), 3000), 38.9); put(sfx, lpv(honk(), 3000), 39.25)
for k in range(14): put(sfx, tok(0.25), 39.1 + k * 0.28)                      # running steps
for s in (43.3, 44.02, 44.74, 45.46, 46.4): put(sfx, noise(0.35, 500, 7000, lambda u: np.sin(np.pi * u) ** 2) * 0.5, s - 0.12)
for k in range(30): put(sfx, hpv(rng.standard_normal(int(0.015 * SR)), 4000) * np.exp(-np.arange(int(0.015 * SR)) / 150) * 0.4, 43.4 + k * 0.095)   # counter ticks
put(sfx, noise(1.0, 600, 5000, lambda u: np.sin(np.pi * u) ** 2 * (0.5 + 0.5 * np.sin(u * 60))) * 0.35, 47.0)     # cap flutter
put(sfx, lpv(rng.standard_normal(int(0.1 * SR)), 400) * np.exp(-np.arange(int(0.1 * SR)) / 800) * 0.6, 49.35)  # cap lands
put(sfx, crowd(4.3, 0.3), 51.5)                                                 # they laugh on race day
put(sfx, noise(0.5, 300, 6000, lambda u: u ** 2) * 0.5, 55.6)                   # zoom into the eye
put(sfx, tok(1.0), 58.3); put(sfx, lpv(rng.standard_normal(int(0.2 * SR)), 900) * np.exp(-np.arange(int(0.2 * SR)) / 2000) * 0.5, 58.31)
def pop():
    t = t_(0.15); return np.sin(2 * np.pi * np.cumsum(500 + 900 * t / 0.15) / SR) * np.exp(-t * 18) * 0.4
put(sfx, pop(), 64.15); put(sfx, pop(), 65.95)
bang = np.concatenate([hpv(rng.standard_normal(int(0.05 * SR)), 300) * 1.0, np.zeros(1)]); bang_t = t_(1.2)
bang = np.pad(bang, (0, len(bang_t) - len(bang))) ; echo = np.zeros_like(bang)
for d, g in [(0.12, 0.5), (0.27, 0.3), (0.45, 0.18), (0.7, 0.1)]: k = int(d * SR); echo[k:] += bang[:-k] * g
put(sfx, lpv(bang + echo, 5000), 73.28, 1.0)
put(sfx, kick(1.0), 73.32); put(sfx, noise(0.3, 200, 4000, lambda u: np.exp(-u * 5)) * 0.8, 73.32)          # launch boom
tr = t_(0.55); put(sfx, np.sin(2 * np.pi * 3100 * tr) * 0.06 * np.minimum(1, tr / 0.05), 73.35)            # frozen ring
put(sfx, noise(4.2, 300, 3000, lambda u: 0.6 + 0.4 * np.sin(u * 20)) * 0.3, 73.85)                         # wind of the sprint
for k in range(28): put(sfx, tok(0.3), 73.9 + k * 0.15)
put(sfx, crowd(4.0, 0.35), 74.0)
put(sfx, noise(0.25, 1500, 9000, lambda u: np.exp(-u * 8)) * 0.6, 81.0)        # ribbon snap
put(sfx, crowd(3.0, 0.5), 81.05)
bz = t_(0.5); put(sfx, np.sign(np.sin(2 * np.pi * 880 * bz)) * 0.12 * np.minimum(1, (0.5 - bz) / 0.02), 81.5)  # timer buzzer
put(sfx, lpv(rng.standard_normal(int(0.06 * SR)), 1200) * np.exp(-np.arange(int(0.06 * SR)) / 500) * 0.7, 87.37)   # catch
put(sfx, crowd(1.5, 0.45), 86.9)
eng = engine(4.2, 1.2); put(sfx, eng * np.interp(np.linspace(0, 4.2, len(eng)), [0, 1.8, 2.6, 4.2], [0.2, 1.0, 0.7, 0.1]), 94.0)
put(sfx, lpv(honk(0.2), 3000), 96.0); put(sfx, noise(0.6, 400, 8000, lambda u: np.sin(np.pi * u) ** 2) * 0.6, 96.35)

def save(p, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('out/music.wav', music); save('out/sfx.wav', sfx); print('ok', DUR)
