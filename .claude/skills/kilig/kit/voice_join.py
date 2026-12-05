# python3 voice_join.py  -> voice.mp3 + work/segments.json
# Joins per-line voice clips (narrator + characters) listed in work/lines.json, in order, with a pause after each.
# lines.json: {"lines": [{"speaker": "NARRATOR", "text": "...", "file": "voice/l01.mp3", "pause": 0.4}, ...]}
# The clips are never re-timed or pitched: only silence is added between them. segments.json gives exact start/end
# per line, which drives scene timing and caption colours.
import json, subprocess, numpy as np, wave
SR = 48000
L = json.load(open('work/lines.json'))['lines']
def load(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    # trim leading/trailing silence below -45 dBFS so pauses are exactly what lines.json says
    nz = np.where(np.abs(x) > 10 ** (-45 / 20))[0]
    return x[max(0, nz[0] - int(0.03 * SR)): nz[-1] + int(0.08 * SR)] if len(nz) else x
out, segs, t = [np.zeros(int(0.25 * SR))], [], 0.25
for ln in L:
    x = load(ln['file']); segs.append({'speaker': ln['speaker'], 'text': ln['text'], 'start': round(t, 3), 'end': round(t + len(x) / SR, 3)})
    p = np.zeros(int(ln.get('pause', 0.4) * SR)); out += [x, p]; t += (len(x) + len(p)) / SR
v = np.concatenate(out + [np.zeros(int(0.6 * SR))])
with wave.open('work/voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(v, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'work/voice.wav', '-b:a', '256k', 'voice.mp3'], check=True)
json.dump({'duration': round(len(v) / SR, 3), 'segments': segs}, open('work/segments.json', 'w'), indent=1, ensure_ascii=False)
print(f'{len(segs)} lines, {len(v) / SR:.2f} s -> voice.mp3, work/segments.json')
