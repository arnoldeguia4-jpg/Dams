# parallel version of split_pieces.py for the remaining pieces (same outputs)
import json, base64, urllib.request, subprocess, time, os, sys, threading
from concurrent.futures import ThreadPoolExecutor
src = sys.argv[1]; tmp = 'work/pc'
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
S = [tuple(map(float, l.split())) for l in open('work/sil.txt') if l.strip()]
b = [0.0] + [(s + e) / 2 for s, e in S] + [dur]; pcs = [(b[i], b[i + 1]) for i in range(len(b) - 1)]
res = json.load(open('work/ptext.json')); lock = threading.Lock()
models = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-flash-latest']
def job(i):
    a, e = pcs[i]; p = f'{tmp}/{i:03d}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-to', str(e), '-i', src, '-ac', '1', '-ar', '16000', '-b:a', '48k', p])
    body = {"contents": [{"parts": [{"inline_data": {"mime_type": "audio/mpeg", "data": base64.b64encode(open(p, 'rb').read()).decode()}}, {"text": "Transcribe this short Tagalog clip verbatim. Output only the words, nothing else. Output an empty string if there is no speech."}]}]}
    for k in range(14):
        m = models[(i + k) % 3]
        r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", json.dumps(body).encode(), {"Content-Type": "application/json", "x-goog-api-key": "dummy"})
        try:
            d = json.load(urllib.request.urlopen(r, timeout=60)); t = d['candidates'][0]['content']['parts'][0].get('text', '').strip()
            with lock: res[str(i)] = t; json.dump(res, open('work/ptext.json', 'w'), ensure_ascii=False, indent=0)
            print(i, 'ok', m, flush=True); return
        except Exception as ex: print(i, m, ex, flush=True); time.sleep(3 + 2 * k)
todo = [i for i in range(len(pcs)) if str(i) not in res]
with ThreadPoolExecutor(6) as ex: list(ex.map(job, todo))
print('DONE', len(res), len(pcs))
