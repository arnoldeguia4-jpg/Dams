# word timing without Scribe: voiced-time warp by syllables, punctuation words snapped to pauses -> work/words.json
import json, re, subprocess
out = subprocess.run(['ffmpeg', '-i', 'voice.mp3', '-af', 'silencedetect=n=-36dB:d=0.07', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'voice.mp3']))
gaps = list(zip(st, en))
if en and len(en) < len(st): gaps[-1] = (st[-1], dur)
voiced = []; t = 0.0
for a, b in gaps:
    if a > t + 0.01: voiced.append((t, a))
    t = b
if t < dur - 0.05: voiced.append((t, dur))
V = sum(b - a for a, b in voiced)
def v2t(v):  # voiced time -> real time
    for a, b in voiced:
        if v <= b - a: return a + v
        v -= b - a
    return voiced[-1][1]
txt = open('script.txt').read().split()
syl = lambda w: max(1, len(re.findall(r'[aeiouAEIOU]+', w)))
w8 = [syl(w) + (0.6 if re.search(r'[,.!?…:]$', w) else 0) for w in txt]
tot = sum(w8); acc = 0; W = []
for w, k in zip(txt, w8):
    s = v2t(acc / tot * V + 0.001); acc += k; e = v2t(acc / tot * V - 0.001)
    W.append({'word': w, 'start': round(s, 3), 'end': round(e, 3)})
# snap phrase-final words to the nearest pause start, and the next word to that pause's end
for i, x in enumerate(W):
    if re.search(r'[,.!?…:]$', x['word']) and i + 1 < len(W):
        best = min(gaps, key=lambda g: abs(g[0] - x['end']))
        if abs(best[0] - x['end']) < 0.6 and best[0] > x['start']:
            x['end'] = round(best[0], 3); W[i + 1]['start'] = max(W[i + 1]['start'], round(best[1], 3)) if best[1] < W[i + 1]['end'] else W[i + 1]['start']
for i in range(1, len(W)):
    if W[i]['start'] < W[i - 1]['end']: W[i]['start'] = W[i - 1]['end']
    if W[i]['end'] <= W[i]['start']: W[i]['end'] = W[i]['start'] + 0.08
json.dump(W, open('work/words.json', 'w'), ensure_ascii=False, indent=0)
print(len(W), 'words; voiced', round(V, 1), 's of', round(dur, 1))
for x in W[::6]: print(round(x['start'] * 30), x['word'])
