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
T={k:lines(k) for k in ('Ligaya2','Tomas2','Lola2','Bata1')}
A={k:load(f'voice/{k}.mp3') for k in T}
LI,TO,LO,YO='Ligaya2','Tomas2','Lola2','Bata1'
# id, speaker, take, index, gap before (s)
SEQ=[('hook','ligaya',LI,0,.4),('relo','ligaya',LI,1,.6),('sayo','tomas',YO,0,.4),('araw','ligaya',LI,2,.6),('matanda','ligaya',LI,3,.45),
('miss','manong',TO,0,.7),('opo','ligaya',LI,4,.4),('gwapo','manong',TO,1,.4),('mas','ligaya',LI,5,.35),('tawa','ligaya',LI,6,.9),
('pandesal','ligaya',LI,7,.6),('tren','ligaya',LI,8,1.3),('wala','ligaya',LI,9,1.8),('limot','ligaya',LI,10,.7),('hindika','manong',TO,2,.7),
('galit','ligaya',LI,11,.35),('ulan','ligaya',LI,12,1.0),('kamay','ligaya',LI,13,.8),
('balik','manong',TO,3,2.8),('takbo','manong',TO,4,.6),('tagal1','ligaya',LI,14,.35),('kasal','manong',TO,5,.9),('sino','lola',LO,0,.5),
('doktor','manong',TO,6,1.1),('nawala','manong',TO,7,.8),('sarado','manong',TO,8,.9),('anak','manong',TO,9,2.2),('akonaman','manong',TO,10,.5),
('ligaw','manong',TO,11,.8),('mas2','lola',LO,1,.5),('kanina','manong',TO,12,1.1),('tomas','lola',LO,2,.9),('nandito','manong',TO,13,.7),
('tagal2','lola',LO,3,.7),('minuto','manong',TO,14,2.0),('manong','lola',LO,4,1.0),('alam','manong',TO,15,.8),('bukas','manong',TO,16,1.4)]
TAIL=7.0
gain={'tala':1.0,'tatay':1.0,'tita':1.0,'boss':1.0}
t=0;L=[];clips=[]
for id,sp,k,i,gap in SEQ:
    ws=T[k][i]; a0=max(0,ws[0]['start']-.06); a1=ws[-1]['end']+.12
    c=A[k][int(a0*SR):int(a1*SR)].copy(); n=int(.03*SR); c[:n]*=np.linspace(0,1,n); m=int(.08*SR); c[-m:]*=np.linspace(1,0,m)
    act=c[np.abs(c)>.02]; rms=np.sqrt((act**2).mean()); c*= .12/rms   # level each line
    if id in('kamay','tomas','minuto'): c*=.9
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
