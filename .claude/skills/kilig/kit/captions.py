# python3 captions.py -> work/captions.ass
# Drama-style captions: 2-3 words at a time, lower third, colour by speaker (NARRATOR white, HER pink, HIM light blue,
# anyone else pale gold). Movie/series mode: work/lines.json may hold "cast": {"DIWATA": "pink", "BIBOY": "blue", ...}
# (pink, blue, gold, orange, green, white) and "endcard": "ITUTULOY..." (big centred title over the last 2.5 s).
# Timing: work/words.json (ElevenLabs Scribe word timestamps) if present, else words spread across each line of
# work/segments.json by syllables.
import json, os, re
SEG = json.load(open('work/segments.json'))['segments']
COL = {'NARRATOR': '&H00FFFFFF', 'HER': '&H00C8A0FF', 'HIM': '&H00FFD8A8'}  # ASS is &HBBGGRR
NAMED = {'pink': '&H00C8A0FF', 'blue': '&H00FFD8A8', 'gold': '&H0090E0FF', 'orange': '&H0060A8FF', 'green': '&H00A8F0B0', 'white': '&H00FFFFFF'}
META = json.load(open('work/lines.json')) if os.path.exists('work/lines.json') else {}
for k, v in META.get('cast', {}).items(): COL[k.upper()] = NAMED.get(v, v)
def col(sp): return COL.get(sp.upper(), '&H0090E0FF')
def syl(w): return max(1, len(re.findall(r'[aeiouy]+', w.lower())))
def ts(t):
    t = max(0, t); return f'{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}'
def clean(w): return re.sub(r'[\[\(].*?[\]\)]', '', w).strip()  # drop audio tags like [whispers]
words = []  # [start, end, text, speaker]
if os.path.exists('work/words.json'):
    W = json.load(open('work/words.json')); W = W['words'] if isinstance(W, dict) else W
    for w in W:
        if w.get('type', 'word') != 'word': continue
        sp = next((s['speaker'] for s in SEG if s['start'] - 0.15 <= w['start'] <= s['end'] + 0.15), 'NARRATOR')
        words.append([w['start'], w['end'], w['text'], sp])
else:
    for s in SEG:
        ws = [clean(w) for w in clean(s['text']).split()]; ws = [w for w in ws if w]
        tot = sum(syl(w) for w in ws); t = s['start']; d = s['end'] - s['start']
        for w in ws:
            k = d * syl(w) / tot; words.append([t, t + k, w, s['speaker']]); t += k
# group into chunks of up to 3 words (break on punctuation or a speaker change)
chunks, cur = [], []
for w in words:
    if cur and (len(cur) == 3 or cur[-1][3] != w[3] or re.search(r'[.,!?…—]$', cur[-1][2])):
        chunks.append(cur); cur = []
    cur.append(w)
if cur: chunks.append(cur)
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter ExtraBold,90,&H00FFFFFF,&H00FFFFFF,&H00140A10,&H64000000,0,0,0,0,100,100,0,0,1,4,3,5,70,70,0,1
Style: End,Inter Black,120,&H00FFFFFF,&H00FFFFFF,&H00140A10,&H64000000,0,0,0,0,100,100,6,0,1,5,4,5,70,70,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
with open('work/captions.ass', 'w') as f:
    f.write(head)
    for i, c in enumerate(chunks):
        a = c[0][0]; b = c[-1][1]
        if i + 1 < len(chunks): nxt = chunks[i + 1][0][0]; b = nxt if nxt - b < 0.6 else b + 0.3
        else: b += 0.5
        txt = ' '.join(w[2] for w in c).strip('—').strip()
        f.write(f'Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\pos(540,1480)\\fad(80,60)\\1c{col(c[0][3])}}}{txt}\n')
    if META.get('endcard'):
        D = json.load(open('work/segments.json'))['duration']
        f.write(f"Dialogue: 1,{ts(D - 2.5)},{ts(D)},End,,0,0,0,,{{\\pos(540,960)\\fad(500,400)}}{META['endcard']}\n")
print(f'{len(chunks)} caption chunks -> work/captions.ass')
