import json,base64,urllib.request,subprocess,time,os
S=[tuple(map(float,l.split())) for l in open('work/sil2.txt')]
T=341.7; b=[0.0]+[(s+e)/2 for s,e in S]+[T]; pcs=[(b[i],b[i+1]) for i in range(len(b)-1)]
res=json.load(open('work/ptext2.json')) if os.path.exists('work/ptext2.json') else {}
models=['gemini-flash-lite-latest','gemini-3.5-flash-lite']; q=0
for i,(a,e) in enumerate(pcs):
    if str(i) in res: continue
    p='/tmp/claude-0/s/730068789356/scratchpad/pc/%03d.mp3'%i
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(e),'-i','voices/v1.mp3','-ac','1','-ar','16000','-b:a','48k',p])
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}},{"text":"Transcribe this short Tagalog clip verbatim. Output only the words, nothing else. Output an empty string if there is no speech."}]}]}
    for k in range(10):
        m=models[q%2]; q+=1
        r=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
        try: d=json.load(urllib.request.urlopen(r,timeout=60)); res[str(i)]=d['candidates'][0]['content']['parts'][0].get('text','').strip(); break
        except Exception as ex: print(i,m,ex,flush=True); time.sleep(4+3*k)
    json.dump(res,open('work/ptext2.json','w'),ensure_ascii=False,indent=0)
    time.sleep(2.2)
print('DONE',len(res),len(pcs))
