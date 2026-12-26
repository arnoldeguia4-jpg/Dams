# Cuts each spoken line out of the takes, lays them on one timeline -> voice.wav, work/lines.json (words, frames, mouth envelope)
import json,subprocess,numpy as np,wave
SR=44100
W=json.load(open('work/words_raw.json'))
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def lines(k):
    out=[];cur=[];tag=False
    for w in W[k]:
        t=w['text']
        if t.startswith('['): tag=True; first=t
        if tag:
            if t.startswith('[long'): 
                if cur: out.append(cur);cur=[]
            if t.endswith(']'): tag=False
            continue
        cur.append(w)
    if cur: out.append(cur)
    return out
T={k:lines(k) for k in ['Mini1','Mini3','Ramon1','Aling1','Filipino1']}
A={k:load(f'voice/{k}.mp3') for k in T}
# id, speaker, take, index, gap before (s)
SEQ=[('hook','tala','Mini3',0,.35),('inside','tatay','Ramon1',0,.45),('bday','tala','Mini1',0,.55),('here','tatay','Ramon1',1,.45),
('boss','boss','Filipino1',0,.45),('save','tatay','Ramon1',2,.55),('proud','tala','Mini1',1,.45),('mock','tita','Aling1',0,.35),
('ashamed','tatay','Ramon1',3,.6),('cake','tala','Mini1',2,.7),('cry','tala','Mini1',3,1.7),('brace','tala','Mini1',4,2.3),
('naku','tatay','Ramon1',4,.4),('shh','tala','Mini1',5,.5),('where','tita','Aling1',1,.5),('kanina','tala','Mini1',6,.55),
('how','tatay','Ramon1',5,2.9),('hug','tala','Mini1',7,.6),('happy','tatay','Ramon1',6,1.3)]
TAIL=3.0
gain={'tala':1.0,'tatay':1.0,'tita':1.0,'boss':1.0}
t=0;L=[];clips=[]
for id,sp,k,i,gap in SEQ:
    ws=T[k][i]; a0=max(0,ws[0]['start']-.06); a1=ws[-1]['end']+.12
    c=A[k][int(a0*SR):int(a1*SR)].copy(); n=int(.03*SR); c[:n]*=np.linspace(0,1,n); m=int(.08*SR); c[-m:]*=np.linspace(1,0,m)
    act=c[np.abs(c)>.02]; rms=np.sqrt((act**2).mean()); c*= .12/rms   # level each line
    if id in('shh','here','naku'): c*=.85
    if sp=='tatay' and id not in('how','happy'):   # inside the mask: close, slightly boxy
        d=int(.011*SR); e=np.zeros_like(c); e[d:]=c[:-d]; c=.86*c+.24*e
    t+=gap; s=t; clips.append((s,c))
    L.append(dict(id=id,who=sp,a=round(s,3),b=round(s+len(c)/SR,3),words=[dict(t=w['text'],a=round(s+w['start']-a0,3),b=round(s+w['end']-a0,3)) for w in ws]))
    t=s+len(c)/SR
total=t+TAIL; N=int(round(total*30)); buf=np.zeros(int(N/30*SR)+SR,np.float32)
for s,c in clips: i=int(s*SR); buf[i:i+len(c)]+=c
buf=buf[:int(N/30*SR)]; buf*= .85/max(.85,np.abs(buf).max())
w=wave.open('voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
env=[]
for f in range(N):
    i=int(f/30*SR); x=buf[i:i+SR//30]; env.append(float(np.sqrt((x**2).mean()+1e-12)))
e=np.array(env); e=np.clip((e-.012)/.16,0,1)**.7; e=np.convolve(e,[.25,.5,.25],'same')
json.dump(dict(total=N,lines=L,mouth=[round(float(x),2) for x in e]),open('work/lines.json','w'))
open('web/lines.js','w').write('export default '+json.dumps(dict(total=N,lines=L,mouth=[round(float(x),2) for x in e]))+';')
for l in L: print(l['id'],l['who'],int(l['a']*30),int(l['b']*30),' '.join(f"{x['t']}@{int(x['a']*30)}" for x in l['words']))
print('total',N,N/30)
