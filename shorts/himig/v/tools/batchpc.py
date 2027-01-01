# Transcribe every speech piece of each voice file in ONE Gemini request per file (the free per-request quota is small);
# fills work/pieces.json with the same keys aligncut.py uses, so aligncut.py then runs without any network call.
import json,base64,urllib.request,subprocess,re,os,sys,time
G=json.load(open('work/groups.json'))
PC=json.load(open('work/pieces.json')) if os.path.exists('work/pieces.json') else {}
MODEL=os.environ.get('MODEL','gemini-3-flash-preview')
def pieces(key):
    f=f'voices/{key}.mp3'
    dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    r=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-38dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
    S=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)];E=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]
    sil=[(a,b) for a,b in zip(S,E+[dur]*(len(S)-len(E)))]
    lead=sil[0][1] if sil and sil[0][0]<0.05 else 0.0; tail=sil[-1][0] if sil and sil[-1][1]>=dur-0.05 else dur
    inner=[s for s in sil if s[0]>lead+0.05 and s[1]<tail-0.05]
    edges=[lead]+[x for s in inner for x in s]+[tail]
    return f,[(edges[2*i],edges[2*i+1]) for i in range(len(edges)//2)]
for key in G:
    if len(sys.argv)>1 and key not in sys.argv[1:]: continue
    f,pcs=pieces(key); allt=[i for i,(a,b) in enumerate(pcs) if f'{key}:{a:.3f}:{b:.3f}' not in PC]
    for bi in range(0,len(allt),int(os.environ.get('BATCH','20'))):
     todo=allt[bi:bi+int(os.environ.get('BATCH','20'))]
     if True:
      parts=[]
      for n,i in enumerate(todo):
          a,b=pcs[i]; p=f'work/pc/{key}_{i:03d}.mp3'
          subprocess.run(['ffmpeg','-v','error','-y','-ss',str(max(0,a-0.03)),'-to',str(b+0.05),'-i',f'work/vw/{key}.wav','-ac','1','-ar','16000',p])
          parts.append({"text":f"Clip {n+1}:"}); parts.append({"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}})
      parts.append({"text":f"Above are {len(todo)} short Tagalog audio clips. Transcribe each clip verbatim. Reply with ONLY a JSON array of exactly {len(todo)} strings, one per clip in order (empty string if a clip has no speech)."})
      body={"contents":[{"parts":parts}],"generationConfig":{"responseMimeType":"application/json"}}
      for t in range(4):
          try:
              rq=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
              d=json.load(urllib.request.urlopen(rq,timeout=300)); txt=d['candidates'][0]['content']['parts'][-1]['text']; arr=json.loads(txt)
              if len(arr)!=len(todo): raise ValueError(f'got {len(arr)} of {len(todo)}')
              break
          except Exception as e: print(key,'retry',e); time.sleep(10)
      else: print(key,'batch skipped'); continue
      for i,s in zip(todo,arr): a,b=pcs[i]; PC[f'{key}:{a:.3f}:{b:.3f}']=s.strip()
      json.dump(PC,open('work/pieces.json','w'),ensure_ascii=False,indent=0); print(key,len(todo),'pieces')
