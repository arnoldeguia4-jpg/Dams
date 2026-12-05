# python3 music.py -> out/music.wav + out/sfx.wav (synthesized, royalty-free; no samples)
# Emotional piano + string pad score driven by work/music.json:
#   {"bpm": 68, "mood": "sad"|"sweet", "climax": 41.0, "silence": [[52.3, 54.0]], "end_fade": 3.0,
#    "sfx": [["rain", 0.0, 12.0], ["heartbeat", 30.5], ["chime", 44.0], ["whoosh", 20.1], ["door", 8.2], ["phone", 15.0]]}
# - before "climax": soft broken-chord piano only; from climax: pad strings swell in, melody an octave up
# - inside each "silence" window the music drops out (the big line / confession lands on silence)
import json, subprocess, numpy as np, wave, os
SR = 48000
dur = json.load(open('work/segments.json'))['duration'] if os.path.exists('work/segments.json') else float(
    subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'voice.mp3']))
C = json.load(open('work/music.json')) if os.path.exists('work/music.json') else {}
bpm = C.get('bpm', 68); beat = 60 / bpm; climax = C.get('climax', dur * 0.7)
N = int(dur * SR) + SR; rng = np.random.default_rng(3)
t_ = lambda d: np.arange(int(d * SR)) / SR
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if 0 <= i < len(buf): x = x[:len(buf) - i]; buf[i:i + len(x)] += g * x
def lpv(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (f / cut) ** 4); return np.fft.irfft(X, len(x))
def hpv(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (cut / np.maximum(f, 1)) ** 4); return np.fft.irfft(X, len(x))
def piano(f, d=2.4):
    t = t_(d); x = sum((0.6 ** k) * np.sin(2 * np.pi * f * (k + 1) * t * (1 + 0.0004 * k * k)) * np.exp(-t * (1.3 + 0.9 * k)) for k in range(6))
    return x * np.minimum(1, t / 0.004)
def pad(freqs, d):
    t = t_(d); x = np.zeros(len(t))
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):  # detuned saws -> lowpassed = soft strings
            ph = (f * (1 + det / 100) * t + rng.random()) % 1; x += 2 * ph - 1
    x = lpv(x, 1400) / (3 * len(freqs)); a = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.0)
    return x * a
# progression: sad = Am F C G (vi IV I V); sweet = C G Am F
sad = C.get('mood', 'sad') == 'sad'
prog = [(57, [57, 60, 64]), (53, [57, 60, 65]), (48, [55, 60, 64]), (55, [55, 59, 62])]
if not sad: prog = prog[2:] + prog[:2]
mel = [76, 74, 72, 71, 72, 69, 67, 69, 72, 71, 69, 67, 69, 72, 74, 71]
music = np.zeros(N); bar = 4 * beat; b = 0; t0 = 0.3
while t0 < dur:
    root, ch = prog[b % 4]; after = t0 >= climax
    for k, m in enumerate([root - 12, ch[0], ch[1], ch[2], ch[1], ch[0] + 12, ch[2], ch[1]]):  # 8th-note arpeggio
        put(music, piano(NOTE(m)), t0 + k * beat / 2, 0.22 if k else 0.32)
    if b % 2 == 1 or after:
        for i in range(2): put(music, piano(NOTE(mel[(b * 2 + i) % 16] + (12 if after else 0)), 3.0), t0 + i * 2 * beat, 0.30)
    if after: put(music, pad([NOTE(m) for m in ch] + [NOTE(root - 12)], bar + 1.0), t0, 0.55)
    t0 += bar; b += 1
# a softer, sparser intro: fade in over the first bar
music[:int(bar * SR)] *= np.linspace(0.35, 1, int(bar * SR))
for a, z in C.get('silence', []):  # drop out with 0.25 s fades
    i, j, r = int(a * SR), int(z * SR), int(0.25 * SR)
    music[i - r:i] *= np.linspace(1, 0, r); music[i:j] = 0; music[j:j + r] *= np.linspace(0, 1, r)
ef = int(C.get('end_fade', 3.0) * SR); e = int(dur * SR); music[e - ef:e] *= np.linspace(1, 0, ef); music[e:] = 0
music = hpv(music, 40)
# ---------------- sfx ----------------
sfx = np.zeros(N)
def rain(d):
    n = int(d * SR); x = lpv(hpv(rng.standard_normal(n), 900), 6000) * 0.25
    drops = np.zeros(n); idx = rng.integers(0, n, int(d * 40)); drops[idx] = rng.random(len(idx))
    x += hpv(np.convolve(drops, np.exp(-np.arange(200) / 30), 'same'), 2000) * 0.6
    return x * np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / SR)
def heartbeat():
    t = t_(0.9); thump = lambda d0: np.sin(2 * np.pi * 52 * (t - d0)) * np.exp(-np.maximum(0, t - d0) * 18) * (t >= d0)
    return thump(0) + 0.7 * thump(0.28)
def chime():
    return sum(piano(NOTE(m), 2.5) * g for m, g in ((88, 0.5), (93, 0.35), (96, 0.25)))
def whoosh():
    n = int(0.7 * SR); t = np.arange(n) / n; x = rng.standard_normal(n)
    return lpv(hpv(x, 500), 3000) * np.sin(np.pi * t) ** 2 * 0.8
def door():
    t = t_(0.5); return (np.sin(2 * np.pi * 90 * t) * np.exp(-t * 14) + hpv(rng.standard_normal(len(t)), 1500) * np.exp(-t * 40) * 0.4)
def phone():
    t = t_(0.15); z = np.sin(2 * np.pi * 220 * t) * np.sign(np.sin(2 * np.pi * 30 * t)) * 0.5
    return np.concatenate([z, np.zeros(int(0.1 * SR)), z])
FX = {'heartbeat': heartbeat, 'chime': chime, 'whoosh': whoosh, 'door': door, 'phone': phone}
for cue in C.get('sfx', []):
    if cue[0] == 'rain': put(sfx, rain(cue[2] - cue[1]), cue[1], 0.6)
    elif cue[0] in FX: put(sfx, FX[cue[0]](), cue[1])
os.makedirs('out', exist_ok=True)
for name, x in (('music', music), ('sfx', sfx)):
    x = x[:int(dur * SR)]; pk = np.abs(x).max()
    if pk > 1e-4: x = x / pk * 0.9  # an all-silent sfx stem stays silent
    with wave.open(f'out/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print(f'music ({"sad" if sad else "sweet"}, {bpm} bpm, climax {climax:.1f} s) + {len(C.get("sfx", []))} sfx cues -> out/')
