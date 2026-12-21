# python3 tools/assign_lines.py voices/v1.mp3 DAN,BEA,MARCO,LIA,PARI [skip ids, e.g. 48,50]
# Match the transcribed pieces (work/ptext.json) to the script lines (work/lines.json [{id,spk,text}]) in the order the
# user recorded them (speaker sections in the given order, lines in id order), and write work/cuts.json {id: [start, end]}.
# Prints each line with the pieces it got: read it, fix merged lines by hand (silencedetect -32dB d=0.08 inside the piece,
# then re-transcribe the halves), and add those cuts to work/cuts.json.
import json, re, difflib, collections, subprocess, sys
src, order = sys.argv[1], sys.argv[2].split(','); skip = {int(x) for x in sys.argv[3].split(',')} if len(sys.argv) > 3 else set()
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
L = json.load(open('work/lines.json')); PT = json.load(open('work/ptext.json'))
seq = [l for s in order for l in L if l['spk'] == s and l['id'] not in skip]
norm = lambda t: re.sub(r'[^a-z0-9]', '', t.lower().replace('ñ', 'n'))
S = [tuple(map(float, l.split())) for l in open('work/sil.txt') if l.strip()]
bd = [0.0] + [(s + e) / 2 for s, e in S] + [dur]; pcs = [(bd[i], bd[i + 1]) for i in range(len(bd) - 1)]
sc, own = '', []
for i, l in enumerate(seq): n = norm(l['text']); sc += n; own += [i] * len(n)
pc, pown = '', []
for i in range(len(pcs)): n = norm(PT.get(str(i), '')); pc += n; pown += [i] * len(n)
votes = [collections.Counter() for _ in pcs]
for a, b, n in difflib.SequenceMatcher(None, sc, pc, autojunk=False).get_matching_blocks():
    for k in range(n): votes[pown[b + k]][own[a + k]] += 1
asg = [v.most_common(1)[0][0] if v else None for v in votes]; last = 0
for i in range(len(asg)):
    if asg[i] is None: asg[i] = last
    asg[i] = max(asg[i], last); last = asg[i]
R = {}
for i, (a, b) in enumerate(pcs): k = seq[asg[i]]['id']; R.setdefault(k, [a, b]); R[k][1] = b
SE = {round((s + e) / 2, 4): (s, e) for s, e in S}; out = {}
for k, (a, b) in R.items():
    a2 = SE.get(round(a, 4), (a, a))[1]; b2 = SE.get(round(b, 4), (b, b))[0]; out[k] = [round(max(0, a2 - 0.05), 3), round(b2 + 0.08, 3)]
for l in seq:
    k = l['id']
    if k not in out: print('MISSING', k, '(merged into a neighbour: split it by hand)'); continue
    print(k, l['spk'], out[k], ' | '.join(PT[str(i)] for i in range(len(pcs)) if seq[asg[i]]['id'] == k)[:100])
json.dump(out, open('work/cuts.json', 'w'), indent=0)
