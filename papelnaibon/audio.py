# Synthesized stems for "Ang Ika-100 na Papel na Ibon": out/music.wav (slow felt-piano + pad, silent in the empty
# morning room, lifts to a major key in the park) and out/sfx.wav (heart monitor, street, paper, birds).
import numpy as np, wave, os
SR = 48000; DUR = 72.5; N = int(DUR * SR)
rng = np.random.default_rng(11)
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

def piano(m, d=3.0, vel=1.0):
    f = NOTE(m); t = t_(d); x = np.zeros(len(t))
    for k, a in enumerate([1, 0.45, 0.22, 0.12, 0.06], 1):
        x += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (0.9 + 0.5 * k))
    att = np.minimum(1, t / 0.006); hammer = hpv(rng.standard_normal(len(t)), 2000) * np.exp(-t * 60) * 0.02
    return (x * att + hammer) * vel * 0.3
def pad(ms, d):
    t = t_(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-0.08, 0.08): x += np.sin(2 * np.pi * NOTE(m) * (1 + det / 100) * t + rng.random() * 6)
    a = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)
    return lpv(x * a, 1200) / len(ms) * 0.12

music = np.zeros(N)
beat = 60 / 66
# chord timeline (start s, root-voiced chord, melody notes): Am F C G minor story; park section in C major brighter
A = [(0, [57, 60, 64], [76, 74, 72]), (4.36, [53, 57, 60], [72, 74, 76]), (8.0, [48, 55, 60], [79, 76]), (10.6, [55, 59, 62], [74, 72, 74]),
     (15.2, [57, 60, 64], [72, 76, 79]), (19.6, [53, 57, 60], [81, 79, 76, 77]), (21.4, [57, 60, 64], [76]), (24.0, [52, 56, 59], [71, 68]),
     (26.8, [53, 57, 60], [72, 69]), (31.1, [50, 53, 57], [69, 65]), (36.1, [52, 56, 59], [71, 68, 71]), (39.0, [45, 52, 57], [64])]
B = [(45.0, [53, 57, 60], [69]), (48.5, [50, 53, 57], [65, 69]), (50.1, [53, 57, 60], [72, 69, 65]), (53.0, [55, 59, 62], [71, 67]),
     (55.9, [48, 52, 55], [72, 76]), (58.4, [53, 57, 60], [77, 76, 72]), (61.4, [48, 52, 55], [79, 76, 72]), (64.0, [55, 59, 62], [74, 79]),
     (67.3, [53, 57, 60], [77, 76]), (69.0, [48, 52, 55, 60], [72])]
def lay(sect, end):
    for i, (s, ch, mel) in enumerate(sect):
        e = sect[i + 1][0] if i + 1 < len(sect) else end
        put(music, pad(ch, e - s + 1.0), s, 1.0)
        n = 0; tt = s
        while tt < e - 0.05:  # broken-chord arpeggio
            put(music, piano(ch[n % len(ch)] - 12 if n % 4 == 0 else ch[n % len(ch)], 2.4, 0.55 if n % 4 else 0.75), tt); n += 1; tt += beat
        for k, m in enumerate(mel): put(music, piano(m, 3.2, 0.9), s + k * (e - s) / len(mel) + 0.02)
lay(A, 41.0); lay(B, 72.5)
# the twist: music falls away before "Kinaumagahan" and is silent in the empty room until the letter
fade = np.ones(N); i0, i1 = int(40.6 * SR), int(41.7 * SR); fade[i0:i1] = np.linspace(1, 0, i1 - i0); fade[i1:int(45.0 * SR)] = 0
j0, j1 = int(45.0 * SR), int(46.5 * SR); fade[j0:j1] = np.linspace(0, 1, j1 - j0)
f0 = int(70.5 * SR); fade[f0:] = np.linspace(1, 0, N - f0); music *= fade
# soft reverb-ish tail: a few decaying echoes
wet = np.zeros(N)
for d, g in [(0.11, 0.35), (0.23, 0.25), (0.37, 0.18), (0.6, 0.1)]: k = int(d * SR); wet[k:] += music[:-k] * g
music = lpv(music + wet, 6000)

# ---------------- SFX ----------------
sfx = np.zeros(N)
def beep():
    t = t_(0.12); return np.sin(2 * np.pi * 1000 * t) * np.minimum(1, t / 0.004) * np.exp(-t * 30) * 0.35
for a, b, per in [(0.0, 10.5, 1.0), (15.2, 21.3, 1.0), (21.4, 41.0, 1.25)]:
    tt = a + 0.3
    while tt < b: put(sfx, beep(), tt, 0.6 if a < 21 else 0.45); tt += per
def rustle(d=0.5, g=0.4):
    n = int(d * SR); x = hpv(rng.standard_normal(n), 2500) * (np.abs(np.sin(np.linspace(0, 9, n))) ** 2) * np.minimum(1, np.linspace(0, 6, n)) * np.minimum(1, np.linspace(6, 0, n)); return x * g
for s in (1.5, 2.6, 15.6, 16.3, 17.2, 46.5, 48.6, 49.0, 58.6, 60.2): put(sfx, rustle(), s)
# street at dusk: low rumble + a passing car
amb = lpv(rng.standard_normal(int(4.7 * SR)), 300) * 0.25; amb *= np.minimum(1, np.linspace(0, 4, len(amb))) * np.minimum(1, np.linspace(4, 0, len(amb))); put(sfx, amb, 10.6)
car = lpv(rng.standard_normal(int(2.5 * SR)), 500) * np.hanning(int(2.5 * SR)) * 0.6; put(sfx, car, 11.8)
# morning: a clock tick in the silence
for k in range(7): put(sfx, hpv(rng.standard_normal(int(0.02 * SR)), 3000) * np.exp(-np.arange(int(0.02 * SR)) / 200) * 0.5, 41.9 + k * 0.5)
# park: birds and a breeze
def chirp(f0=3200):
    t = t_(0.09); f = f0 + 1400 * np.sin(np.pi * t / 0.09); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.09) * 0.25
for k in range(40): s = 56 + rng.random() * 16; [put(sfx, chirp(2800 + rng.random() * 1500), s + j * 0.11) for j in range(int(1 + rng.random() * 3))]
breeze = lpv(rng.standard_normal(int(16.5 * SR)), 700) * 0.18; breeze *= np.minimum(1, np.linspace(0, 5, len(breeze))) * np.minimum(1, np.linspace(5, 0, len(breeze))); put(sfx, breeze, 55.9)
# a little "lift" chime when Kiko takes the 100th crane
for k, m in enumerate([84, 88, 91, 96]): put(sfx, piano(m, 2.0, 0.6), 60.6 + k * 0.09)

def save(p, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('out/music.wav', music); save('out/sfx.wav', sfx); print('ok', DUR)
