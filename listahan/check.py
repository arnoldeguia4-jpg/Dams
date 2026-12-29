import base64,json,subprocess,sys,time,os
ids=sys.argv[1:] or [f[:-4] for f in sorted(os.listdir('voice')) if f.endswith('.wav') and not f.startswith('t_')]
from concurrent.futures import ThreadPoolExecutor as P
def go(i):
    b=base64.b64encode(open(f'voice/{i}.wav','rb').read()).decode()
    body=json.dumps({"contents":[{"parts":[{"inlineData":{"mimeType":"audio/wav","data":b}},{"text":"Transcribe this Tagalog audio word for word, with start and end seconds for each sentence. Write exactly what is heard. Also give the speaker's perceived gender and emotion in 3 words."}]}]})
    for m in ['gemini-3.1-flash-lite','gemini-2.5-flash','gemini-2.5-flash-lite']*2:
        r=subprocess.run(['curl','-s','-m','25','-H','content-type: application/json','-d','@-',f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent'],input=body,capture_output=True,text=True).stdout
        try: return i,m,json.loads(r)['candidates'][0]['content']['parts'][-1]['text'].replace('\n',' | ')
        except Exception: err=r[:160]; time.sleep(3)
    return i,'FAIL',err
with P(5) as p:
    for x in p.map(go,ids): print(*x,flush=True)
