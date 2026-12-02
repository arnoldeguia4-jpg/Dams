# prep.py: after work/align.py has written work/words.json -> web/data.json (lip-sync envelope per frame + 1-2 word caption chunks; curse words flagged red)
import numpy as np, subprocess, json, re
CURSE = {'broke-ass', 'genius', 'typical', 'dumbass', 'idiot', 'damn', 'useless', 'shit', 'bastard', 'lazy', 'ulol', 'gago', 'hayop', 'punyeta', 'inutil', 'putang', 'ina', 'letse', 'tangina', 'bobo', 'tanga', 'pucha', 'leche', 'peste', 'buwisit', 'lintik', 'tarantado', 'gaga'}
x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', 'voice.mp3', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']), np.int16).astype(float) / 32768
n = 16000 // 30; F = len(x) // n
r = np.array([np.sqrt(np.mean(x[i * n:(i + 1) * n] ** 2)) for i in range(F)]); r = np.clip(r / np.percentile(r, 97), 0, 1)
W = json.load(open('work/words.json')); clean = lambda t: re.sub(r"[^\w'-]", '', t.lower())
chunks = []; i = 0
while i < len(W):
    w = W[i]; txt = w['word']; s, e = w['start'], w['end']; j = i + 1
    if j < len(W) and not re.search(r'[,.!?…:]$', txt) and len(clean(txt)) <= 4 and len(clean(W[j]['word'])) <= 8 and W[j]['start'] - e < 0.15 and (clean(txt) in CURSE) == (clean(W[j]['word']) in CURSE):
        txt += ' ' + W[j]['word']; e = W[j]['end']; j += 1
    chunks.append({'t': txt.upper().replace('"', ''), 'a': round(s * 30), 'b': round(e * 30), 'red': any(clean(t) in CURSE for t in txt.split())}); i = j
for k in range(len(chunks) - 1): chunks[k]['b'] = max(chunks[k]['b'], min(chunks[k + 1]['a'], chunks[k]['b'] + 12))
json.dump({'env': [round(float(v), 3) for v in r], 'caps': chunks}, open('web/data.json', 'w'))
print(F, 'frames;', len(chunks), 'caption chunks; TOTAL =', F)
