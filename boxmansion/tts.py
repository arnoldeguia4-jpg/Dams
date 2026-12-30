# python3 tts.py voiceName out.wav "style" "text" [model]
import sys,json,base64,wave,subprocess
v,o,st,tx=sys.argv[1:5];m=sys.argv[5] if len(sys.argv)>5 else 'gemini-2.5-flash-preview-tts'
b=json.dumps(dict(contents=[dict(parts=[dict(text=st+'\n\n'+tx)])],generationConfig=dict(responseModalities=['AUDIO'],speechConfig=dict(voiceConfig=dict(prebuiltVoiceConfig=dict(voiceName=v))))))
r=subprocess.run(['curl','-s','-m','110','-H','content-type: application/json','-d','@-',f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent'],input=b,capture_output=True,text=True).stdout
try: d=json.loads(r);p=d['candidates'][0]['content']['parts'][0]['inlineData']
except Exception: print('ERR',o,r[:300]);sys.exit(1)
w=wave.open(o,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);x=base64.b64decode(p['data']);w.writeframes(x);w.close();print(o,round(len(x)/48000,1),'s',d.get('usageMetadata',{}).get('totalTokenCount'))
