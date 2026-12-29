import base64,json,subprocess,sys
b=base64.b64encode(open(sys.argv[1],'rb').read()).decode()
body=json.dumps({"contents":[{"parts":[{"inlineData":{"mimeType":"audio/mp3","data":b}},{"text":"Transcribe this Tagalog audio word for word. One line per sentence, format: start-end seconds | speaker (male/female, A/B if different voices) | exact words | emotion. Write exactly what is heard, including any English word that is spoken."}]}]})
for m in ['gemini-3.1-flash-lite','gemini-2.5-flash','gemini-3.8-flash']:
    r=subprocess.run(['curl','-s','-m','50','-H','content-type: application/json','-d','@-',f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent'],input=body,capture_output=True,text=True).stdout
    try: print(m);print(json.loads(r)['candidates'][0]['content']['parts'][-1]['text']);break
    except Exception: print(r[:150])
