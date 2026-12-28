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
T={k:lines(k) for k in ('Joy1','Nanay1')}
A={k:load(f'voice/{k}.mp3') for k in T}
J,N_='Joy1','Nanay1'
PHONE={'hello','ingat','kain','mabuti','hipon','kaarawan'}   # heard through Joy's phone
# id, speaker, take, index, gap before (s)
SEQ=[('hook','joy',J,0,.4),('hello','nanay',N_,0,.6),('wrong','joy',J,1,.4),('ingat','nanay',N_,1,.5),('ulit','joy',J,2,.8),('kain','nanay',N_,2,.4),
('iwan','joy',J,3,1.0),('itinama','joy',J,4,.7),('opo','joy',J,5,.7),('tagal','joy',J,6,1.0),('mabuti','nanay',N_,3,.9),('usap','joy',J,7,1.0),
('hipon','nanay',N_,4,.6),('paano','joy',J,8,.5),('kaarawan','nanay',N_,5,1.0),('sinabi','joy',J,9,1.0),('wala','joy',J,10,1.0),('hanap','joy',J,11,1.8),
('pinto','joy',J,12,1.0),('kayo','joy',J,13,2.0),('kung','nanay',N_,6,1.0),('bakit','joy',J,14,.5),('hindi','nanay',N_,7,.7),('kahon','joy',J,15,.8),
('taon','joy',J,16,.8),('tanong','joy',J,17,.8),('noon','nanay',N_,8,.7),('ngayon','joy',J,18,1.8),('hellonay','joy',J,19,.9),('hinihintay','nanay',N_,9,.9)]
TAIL=7.0
gain={'tala':1.0,'tatay':1.0,'tita':1.0,'boss':1.0}
t=0;L=[];clips=[]
for id,sp,k,i,gap in SEQ:
    ws=T[k][i]; a0=max(0,ws[0]['start']-.06)
    pe=T[k][i-1][-1]['end']+.15 if i else 0; x=a0; q=0   # walk back to the true onset of the first word
    while x>pe and q<.1:
        r=np.sqrt((A[k][int((x-.02)*SR):int(x*SR)]**2).mean()+1e-12); x-=.02; q=0 if r>.012 else q+.02
        if q==0: a0=x-.04
    print(id,'onset moved',round(ws[0]['start']-a0,2)) if ws[0]['start']-a0>.12 else 0
    a0=max(a0,ws[0]['start']-1.0); a1=ws[-1]['end']+.12
    c=A[k][int(a0*SR):int(a1*SR)].copy(); n=int(.03*SR); c[:n]*=np.linspace(0,1,n); m=int(.08*SR); c[-m:]*=np.linspace(1,0,m)
    act=c[np.abs(c)>.02]; rms=np.sqrt((act**2).mean()); c*= .12/rms   # level each line
    if id in('tagal','taon'): c*=.92
    if id in PHONE:
        F=np.fft.rfft(c); fr=np.fft.rfftfreq(len(c),1/SR); F*=(1/(1+(330/np.maximum(fr,1))**6))*(1/(1+(fr/3300)**8)); c=np.fft.irfft(F,len(c)).astype(np.float32); act=c[np.abs(c)>.02]; c*=.125/np.sqrt((act**2).mean())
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
