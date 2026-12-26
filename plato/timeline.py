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
T={k:lines(k) for k in ['Buboy1','Buboy2','Nanay1','Nanay2','Nene1','Nene2']}
A={k:load(f'voice/{k}.mp3') for k in T}
BU,NA,NE='Buboy1','Nanay1','Nene1'
# id, speaker, take, index, gap before (s)
SEQ=[('grow','buboy',BU,0,.4),('tall','nanay',NA,0,.5),('bunso','buboy',BU,1,.45),('nay','buboy',BU,2,.5),('ignored','buboy',BU,3,1.1),
('galit','buboy',BU,4,.6),('bagyo','buboy',BU,5,.55),('bantay','buboy',BU,6,1.5),('plato','buboy',BU,7,.6),('bakit','nene',NE,0,.6),
('uwi','nanay',NA,1,.6),('here','buboy',BU,8,.7),('kandila','buboy',BU,9,2.0),('kaya','buboy',BU,10,2.2),('miss','nanay',NA,2,1.6),
('paalam','buboy',BU,11,1.3),('buboy','nanay',NA,3,1.8),('ubos','nene',NE,1,1.2)]
TAIL=6.5
gain={'tala':1.0,'tatay':1.0,'tita':1.0,'boss':1.0}
t=0;L=[];clips=[]
for id,sp,k,i,gap in SEQ:
    ws=T[k][i]; a0=max(0,ws[0]['start']-.06); a1=ws[-1]['end']+.12
    c=A[k][int(a0*SR):int(a1*SR)].copy(); n=int(.03*SR); c[:n]*=np.linspace(0,1,n); m=int(.08*SR); c[-m:]*=np.linspace(1,0,m)
    act=c[np.abs(c)>.02]; rms=np.sqrt((act**2).mean()); c*= .12/rms   # level each line
    if id in('here','kandila','kaya','buboy'): c*=.88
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
