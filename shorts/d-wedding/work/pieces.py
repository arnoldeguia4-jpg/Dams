import json,base64,urllib.request,subprocess,time,os
from concurrent.futures import ThreadPoolExecutor
S=[tuple(map(float,l.split())) for l in open('work/sil2.txt')]
T=341.7; b=[0.0]+[(s+e)/2 for s,e in S]+[T]
pcs=[(b[i],b[i+1]) for i in range(len(b)-1) if b[i+1]-b[i]>0.15]
os.makedirs('/tmp/claude-0/s/730068789356/scratchpad/pc',exist_ok=True)
def tr(i):
    a,e=pcs[i]; p='/tmp/claude-0/s/730068789356/scratchpad/pc/%03d.mp3'%i
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(e),'-i','voices/v1.mp3','-ac','1','-ar','16000','-b:a','48k',p])
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}},{"text":"Transcribe this short Tagalog clip verbatim. Output only the words (empty if silence)."}]}],"generationConfig":{"thinkingConfig":{"thinkingBudget":0}}}
    r=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
    for k in range(8):
        try:
            d=json.load(urllib.request.urlopen(r,timeout=120)); return d['candidates'][0]['content']['parts'][0].get('text','').strip()
        except Exception as ex: time.sleep(5+5*k)
    return '??'
with ThreadPoolExecutor(8) as ex: txt=list(ex.map(tr,range(len(pcs))))
json.dump([{'a':a,'b':e,'t':t} for (a,e),t in zip(pcs,txt)],open('work/pieces.json','w'),ensure_ascii=False,indent=0)
print(len(pcs), sum(t=='??' for t in txt))
