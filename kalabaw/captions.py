# word-by-word reveal inside each phrase, colour per speaker, Nunito Black -> work/captions.ass
import json
L=json.load(open('work/lines.json'))['lines']; COL={'tala':'&H5FDCFF&','tatay':'&HFFFFFF&','tita':'&HD69BFF&','boss':'&H6AB0FF&'}
def ts(t): return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
def wrap(ws):  # two balanced lines when long
    n=sum(len(w['t'])+1 for w in ws)
    if n<=21: return None
    return min(range(1,len(ws)),key=lambda i:abs(sum(len(w['t'])+1 for w in ws[:i])-n/2))
ev=[]
for l in L:
    ph=[];cur=[]
    for w in l['words']:
        cur.append(w); n=sum(len(x['t'])+1 for x in cur)
        if w['t'][-1] in '.?!,' and n>=9 or n>=36: ph.append(cur);cur=[]
    if cur:
        if ph and len(cur)==1 and len(cur[0]['t'])<6 and sum(len(x['t'])+1 for x in ph[-1])<30: ph[-1]+=cur
        else: ph.append(cur)
    for i,p in enumerate(ph):
        end=ph[i+1][0]['a'] if i+1<len(ph) else l['b']+.3; br=wrap(p); y=1500
        if l['id']=='happy': end=l['b']+.1
        for k,w in enumerate(p):
            a=w['a']; b=p[k+1]['a'] if k+1<len(p) else end; s=''
            for j,x in enumerate(p):
                if br==j: s+=r'\N'
                elif j: s+=' '
                s+=(r'{\alpha&H00&}' if j<k else r'{\alpha&H90&\t(0,90,\alpha&H00&)}' if j==k else r'{\alpha&HFF&}')+x['t']
            ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},C,,0,0,0,,{{\\an5\\pos(540,{y})\\c{COL[l['who']]}}}{s}")
ev.append(f"Dialogue: 1,{ts(2602/30)},{ts(2661/30)},E,,0,0,0,,{{\\an5\\pos(540,900)\\fad(350,250)}}Para sa lahat ng tatay\\Nna laging nandiyan.")
open('work/captions.ass','w').write("""[Script Info]
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Nunito Black,84,&H00FFFFFF,&H00FFFFFF,&H00180C16,&H60000000,0,0,0,0,100,100,0,0,1,6,4,5,40,40,40,1
Style: E,Nunito Black,68,&H00D8F0FF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,40,40,40,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""+'\n'.join(ev))
print(len(ev))
