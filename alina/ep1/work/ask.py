import base64,json,subprocess,sys
b=base64.b64encode(open(sys.argv[1],'rb').read()).decode()
body=json.dumps({"contents":[{"parts":[{"inlineData":{"mimeType":"audio/mp3","data":b}},{"text":"Describe what you hear second by second: voices, humming (male or female, natural or robotic), music, ambience. Is anything unpleasant, harsh or too loud?"}]}]})
for m in ['gemini-3.1-flash-lite','gemini-2.5-flash','gemini-3.8-flash']:
    r=subprocess.run(['curl','-s','-m','50','-H','content-type: application/json','-d','@-',f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent'],input=body,capture_output=True,text=True).stdout
    try: print(m);print(json.loads(r)['candidates'][0]['content']['parts'][-1]['text']);break
    except Exception: print(r[:150])
