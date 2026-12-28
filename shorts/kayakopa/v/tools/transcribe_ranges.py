# python3 tools/transcribe_ranges.py SRC 269.6:272.0 272.0:275.7 ...   transcribe sub-clips to find a split point
import json,base64,urllib.request,subprocess,sys,time
SRC = sys.argv[1]
for r in sys.argv[2:]:
    a,e=r.split(':'); p='work/x.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',a,'-to',e,'-i',SRC,'-ac','1','-ar','16000',p])
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mpeg","data":base64.b64encode(open(p,'rb').read()).decode()}},{"text":"Transcribe this short Tagalog clip verbatim, including laughter as [laughs]. Output only the words."}]}]}
    for k in range(5):
        try:
            rq=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"dummy"})
            d=json.load(urllib.request.urlopen(rq,timeout=60)); print(r,'=>',d['candidates'][0]['content']['parts'][0].get('text','').strip()); break
        except Exception as ex: time.sleep(4)
    time.sleep(2)
