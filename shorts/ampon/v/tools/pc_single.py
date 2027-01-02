# Re-transcribe every speech piece on its own (one Gemini call per piece, 6 in parallel) -> work/pieces.json
import json,base64,urllib.request,subprocess,re,os,sys,time
from concurrent.futures import ThreadPoolExecutor
src=open('tools/batchpc.py').read().split('for key in G:')[0]; exec(src)
PC={}
def gem(p):
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}},{"text":"Transcribe this short Tagalog clip verbatim. Output only the words, or nothing if there is no speech."}]}]}
    for i in range(8):
        try:
            rq=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
            d=json.load(urllib.request.urlopen(rq,timeout=60)); c=d['candidates'][0]
            return c['content']['parts'][0].get('text','').strip() if c.get('content') else ''
        except Exception: time.sleep(3+i*3)
    return None
jobs=[]
for key in G:
    f,pcs=pieces(key)
    for i,(a,b) in enumerate(pcs):
        p=f'work/pc/{key}_{i:03d}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(max(0,a-0.03)),'-to',str(b+0.05),'-i',f'work/vw/{key}.wav','-ac','1','-ar','16000',p])
        jobs.append((f'{key}:{a:.3f}:{b:.3f}',p))
def run(j): return j[0],gem(j[1])
with ThreadPoolExecutor(6) as ex:
    for k,t in ex.map(run,jobs):
        if t is None: print('FAIL',k); t=''
        PC[k]=t
json.dump(PC,open('work/pieces.json','w'),ensure_ascii=False,indent=0); print(len(PC))
