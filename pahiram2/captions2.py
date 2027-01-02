# Short 1-3 word captions, white with a heavy black outline, timed from phrase start/end + syllable weights.
import json,re
P=json.load(open('work/phrases.json'))['phrases']
syl=lambda w:max(1,len(re.findall(r'[aeiouAEIOU0-9]',w)))
def ts(t): return f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
ev=[]
for p in P:
    ws=p['text'].split(); tot=sum(syl(w)+.35 for w in ws); t=p['start']; d=p['end']-p['start']; W=[]
    for w in ws: k=d*(syl(w)+.35)/tot; W.append((t,t+k,w)); t+=k
    cur=[]
    for i,w in enumerate(W):
        cur.append(w); txt=' '.join(x[2] for x in cur); nx=W[i+1][2] if i+1<len(W) else None
        if nx is None or re.search(r'[.,!?:;…]["”]?$',w[2]) or len(cur)>=3 or len(txt)+1+len(nx)>15: ev.append([cur[0][0],cur[-1][1],txt]); cur=[]
for a,b in zip(ev,ev[1:]): a[1]=b[0] if b[0]-a[1]<.45 else a[1]+.2
h='''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,RubikCap,76,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,8,0,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
with open('work/captions.ass','w') as f:
    f.write(h)
    for a,b,t in ev: f.write(f'Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\pos(540,1420)\\fscx88\\fscy88\\t(0,80,\\fscx100\\fscy100)}}{t}\n')
print(len(ev),max(ev,key=lambda e:len(e[2])),ev[:8])
