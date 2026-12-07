import json,base64,urllib.request,subprocess,time,numpy as np,io,wave
S=[tuple(map(float,l.split())) for l in open('work/sil2.txt')]
T=341.7; bd=[0.0]+[(s+e)/2 for s,e in S]+[T]
pcs=[(bd[i],bd[i+1]) for i in range(len(bd)-1)]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voices/v1.mp3','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)
t=np.arange(int(0.25*16000))/16000; beep=(0.3*32767*np.sin(2*np.pi*1500*t)*np.hanning(len(t))).astype(np.float32)
gap=np.zeros(int(0.15*16000),np.float32)
models=['gemini-flash-lite-latest','gemini-3.5-flash-lite']
res=json.load(open('work/ptext.json')) if __import__('os').path.exists('work/ptext.json') else {}
chunks=[];cur=[]
for i,(a,b) in enumerate(pcs):
    cur.append(i)
    if pcs[cur[-1]][1]-pcs[cur[0]][0]>28 or i==len(pcs)-1: chunks.append(cur); cur=[]
q=0
for ci,ch in enumerate(chunks):
    if all(str(i) in res for i in ch): continue
    parts=[]
    for i in ch:
        a,b=pcs[i]; parts+= [x[int(a*16000):int(b*16000)],gap,beep,gap]
    y=np.concatenate(parts[:-3]).clip(-32767,32767).astype(np.int16)
    bio=io.BytesIO(); w=wave.open(bio,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000); w.writeframes(y.tobytes()); w.close()
    prompt=f"This Tagalog audio is split into exactly {len(ch)} segments separated by short high beeps. Transcribe each segment verbatim. Return ONLY a JSON array of exactly {len(ch)} strings, one per segment in order (use \"\" for a segment with no speech)."
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/wav","data":base64.b64encode(bio.getvalue()).decode()}},{"text":prompt}]}],"generationConfig":{"responseMimeType":"application/json"}}
    ok=False
    for tries in range(4):
        m=models[q%2]; q+=1
        r=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
        try:
            arr=json.loads(json.load(urllib.request.urlopen(r,timeout=180))['candidates'][0]['content']['parts'][0]['text'])
            if len(arr)==len(ch):
                for i,tx in zip(ch,arr): res[str(i)]=tx
                ok=True; break
            print('len mismatch',ci,len(arr),len(ch),flush=True)
        except Exception as e: print('err',ci,m,e,flush=True); time.sleep(5)
    json.dump(res,open('work/ptext.json','w'),ensure_ascii=False,indent=0)
    print(ci,len(chunks),ok,flush=True)
