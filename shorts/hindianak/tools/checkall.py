# transcribe every cut line (parallel) -> work/check.json, then print lines whose first/last words don't match the script
import json,base64,urllib.request,subprocess,time,re,os
from concurrent.futures import ThreadPoolExecutor
C=json.load(open('work/cuts.json'));L={l['id']:l for l in json.load(open('work/lines.json'))}
os.makedirs('work/ck',exist_ok=True)
def tr(k):
    a,b,v=C[k]; p=f'work/ck/{k.replace(":","_")}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(b),'-i',f'voices/{v}.mp3','-ac','1','-ar','16000',p])
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}},{"text":"Transcribe this short Tagalog clip verbatim. Output only the words."}]}]}
    for i in range(6):
        try:
            rq=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
            d=json.load(urllib.request.urlopen(rq,timeout=60)); return k,d['candidates'][0]['content']['parts'][0].get('text','').strip()
        except Exception: time.sleep(5+i*3)
    return k,'??'
with ThreadPoolExecutor(4) as ex: R=dict(ex.map(tr,list(C)))
json.dump(R,open('work/check.json','w'),ensure_ascii=False,indent=0)
w=lambda s:re.sub(r"[^a-z ]","",s.lower().replace("'","")).split()
for k in sorted(C,key=lambda k:(int(k.split(':')[0]),int(k.split(':')[1]))):
    s,t=w(L[k]['text']),w(R[k])
    if not t or not s or (s[0][:3]!=t[0][:3]) or (s[-1][:3]!=t[-1][:3]): print(k,'|',L[k]['text'][:70],'||',R[k][:90])
