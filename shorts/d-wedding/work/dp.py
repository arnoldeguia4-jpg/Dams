import json,re,difflib,math
L=json.load(open('work/lines.json')); P=json.load(open('work/words.json'))
order=['DAN','BEA','MARCO','LIA','PARI']
seq=[l for s in order for l in L if l['spk']==s and l['id'] not in (48,50)]
norm=lambda t: re.sub(r'[^a-z0-9]','',t.lower().replace('ñ','n'))
sc='';own=[]
for i,l in enumerate(seq): n=norm(l['text']); sc+=n; own+=[i]*len(n)
wc='';wt=[]
for w in P:
    n=norm(w['w'])
    for k,ch in enumerate(n): wc+=ch; wt.append(w['s']+(w['e']-w['s'])*(k+0.5)/max(1,len(n)))
sm=difflib.SequenceMatcher(None,sc,wc,autojunk=False); tim=[None]*len(sc)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): tim[a+k]=wt[b+k]
est=[]
for i in range(len(seq)):
    ts=[tim[j] for j in range(len(sc)) if own[j]==i and tim[j] is not None]; est.append(min(ts) if ts else None)
S=[tuple(map(float,l.split())) for l in open('work/sil2.txt')]
T=341.7
C=[(0.0,0.0,0.0,1.0)]+[((s+e)/2,s,e,e-s) for s,e in S]+[(T,T,T,1.0)]  # mid,start,end,len
M=len(C); N=len(seq)
# speaking rate per speaker (chars/sec of speech) from section totals
nc=[len(norm(l['text'])) for l in seq]
rate=11.0
def cost_line(i,j,k):
    d=C[k][1]-C[j][2]; e=nc[i]/rate+0.25
    if d<=0.2: return 1e9
    c=((d-e)/max(1.0,e*0.5))**2
    return c
def cost_cut(i,j):  # cut j as start of line i
    c=-1.5*min(C[j][3],0.8)
    if est[i] is not None: c+=((C[j][0]-est[i])/1.2)**2*0.6
    return c
INF=1e18
D=[[INF]*M for _ in range(N+1)]; B=[[None]*M for _ in range(N+1)]
D[0][0]=0
for i in range(N):
    for j in range(M):
        if D[i][j]>=INF: continue
        base=D[i][j]+(cost_cut(i,j) if j>0 else 0)
        for k in range(j+1,min(M,j+40)):
            if C[k][0]-C[j][0]>25: break
            v=base+cost_line(i,j,k)
            if v<D[i+1][k]: D[i+1][k]=v; B[i+1][k]=j
k=M-1; path=[k]
for i in range(N,0,-1): k=B[i][k]; path.append(k)
path=path[::-1]
out={}
for i,l in enumerate(seq):
    j,k=path[i],path[i+1]; a=max(0,C[j][2]-0.05); b=C[k][1]+0.08
    out[l['id']]=[round(a,3),round(b,3)]
    d=b-a; print(l['id'],out[l['id']],round(d,2),'exp %.1f'%(nc[i]/rate),l['text'][:40])
json.dump(out,open('work/cuts.json','w'),indent=0)
