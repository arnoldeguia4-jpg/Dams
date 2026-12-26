# Places the 3 voice clips on the timeline (unchanged audio) -> voice.wav + web/mouth.json (mouth openness per frame).
import subprocess, numpy as np, wave, json
SR=48000; DUR=72.6; FPS=24
buf=np.zeros(int(DUR*SR))
for f,at in (('a',0.2),('b',8.3),('c',63.0)):
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'voice/{f}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
    i=int(at*SR); buf[i:i+len(x)]+=x[:len(buf)-i]
with wave.open('voice.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(buf,-1,1)*32767).astype(np.int16).tobytes())
h=SR//FPS; e=np.array([np.sqrt((buf[i*h:(i+1)*h]**2).mean()) for i in range(int(DUR*FPS))]); e/=np.percentile(e[e>0.01],90)
open('web/mouth.json','w').write(json.dumps([round(float(min(1,v)),2) for v in e]))
print(len(e))
