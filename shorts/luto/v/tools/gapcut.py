# Split each voice file into its lines: boundary k goes to the pause nearest the text-length estimate. -> work/cuts.json
import json, subprocess, re, sys
G = json.load(open('work/groups.json')); L = {l['id']: l for l in json.load(open('work/lines.json'))}
out = json.load(open('work/cuts.json')) if len(sys.argv) > 1 else {}
for key, ids in G.items():
    if len(sys.argv) > 1 and key not in sys.argv[1:]: continue
    f = f'voices/{key}.mp3'
    try: dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    except ValueError: print('missing', key); continue
    r = subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-36dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
    S = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r)]; E = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]
    sil = list(zip(S, E + [dur] * (len(S) - len(E))))
    lead = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    tail = sil[-1][0] if sil and sil[-1][1] >= dur - 0.05 else dur
    inner = [s for s in sil if s[0] > lead + 0.3 and s[1] < tail - 0.2]
    n = [len(L[i]['text']) + 12 for i in ids]; tot = sum(n); gaps = []; prev = lead
    for k in range(1, len(ids)):
        t = lead + (tail - lead) * sum(n[:k]) / tot
        cand = [s for s in inner if s[0] > prev + 0.4]
        best = min(cand, key=lambda s: abs((s[0] + s[1]) / 2 - t) - 1.6 * min(0.8, s[1] - s[0]))
        gaps.append(best); prev = best[1]
    bounds = [lead] + [x for g in gaps for x in g] + [tail]
    for i, lid in enumerate(ids):
        a, b = bounds[2 * i], bounds[2 * i + 1]
        out[str(lid)] = [round(max(0, a - 0.05), 3), round(min(dur, b + 0.1), 3), key]
    print(key, [(lid, out[str(lid)][0], round(out[str(lid)][1] - out[str(lid)][0], 2)) for lid in ids])
json.dump(out, open('work/cuts.json', 'w'), indent=0)
