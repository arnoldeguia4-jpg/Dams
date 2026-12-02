# DP word->speech-segment alignment (no ASR): words grouped onto runs of voiced segments, cost = rate mismatch + pause/punctuation agreement.
import json, re, subprocess, math
out = subprocess.run(['ffmpeg', '-i', 'voice.mp3', '-af', 'silencedetect=n=-36dB:d=0.09', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'voice.mp3']))
seg = []; t = 0.0
for a, b in zip(st, en + [dur] * (len(st) - len(en))):
    if a > t + 0.03: seg.append([t, a])
    t = b
if t < dur - 0.05: seg.append([t, dur])
gap_after = [seg[j + 1][0] - seg[j][1] if j + 1 < len(seg) else 9 for j in range(len(seg))]
words = open('script.txt').read().split()
SPECIAL = {'1600s': 4}
def _syl(w):
    k = re.sub(r"[^\w']", '', w)
    if k in SPECIAL: return SPECIAL[k]
    lw = k.lower(); n = len(re.findall(r'[aeiouy]+', lw))
    if lw.endswith('e') and not lw.endswith(('le', 'ee')) and n > 1: n -= 1
    if lw.endswith(("'d", "'s")): pass
    return max(1, n)
syl = [_syl(w) for w in words]
strong = [1 if re.search(r'[.!?…:]["\']?$', w) else 0.6 if re.search(r',$', w) else 0 for w in words]
N, S = len(words), len(seg)
rate = sum(b - a for a, b in seg) / sum(syl)
import os, bisect
NUC = json.load(open('work/nuclei.json')) if os.path.exists('work/nuclei.json') else None   # syllable nuclei (run work/nuclei.py first)
ncount = (lambda t0, t1: bisect.bisect_right(NUC, t1 + 0.03) - bisect.bisect_left(NUC, t0 - 0.03)) if NUC else None
INF = 1e18
best = [[INF] * (S + 1) for _ in range(N + 1)]; back = [[None] * (S + 1) for _ in range(N + 1)]
best[0][0] = 0
for i in range(N):
    for j in range(S):
        if best[i][j] >= INF: continue
        for di in range(1, 10):
            if i + di > N: break
            sy = sum(syl[i:i + di])
            for dj in range(1, 6):
                if j + dj > S: break
                d = seg[j + dj - 1][1] - seg[j][0]
                c = (d - sy * rate) ** 2 / (sy * rate + 0.3) * 4
                if ncount: nn = ncount(seg[j][0], seg[j + dj - 1][1]); c = c * 0.4 + 1.6 * (nn - sy) ** 2 / (sy + 1)
                g = gap_after[j + dj - 1]; pe = strong[i + di - 1]
                if pe == 0 and g > 0.25: c += 1.5 * min(g, 1)      # long pause after a non-punctuated word
                if pe >= 1 and g < 0.12 and i + di < N: c += 0.6   # sentence end without a pause
                # internal punctuation should be at a group edge
                c += 0.8 * sum(1 for k in range(i, i + di - 1) if strong[k] >= 1)
                v = best[i][j] + c
                if v < best[i + di][j + dj]: best[i + di][j + dj] = v; back[i + di][j + dj] = (i, j)
i, j = N, S; groups = []
while i > 0: pi, pj = back[i][j]; groups.append((pi, i, pj, j)); i, j = pi, pj
groups.reverse(); W = []
for a, b, sa, sb in groups:
    t0, t1 = seg[sa][0], seg[sb - 1][1]; sy = sum(syl[a:b]); acc = 0
    vs = seg[sa:sb]; V = sum(y - x for x, y in vs)
    def v2t(v):
        for x, y in vs:
            if v <= y - x: return x + v
            v -= y - x
        return vs[-1][1]
    for k in range(a, b):
        s = v2t(acc / sy * V); acc += syl[k]; e = v2t(acc / sy * V)
        W.append({'word': words[k], 'start': round(s, 3), 'end': round(e, 3)})
json.dump(W, open('work/words.json', 'w'), ensure_ascii=False, indent=0)
print('rate', round(rate, 3), 'segments', S, 'groups', len(groups))
for a, b, sa, sb in groups: print(round(seg[sa][0] * 30), round(seg[sb - 1][1] * 30), ' '.join(words[a:b]))
