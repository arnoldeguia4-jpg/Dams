# re-uses four finished voice lines of ../kwarto on a new 10 s timeline (no new credits)
import json,wave,numpy as np
w=wave.open('../kwarto/voice.wav');SR=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
K={l['id']:l for l in json.load(open('../kwarto/work/lines.json'))['lines']}
N=312;buf=np.zeros(int(N/30*SR)+SR);L=[]
for id,f,nw in(('tr1',6,None),('tr2',98,None),('tanong',154,None),('sob',270,2)):
    l=K[id];ws=l['words'][:nw];b=l['b'] if nw is None else l['words'][nw]['a']-.05;b=min(b,l['a']+(N-f)/30);c=x[int(l['a']*SR):int(b*SR)].copy();m=int(.1*SR);c[-m:]*=np.linspace(1,0,m);i=int(f/30*SR);buf[i:i+len(c)]+=c;d=f/30-l['a']
    L.append(dict(id=id,who=l['who'],a=f/30,b=round(b+d,3),words=[dict(t=q['t'],a=round(q['a']+d,3),b=round(q['b']+d,3)) for q in ws]))
buf=buf[:int(N/30*SR)];o=wave.open('voice.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(buf,-1,1)*32767).astype('<i2').tobytes())
e=np.array([np.sqrt((buf[int(f/30*SR):int(f/30*SR)+SR//30]**2).mean()) for f in range(N)]);e=np.clip((e-.012)/.16,0,1)**.7;e=np.convolve(e,[.25,.5,.25],'same')
J=dict(total=N,lines=L,mouth=[round(float(v),2) for v in e]);json.dump(J,open('work/lines.json','w'));open('web/lines.js','w').write('export default '+json.dumps(J)+';')
for l in L:print(l['id'],round(l['a']*30),round(l['b']*30),[(q['t'],round(q['a']*30)) for q in l['words']])
