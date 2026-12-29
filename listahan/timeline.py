# trims + levels every line, times its words by pauses and syllables, lays them on one timeline -> voice.wav, work/lines.json, web/lines.js
import json,re,wave,itertools,numpy as np
from script import S
SR=24000
GAP={'tr1':.12,'tr2':.35,'ask':1.7,'pito':.55,'sulat':.7,'bday':1.0,'pas':.7,'work':1.0,'akin':.7,'butas':.7,'gabi':.8,'tr1b':.55,'tr2b':.45,'alis':1.5,'kahon':1.0,'mali':1.1,'utang':1.2,'pass':1.3,'bahay':1.0,'takbo':1.2,'nay':.7,'kain':2.6,'ako':1.6,'bayad':1.0,'dulo':1.6}
HINT={}
# pauses checked by hand (seconds in voice/<id>.wav): [first word, words in the chunk, start, end]
FIX={'bayad':[(3,.09,1.69),(4,2.1,3.0)],'bahay':[(5,.08,1.67),(10,2.05,4.77)],'utang':[(4,.08,1.19),(2,1.92,2.66),(3,3.01,3.77),(3,4.27,6.22),(2,6.57,8.02),(4,8.28,9.61)],'ako':[(6,.08,2.39),(1,2.96,4.63)],
'sulat':[(4,.08,1.25),(4,1.85,3.23)],'pito':[(5,.1,2.2),(2,2.86,3.89),(2,4.12,5.23),(5,5.79,7.51)],'nay':[(1,.09,1.25),(1,1.42,1.79),(4,1.97,4.0)],'ask':[(3,.08,2.19),(6,2.9,4.83)],'dulo':[(1,.1,1.21),(4,1.65,3.2),(3,3.73,4.38),(2,4.71,5.67)]}
TAIL=7.0; order=[s[0] for s in S]; i=order.index('gabi'); order[i+1:i+1]=['tr1b','tr2b']; T={s[0]:s for s in S}
def load(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(np.float64)/32768
def env(x,h=240): k=len(x)//h; return np.sqrt((x[:k*h].reshape(k,h)**2).mean(1))
syl=lambda w:max(1,len(re.findall(r'[aeiouAEIOU]',w)))+(.35 if w[-1] in '.?!,' else 0)
def cut(id):
    x=load(f'voice/{id}.wav'); e=env(x); th=max(.006,.035*np.percentile(e,97)); on=np.where(e>th)[0]; a,b=max(0,on[0]-4),min(len(e),on[-1]+10); x=x[a*240:b*240].copy(); e=e[a:b]; q=e<th
    x[:240]*=np.linspace(0,1,240); x[-1200:]*=np.linspace(1,0,1200)
    sil=[];s=None
    for j,v in enumerate(list(q)+[False]):
        if v and s is None:s=j
        if not v and s is not None:
            if j-s>=9 and s>5 and j<len(e)-5:sil.append((s,j))
            s=None
    if id in HINT: sil=[q2 for q2 in sil if any(l<=(a+q2[0])/100<=h for l,h in HINT[id])]
    ch=[c.split() for c in re.findall(r'[^.?!,]+[.?!,]+|[^.?!,]+$',T[id][3]) if c.strip()]; n=len(e); wt=[sum(map(syl,c)) for c in ch]; cu=np.cumsum(wt)/sum(wt); best=None
    if len(sil)<len(ch)-1:   # merge the shortest chunks until the pauses suffice
        while len(sil)<len(ch)-1:
            k=min(range(len(ch)-1),key=lambda k:len(ch[k])+len(ch[k+1])); ch[k:k+2]=[ch[k]+ch[k+1]]
        wt=[sum(map(syl,c)) for c in ch]; cu=np.cumsum(wt)/sum(wt)
    for co in itertools.combinations(sil,len(ch)-1):
        c=sum(((s+j)/2/n-cu[k])**2*60-(j-s)/100*.8 for k,(s,j) in enumerate(co))
        if best is None or c<best[0]:best=(c,co)
    ed=[(0 if k==0 else best[1][k-1][1],n-8 if k==len(ch)-1 else best[1][k][0]) for k in range(len(ch))]; W=[]
    for (s,j),c in zip(ed,ch):
        t=s; tot=sum(map(syl,c))
        for w in c: d=(j-s)*syl(w)/tot; W.append(dict(t=w,a=t/100,b=(t+d)/100)); t+=d
    if id in FIX:
        ws=[w for c in ch for w in c]; W=[]; k=0; assert sum(q[0] for q in FIX[id])==len(ws),id
        for m,s0,s1 in FIX[id]:
            c=ws[k:k+m]; k+=m; t=max(0,s0-a/100); tot=sum(map(syl,c)); d0=min(s1,b/100)-a/100-t
            for w in c: d=d0*syl(w)/tot; W.append(dict(t=w,a=t,b=t+d)); t+=d
    act=x[np.abs(x)>.02]; x*=.12/np.sqrt((act**2).mean()); return x,W
C={}; t=0; L=[]; clips=[]
for id in order:
    src=id.rstrip('b') if id in('tr1b','tr2b') else id; C.setdefault(src,cut(src)); x,W=C[src]; t+=GAP[id]
    L.append(dict(id=id,who=T[src][1],a=round(t,3),b=round(t+len(x)/SR,3),words=[dict(t=w['t'],a=round(t+w['a'],3),b=round(t+w['b'],3)) for w in W])); clips.append((t,x)); t+=len(x)/SR
N=int(round((t+TAIL)*30)); buf=np.zeros(int(N/30*SR)+SR)
for s,x in clips: k=int(s*SR); buf[k:k+len(x)]+=x
buf=buf[:int(N/30*SR)]; buf*=min(1,.85/np.abs(buf).max())
w=wave.open('voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
e=np.array([np.sqrt((buf[int(f*800):int(f*800)+800]**2).mean()) for f in range(N)]); e=np.clip((e-.012)/.16,0,1)**.7; e=np.convolve(e,[.25,.5,.25],'same')
J=dict(total=N,lines=L,mouth=[round(float(v),2) for v in e]); json.dump(J,open('work/lines.json','w')); open('web/lines.js','w').write('export default '+json.dumps(J)+';')
for l in L: print(l['id'],round(l['a']*30),round(l['b']*30),' '.join(f"{q['t']}@{round(q['a']*30)}" for q in l['words']))
print('total',N,round(N/30,1))
