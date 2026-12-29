# word-by-word reveal inside each phrase, colour per speaker, Nunito Black -> work/captions.ass
import json
END=json.load(open('work/lines.json'))['total']/30
L=json.load(open('work/lines.json'))['lines']; COL={'nestor':'&HFFE8B0&','berto':'&HFFFFFF&'}
def ts(t): return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
def wrap(ws):  # two balanced lines when long
    n=sum(len(w['t'])+1 for w in ws)
    if n<=21: return None
    return min(range(1,len(ws)),key=lambda i:abs(sum(len(w['t'])+1 for w in ws[:i])-n/2))
ev=[]
for l in L:
    ph=[];cur=[]
    for wi,w in enumerate(l['words']):
        nx=l['words'][wi+1]['t'] if wi+1<len(l['words']) else ''
        cur.append(w); n=sum(len(x['t'])+1 for x in cur)
        if w['t'][-1] in '.?!,' and n>=9 or n>=36 and not(nx[-1:] in '.?!' and nx and len(nx)<6): ph.append(cur);cur=[]
    if cur:
        if ph and len(cur)==1 and len(cur[0]['t'])<6 and sum(len(x['t'])+1 for x in ph[-1])<30: ph[-1]+=cur
        else: ph.append(cur)
    for i,p in enumerate(ph):
        end=ph[i+1][0]['a'] if i+1<len(ph) else l['b']+.3; br=wrap(p); y=1500
        pass
        for k,w in enumerate(p):
            a=w['a']; b=p[k+1]['a'] if k+1<len(p) else end; s=''
            for j,x in enumerate(p):
                if br==j: s+=r'\N'
                elif j: s+=' '
                s+=(r'{\alpha&H00&}' if j<k else r'{\alpha&H90&\t(0,90,\alpha&H00&)}' if j==k else r'{\alpha&HFF&}')+x['t']
            ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},C,,0,0,0,,{{\\an5\\pos(540,{y})\\c{COL[l['who']]}}}{s}")
W={l['id']:l for l in L}; w=lambda i,k:W[i]['words'][k]['a']; e=lambda i:W[i]['b']
def chip(a,b,y,t,c='&H00D8FF&',sz=100): ev.append(f"Dialogue: 1,{ts(a)},{ts(b)},B,,0,0,0,,{{\\an5\\pos(540,{y})\\c{c}\\fs{sz}\\fscx30\\fscy30\\t(0,120,\\fscx112\\fscy112)\\t(120,200,\\fscx100\\fscy100)\\fad(0,120)}}{t}")
WH='&HFFFFFF&'
chip(w('tr',2)-.1,e('tr')+.25,330,'₱182,500?!','&H5050FF&',150)
chip(w('b1',0),e('b1')+.25,330,'₱10 / stick'); chip(w('b2',1),e('b2')+.3,330,'10 taon')
chip(w('n3',0),w('n3',6)-.15,330,'365 araw',WH); chip(w('n3',4),w('n3',6)-.15,450,'× 10 taon',WH); chip(w('n3',6),e('n3')+.3,380,'= 3,650 araw','&H00D8FF&',120)
chip(w('b3',1),e('b3')+.3,330,'5 stick / araw')
chip(w('n5',0),w('n5',7)-.25,330,'5 × ₱10',WH); chip(w('n5',4),w('n5',7)-.25,450,'= ₱50 / araw'); chip(w('n5',7),e('n5')+.3,330,'3,650 araw',WH); chip(w('n5',12),e('n5')+.3,450,'× ₱50',WH)
chip(w('n6',2)-.1,e('n6')+.6,330,'₱182,500!!!','&H5050FF&',150)
open('work/captions.ass','w').write("""[Script Info]
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Nunito Black,84,&H00FFFFFF,&H00FFFFFF,&H00180C16,&H60000000,0,0,0,0,100,100,0,0,1,6,4,5,40,40,40,1
Style: E,Nunito Black,68,&H00D8F0FF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,40,40,40,1
Style: B,Nunito Black,76,&H0000D8FF,&H00FFFFFF,&H00180C16,&H60000000,0,0,0,0,100,100,2,0,1,7,4,5,40,40,40,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""+'\n'.join(ev))
print(len(ev))
