import json,re,difflib
L=json.load(open('work/lines.json')); P=json.load(open('work/words.json'))
order=['DAN','BEA','MARCO','LIA','PARI']
seq=[l for s in order for l in L if l['spk']==s and l['id'] not in (48,50)]
norm=lambda t: re.sub(r'[^a-z0-9]','',t.lower().replace('ñ','n'))
# script char stream with line index
sc='';own=[]
for i,l in enumerate(seq):
    n=norm(l['text']); sc+=n; own+=[i]*len(n)
wc='';wt=[]
for w in P:
    n=norm(w['w']); 
    for k,ch in enumerate(n): wc+=ch; wt.append(w['s']+(w['e']-w['s'])*k/max(1,len(n)))
sm=difflib.SequenceMatcher(None,sc,wc,autojunk=False)
m=[None]*len(sc)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): m[a+k]=b+k
S=[tuple(map(float,x.split())) for x in open('work/sil.txt')]
res={}
for i,l in enumerate(seq):
    idx=[m[j] for j in range(len(sc)) if own[j]==i and m[j] is not None]
    if not idx: print('MISSING',l['id']); continue
    a=wt[min(idx)]; b=wt[max(idx)]
    # end of last word: find word containing that char
    res[l['id']]=[a,b,len(idx)/len([1 for j in own if j==i])]
# snap: start -> latest silence end <= a+0.25 ; end -> earliest silence start >= b-0.25
out={}
for k,(a,b,cov) in res.items():
    se=[e for s,e in S if e<=a+0.3]; ss=[s for s,e in S if s>=b-0.3]
    a2=max(se) if se and a-max(se)<1.0 else a; b2=min(ss) if ss and min(ss)-b<1.2 else b+0.3
    out[k]=[round(a2-0.03,3),round(b2+0.05,3)]
o=sorted(out.items(),key=lambda kv:kv[1][0]); prev=0
for k,(a,b) in o:
    t=[l['text'] for l in L if l['id']==k][0]
    print(k,a,b,round(b-a,2),'cov%.2f'%res[k][2],'OVL' if a<prev-0.02 else '',t[:40]); prev=b
json.dump(out,open('work/align.json','w'))
