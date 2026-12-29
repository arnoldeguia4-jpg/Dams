# Fix line 63/65 split (user, 2026-12-29: "may putol na boses si Lito" at 6:30): line 63 was cut before "...taon" and that
# tail opened line 65. Line 63 is rebuilt from LITO3 31.579-34.75 + 35.38-37.40 (its inner pause shortened so it still ends
# before line 64), and the stray tail at the head of line 65 is silenced. Every other sample of work/voice.wav is kept.
import json, subprocess, numpy as np, wave
exec(open('assemble.py').read().split("out = [np.zeros")[0])   # same loader, gains, clip()
t = 0.4; T = {}
for l in lines:
    i = l['n']; a, b, v = cuts[l['id']]; n = len(clip(a, b, v)) if i not in FX else len(ff(clip(a, b, v), FX[i])); T[i] = t; t += n / SR + gap_after.get(i, DEF_GAP)
with wave.open('work/voice_before_fix63.wav') as w: y = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32767
s63, s64, s65 = int(T[63] * SR), int(T[64] * SR), int(T[65] * SR)
new = np.concatenate([clip(31.579, 34.75, 'LITO3'), np.zeros(int(0.06 * SR), np.float32), clip(35.38, 37.40, 'LITO3')])
new = ff(new, 'alimiter=limit=0.89:level=false:attack=3:release=80')
assert s63 + len(new) < s64 - int(0.08 * SR), (len(new) / SR, (s64 - s63) / SR)
y[s63:s64] = 0; y[s63:s63 + len(new)] = new
cut = s65 + int((37.62 - 36.612) * SR); f = int(0.03 * SR)
y[s65:cut] = 0; y[cut:cut + f] *= np.linspace(0, 1, f)
with wave.open('work/voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
print('63 now', round(len(new) / SR, 2), 's, ends', round((s63 + len(new)) / SR, 2), 'line 64 at', round(T[64], 2), '| 65 head silenced', round(T[65], 2), '-', round(cut / SR, 2))
