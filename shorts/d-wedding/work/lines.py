# line id -> (speaker, text) in script order; derived from script.md
import re,json
s=open('script.md').read().split('## HIWALAY')[0]
L=[]
for m in re.finditer(r'\*\*(\d\d) (DAN|BEA|MARCO|LIA|PARI):\*\* (.*)',s):
    t=re.sub(r'\[[^\]]*\]|\([^)]*\)','',m.group(3)); t=re.sub(r'\s+',' ',t).strip()
    L.append({'id':int(m.group(1)),'spk':m.group(2),'text':t})
json.dump(L,open('work/lines.json','w'),ensure_ascii=False,indent=0)
print(len(L))
