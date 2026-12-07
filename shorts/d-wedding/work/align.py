import json,base64,urllib.request,subprocess,sys
L=json.load(open('work/lines.json'))
sec={'DAN':(0,197.5),'BEA':(197.5,268.6),'MARCO':(268.6,283.9),'LIA':(283.9,327.5),'PARI':(327.5,341.8)}
out={}
for spk,(a,b) in sec.items():
    ids=[l for l in L if l['spk']==spk and l['id'] not in (48,50)]
    p='/tmp/claude-0/s/730068789356/scratchpad/seg_%s.mp3'%spk
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(b),'-i','voices/v1.mp3','-ac','1','-ar','16000','-b:a','32k',p])
    lst='\n'.join('%d: %s'%(l['id'],l['text']) for l in ids)
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}},{"text":"This audio contains these script lines spoken in order:\n"+lst+"\nReturn ONLY JSON list [{\"id\":n,\"start\":sec,\"end\":sec}] with precise times in seconds (3 decimals) relative to the audio start, where each line starts and ends."}]}],"generationConfig":{"responseMimeType":"application/json","thinkingConfig":{"thinkingBudget":0}}}
    r=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
    import time
    for k in range(6):
        try: j=json.loads(json.load(urllib.request.urlopen(r,timeout=500))['candidates'][0]['content']['parts'][0]['text']); break
        except Exception as ex: print('retry',ex,flush=True); time.sleep(15)
    for e in j: out[e['id']]=[e['start']+a,e['end']+a]
    print(spk,len(j),len(ids),flush=True)
json.dump(out,open('work/gem_align.json','w'),indent=0)
