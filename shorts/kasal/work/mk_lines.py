import re,json
L=[]
for ln in open('script.md'):
    m=re.match(r'\*\*(\d+) (\w+):\*\* (.*)',ln.strip())
    if not m: continue
    i,spk,t=int(m[1]),m[2],m[3]
    tag=re.findall(r'\[([^\]]*)\]',t); txt=re.sub(r'\[[^\]]*\]\s*','',t).strip()
    L.append({'id':i,'spk':spk,'text':txt,'tag':tag[0] if tag else ''})
json.dump(L,open('work/lines.json','w'),ensure_ascii=False,indent=0)
print(len(L)); import collections; print(collections.Counter(l['spk'] for l in L))
