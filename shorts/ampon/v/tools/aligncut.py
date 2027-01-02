# Per voice file: cut at every pause, transcribe each piece (Gemini, parallel), then split the pieces into the group's
# lines in order with a DP that maximises text similarity. -> work/cuts.json, work/pieces.json (cache)
import json,base64,urllib.request,subprocess,time,re,os,sys,difflib
from concurrent.futures import ThreadPoolExecutor
G=json.load(open('work/groups.json'));L={l['id']:l for l in json.load(open('work/lines.json'))}
PC=json.load(open('work/pieces.json')) if os.path.exists('work/pieces.json') else {}
os.makedirs('work/pc',exist_ok=True)
norm=lambda t:re.sub(r'[^a-z]','',t.lower())
def gem(p):
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}},{"text":"Transcribe this short Tagalog clip verbatim. Output only the words, or nothing if there is no speech."}]}]}
    for i in range(8):
        try:
            rq=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
            d=json.load(urllib.request.urlopen(rq,timeout=60)); return d['candidates'][0]['content']['parts'][0].get('text','').strip() if d['candidates'][0].get('content') else ''
        except Exception: time.sleep(4+i*3)
    return ''
cuts=json.load(open('work/cuts.json')) if os.path.exists('work/cuts.json') else {}
for key,ids in G.items():
    if len(sys.argv)>1 and key not in sys.argv[1:]: continue
    f=f'voices/{key}.mp3'
    dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    r=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-38dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
    S=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)];E=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]
    sil=[(a,b) for a,b in zip(S,E+[dur]*(len(S)-len(E)))]
    lead=sil[0][1] if sil and sil[0][0]<0.05 else 0.0; tail=sil[-1][0] if sil and sil[-1][1]>=dur-0.05 else dur
    inner=[s for s in sil if s[0]>lead+0.05 and s[1]<tail-0.05]
    edges=[lead]+[x for s in inner for x in s]+[tail]
    pcs=[(edges[2*i],edges[2*i+1]) for i in range(len(edges)//2)]   # speech spans
    def job(i):
        a,b=pcs[i]; ck=f'{key}:{a:.3f}:{b:.3f}'
        if ck in PC: return ck,PC[ck]
        p=f'work/pc/{key}_{i:03d}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(max(0,a-0.03)),'-to',str(b+0.05),'-i',f,'-ac','1','-ar','16000',p])
        return ck,""   # all pieces come from tools/batchpc.py
    with ThreadPoolExecutor(6) as ex:
        for ck,t in ex.map(job,range(len(pcs))): PC[ck]=t
    json.dump(PC,open('work/pieces.json','w'),ensure_ascii=False,indent=0)
    T=[norm(PC[f'{key}:{a:.3f}:{b:.3f}']) for a,b in pcs]; P=len(pcs); n=len(ids); ln=[norm(L[i]['text']) for i in ids]
    INF=1e9; best=[[INF]*(P+1) for _ in range(n+1)]; bk=[[0]*(P+1) for _ in range(n+1)]; best[0][0]=0
    for k in range(1,n+1):
        for j in range(k,P+1):
            for i in range(max(k-1,j-10),j):
                if best[k-1][i]>=INF: continue
                s=''.join(T[i:j]); c=(1-difflib.SequenceMatcher(None,s,ln[k-1],autojunk=False).ratio())*max(len(s),len(ln[k-1]))
                if best[k-1][i]+c<best[k][j]: best[k][j]=best[k-1][i]+c; bk[k][j]=i
    j=P; seg=[]
    for k in range(n,0,-1): i=bk[k][j]; seg.append((i,j)); j=i
    seg.reverse()
    for lid,(i,j) in zip(ids,seg):
        a=pcs[i][0]; b=pcs[j-1][1]
        cuts[lid]=[round(max(0,a-0.06),3),round(min(dur,b+0.12),3),key]
        got=' '.join(PC[f'{key}:{x:.3f}:{y:.3f}'] for x,y in pcs[i:j])
        r_=difflib.SequenceMatcher(None,norm(got),norm(L[lid]['text']),autojunk=False).ratio()
        print(f'{"  " if r_>0.75 else "!!"} {lid:6} {r_:.2f} {cuts[lid][1]-cuts[lid][0]:5.2f}s | {got[:80]}')
json.dump(cuts,open('work/cuts.json','w'),indent=0)
