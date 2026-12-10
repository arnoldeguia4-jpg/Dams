# python3 tools/split_pieces.py voices/v1.mp3
# Cut the one-file multi-voice recording at its pauses and transcribe every piece with Gemini (proxy injects the key).
# Writes work/sil.txt (pauses) and work/ptext.json {piece index: text}. Resumable: re-run after a crash or quota stop.
import json, base64, urllib.request, subprocess, time, os, re, sys
src = sys.argv[1]; os.makedirs('work', exist_ok=True); tmp = 'work/pc'; os.makedirs(tmp, exist_ok=True)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
if not os.path.exists('work/sil.txt'):
    log = subprocess.run(['ffmpeg', '-i', src, '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    open('work/sil.txt', 'w').write('\n'.join(f'{a} {b}' for a, b in zip(st, en)))
S = [tuple(map(float, l.split())) for l in open('work/sil.txt') if l.strip()]
b = [0.0] + [(s + e) / 2 for s, e in S] + [dur]; pcs = [(b[i], b[i + 1]) for i in range(len(b) - 1)]
res = json.load(open('work/ptext.json')) if os.path.exists('work/ptext.json') else {}
models = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite']; q = 0
for i, (a, e) in enumerate(pcs):
    if str(i) in res: continue
    p = f'{tmp}/{i:03d}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-to', str(e), '-i', src, '-ac', '1', '-ar', '16000', '-b:a', '48k', p])
    body = {"contents": [{"parts": [{"inline_data": {"mime_type": "audio/mpeg", "data": base64.b64encode(open(p, 'rb').read()).decode()}}, {"text": "Transcribe this short Tagalog clip verbatim. Output only the words, nothing else. Output an empty string if there is no speech."}]}]}
    for k in range(10):
        m = models[q % 2]; q += 1
        r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", json.dumps(body).encode(), {"Content-Type": "application/json", "x-goog-api-key": "dummy"})
        try: d = json.load(urllib.request.urlopen(r, timeout=60)); res[str(i)] = d['candidates'][0]['content']['parts'][0].get('text', '').strip(); break
        except Exception as ex: print(i, m, ex, flush=True); time.sleep(4 + 3 * k)
    json.dump(res, open('work/ptext.json', 'w'), ensure_ascii=False, indent=0); time.sleep(2.2)
print('DONE', len(res), len(pcs))
