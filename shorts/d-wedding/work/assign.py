import json,re,difflib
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
sm=difflib.SequenceMatcher(None,sc,wc,autojunk=False)
tim=[None]*len(sc)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): tim[a+k]=wt[b+k]
S=[tuple(map(float,l.split())) for l in open('work/sil2.txt')]
T=341.7; bd=[0.0]+[(s+e)/2 for s,e in S]+[T]
pcs=[(bd[i],bd[i+1]) for i in range(len(bd)-1)]
import collections
votes=[collections.Counter() for _ in pcs]
for j,t in enumerate(tim):
    if t is None: continue
    for pi,(a,b) in enumerate(pcs):
        if a<=t<b: votes[pi][own[j]]+=1; break
asg=[v.most_common(1)[0][0] if v else None for v in votes]
# enforce monotonic: fill None with neighbor, and fix non-monotonic by clamping
last=0
for i in range(len(asg)):
    if asg[i] is None: asg[i]=last
    if asg[i]<last: asg[i]=last
    last=asg[i]
R={}
for i,(a,b) in enumerate(pcs):
    k=seq[asg[i]]['id']; R.setdefault(k,[a,b]); R[k][1]=b
# trim to speech: start = silence end, end = silence start
ends={round((s+e)/2,4):e for s,e in S}; starts={round((s+e)/2,4):s for s,e in S}
out={}
for k,(a,b) in R.items():
    a2=ends.get(round(a,4),a); b2=starts.get(round(b,4),b)
    out[k]=[round(max(0,a2-0.05),3),round(b2+0.08,3)]
for l in seq:
    k=l['id']
    if k not in out: print('MISSING',k,l['text']); continue
    d=out[k][1]-out[k][0]; r=len(norm(l['text']))/max(d,0.01)
    print(k,out[k],round(d,2),'chars/s %.1f'%r, '<<' if r>22 or r<6 else '', l['text'][:45])
json.dump(out,open('work/cuts.json','w'),indent=0)
