import json,base64,urllib.request,subprocess,time
S=[tuple(map(float,l.split())) for l in open('work/sil.txt')]
# windows ~20s cut at silence midpoints
cuts=[0];T=341.7
for s,e in S:
    m=(s+e)/2
    if m-cuts[-1]>=18 and e-s>=0.25: cuts.append(m)
cuts.append(T)
P=[]
for a,b in zip(cuts,cuts[1:]):
    p='/tmp/claude-0/s/730068789356/scratchpad/w.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(b),'-i','voices/v1.mp3','-ac','1','-ar','16000','-b:a','48k',p])
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}},{"text":"Tagalog speech. Return ONLY JSON list of every word: [{\"w\":word,\"s\":start_sec,\"e\":end_sec}] with times relative to clip start, 2 decimals."}]}],"generationConfig":{"responseMimeType":"application/json","thinkingConfig":{"thinkingBudget":0}}}
    r=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
    for k in range(6):
        try: j=json.loads(json.load(urllib.request.urlopen(r,timeout=300))['candidates'][0]['content']['parts'][0]['text']); break
        except Exception as ex: print('retry',ex,flush=True); time.sleep(10)
    for w in j: P.append({'w':w['w'],'s':round(w['s']+a,3),'e':round(w['e']+a,3)})
    print(round(a,1),round(b,1),len(j),flush=True)
json.dump(P,open('work/words.json','w'),ensure_ascii=False)
