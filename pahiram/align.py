# script.txt + voice.wav + rough ASR times -> work/phrases.json (sentence level, snapped to real pauses)
import re,glob,json,subprocess,difflib,os
off2=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',os.environ.get('P1','work/p1.mp3')]))
norm=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
W=[]
for f in sorted(glob.glob('work/asr/t*.txt')):
    p,s=re.search(r't(\d)_(\d+)',f).groups();base=int(s)+(off2 if p=='2' else 0);L=[]
    for l in open(f):
        m=re.match(r'\[(\d+):([\d.]+)\]\s*(.*)',l.strip())
        if m:L.append((base+int(m[1])*60+float(m[2]),m[3]))
    for i,(t,x) in enumerate(L):
        ws=[norm(w) for w in x.split() if norm(w)];n=sum(len(w)+1 for w in ws)
        nx=L[i+1][0] if i+1<len(L) else t+.075*n
        d=min(nx-t,.085*n);c=0
        for w in ws: W.append((w,t+d*c/max(n,1)));c+=len(w)+1
W.sort(key=lambda x:x[1])
sent=[]
for ln,l in enumerate(open('script.txt')):
    l=l.strip()
    if not l: continue
    for s in re.findall(r'.+?[.?!]+["”]?(?=\s|$)|.+$',l): sent.append((ln,s.strip()))
toks=[];own=[]
for i,(ln,s) in enumerate(sent):
    for w in s.split():
        if norm(w): toks.append(norm(w));own.append(i)
a=[w for w,_ in W]
# fuzzy global alignment
import functools
n,m=len(toks),len(a);INF=1e9
import numpy as np
sim=lambda x,y:0 if x==y else 1.6*(1-difflib.SequenceMatcher(None,x,y).ratio())
D=np.full((n+1,m+1),INF);B=np.zeros((n+1,m+1),int);D[0]=np.arange(m+1);B[0]=2;D[:,0]=np.arange(n+1);B[:,0]=1
cache={}
for i in range(1,n+1):
    for j in range(max(1,int(i*m/n)-60),min(m,int(i*m/n)+60)+1):
        k=(toks[i-1],a[j-1]);c=cache.get(k)
        if c is None:c=cache[k]=sim(*k)
        o=(D[i-1,j-1]+c,D[i-1,j]+.8,D[i,j-1]+.8);b=min(range(3),key=lambda z:o[z]);D[i,j]=o[b];B[i,j]=b
t=[None]*n;i,j=n,m
while i>0 and j>0:
    b=B[i,j]
    if b==0:
        if cache.get((toks[i-1],a[j-1]),9)<.9:t[i-1]=W[j-1][1]
        i-=1;j-=1
    elif b==1:i-=1
    else:j-=1
known=[(k,x) for k,x in enumerate(t) if x is not None]
T=np.interp(range(n),[k for k,_ in known],[x for _,x in known])
log=subprocess.run(['ffmpeg','-hide_banner','-i','voice.wav','-af','silencedetect=noise=-36dB:d=0.11','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
sil=list(zip(st,en));dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','voice.wav']))
first={}
for k,i in enumerate(own): first.setdefault(i,k)
est=[float(T[first[i]]) for i in range(len(sent))]
# monotone snap by DP: choose a silence for each sentence start
S=len(sent);C=[(0.0,0.5)]+[(e,e-s) for s,e in sil]
C=sorted(C+[(x,0.0) for x in est[1:]])
dp=[{0:(abs(est[0]),None)}]
for i in range(1,S):
    d={}
    chars=len(sent[i-1][1])
    for j,(e,l) in enumerate(C):
        if abs(e-est[i])>1.8: continue
        c=1.4*abs(e-est[i])-1.2*min(l,.7)+(1.0 if l==0 else 0)
        best=None
        for k,(cc,_) in dp[-1].items():
            if k<j:
                g=e-C[k][0];x=max(0,.045*chars-g)*6+max(0,g-.11*chars-1.0)*1.5
                if best is None or cc+x<best[0]:best=(cc+x,k)
        if best:d[j]=(best[0]+c,best[1])
    if not d: print('NO CAND',i,sent[i],est[i]);raise SystemExit
    dp.append(d)
j=min(dp[-1],key=lambda k:dp[-1][k][0]);idx=[j]
for i in range(S-1,0,-1): j=dp[i][j][1];idx.append(j)
idx=idx[::-1];P=[]
for i in range(S):
    a0=C[idx[i]][0];nxt=C[idx[i+1]][0]-C[idx[i+1]][1] if i+1<S else sil[-1][0]
    P.append(dict(i=i,line=sent[i][0],text=sent[i][1],start=round(a0,3),end=round(nxt,3),est=round(est[i],2),words=[norm(w) for w in sent[i][1].split()]))
# mouth envelope
json.dump(dict(duration=dur,frames=round(dur*30),phrases=P),open('work/phrases.json','w'),indent=0,ensure_ascii=False)
for p in P:
    r=len(p['text'])/max(.05,p['end']-p['start'])
    print(f"{p['i']:3d} f{round(p['start']*30):5d} {p['start']:7.2f}-{p['end']:7.2f} d{p['start']-p['est']:+.2f} {r:4.0f} {'<<' if abs(p['start']-p['est'])>.7 or r>26 or r<7 else ''} {p['text'][:70]}")
print(dur,round(dur*30),S)
