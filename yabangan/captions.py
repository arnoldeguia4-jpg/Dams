# big punchy captions: 1-3 words at a time, the spoken word turns yellow (Mom: pink) -> work/captions.ass
import json
L=json.load(open('work/lines.json'))['lines']
def ts(t): return f"0:{int(t//60):02d}:{t%60:05.2f}"
ev=[]
for l in L:
    ph=[];cur=[]
    if l['id']=='3l': continue
    for w in l['words']:
        if cur and sum(len(x['t'])+1 for x in cur)+len(w['t'])>15: ph.append(cur);cur=[]
        cur.append(w)
        if w['t'][-1] in '.?!,"' and w['t'] not in ('"old',): ph.append(cur);cur=[]
    if cur: ph.append(cur)
    hi={'l1':'&H3A9CFF&','l2':'&HFFC85A&','l3':'&H7AF08A&'}[l['who']]
    for i,p in enumerate(ph):
        end=min(ph[i+1][0]['a'] if i+1<len(ph) else 9e9,p[-1]['b']+.3)
        for k,w in enumerate(p):
            a=w['a']-.03; b=p[k+1]['a']-.03 if k+1<len(p) else end-.03
            s=' '.join((r'{\c'+hi+'}' if j==k else r'{\c&HFFFFFF&}')+x['t'].upper() for j,x in enumerate(p))
            pop=r'\fscx82\fscy82\t(0,80,\fscx104\fscy104)\t(80,130,\fscx100\fscy100)' if k==0 else ''
            ev.append(f"Dialogue: 0,{ts(max(0,a))},{ts(b)},C,,0,0,0,,{{\\an5\\pos(540,1470){pop}}}{s}")
ev.append(r"Dialogue: 1,0:00:00.00,0:00:02.25,B,,0,0,0,,{\an5\pos(540,330)\fscx70\fscy70\t(0,120,\fscx104\fscy104)\t(120,180,\fscx100\fscy100)\fad(0,120)}KANINONG ANAK\N{\c&H4AD8FF&\fs132}ANG PANALO?")
open('work/captions.ass','w').write("""[Script Info]
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Nunito Black,104,&H00FFFFFF,&H00FFFFFF,&H00180C16,&H60000000,0,0,0,0,100,100,0,0,1,9,5,5,30,30,40,1
Style: B,Nunito Black,96,&H00FFFFFF,&H00FFFFFF,&H00180C16,&H60000000,0,0,0,0,100,100,0,0,1,10,5,5,30,30,40,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""+'\n'.join(ev)); print(len(ev))
