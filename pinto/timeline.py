# cuts the user's recording by the hand-checked chunks, levels the lines, lays them on one timeline -> voice.wav, work/lines.json, web/lines.js
import json,re,wave,numpy as np
from script import S,CH
SR=24000; w=wave.open('voice/user/in1.wav'); X=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
GAP={'tr1':.35,'tr2':.35,'kasal':3.1,'bawal':1.3,'aksi':1.3,'hulog':1.5,'kami':1.3,'likod':1.1,'sino':1.5,'saan':1.5,'sunog':1.5,'peklat':1.0,'katok':1.1,'tr1b':1.9,'tr2b':.35,'mama':1.0,'huwag':.75,'sila':1.3,'ako':5.0}
TAIL=8.0; order=[s[0] for s in S]; i=order.index('katok'); order[i+1:i+1]=['tr1b','tr2b']; T={s[0]:s for s in S}
syl=lambda w:max(1,len(re.findall(r'[aeiouAEIOU]',w)))+(.35 if w[-1] in '.?!,' else 0)
def cut(id):
    c=CH[id]; a=c[0][1]-(1.02 if id=='mama' else .06); b=c[-1][2]+(.5 if id=='mama' else .14); x=X[int(a*SR):int(b*SR)].copy(); x[:240]*=np.linspace(0,1,240); x[-1200:]*=np.linspace(1,0,1200)
    ws=T[id][3].split(); assert sum(q[0] for q in c)==len(ws),id; W=[]; k=0
    for m,s0,s1 in c:
        g=ws[k:k+m]; k+=m; t=s0-a; tot=sum(map(syl,g))
        for q in g: d=(s1-s0)*syl(q)/tot; W.append(dict(t=q,a=t,b=t+d)); t+=d
    act=x[np.abs(x)>.02]; x*=.12/np.sqrt((act**2).mean()); return x,W
C={}; t=0; L=[]; clips=[]
for id in order:
    src=id.rstrip('b') if id in('tr1b','tr2b') else id; C.setdefault(src,cut(src)); x,W=C[src]; t+=GAP[id]
    L.append(dict(id=id,who=T[src][1],a=round(t+W[0]['a'],3),b=round(t+W[-1]['b'],3),words=[dict(t=q['t'],a=round(t+q['a'],3),b=round(t+q['b'],3)) for q in W])); clips.append((t,x)); t+=len(x)/SR
N=int(round((t+TAIL)*30)); buf=np.zeros(int(N/30*SR)+SR)
for s,x in clips: k=int(s*SR); buf[k:k+len(x)]+=x
buf=buf[:int(N/30*SR)]; buf*=min(1,.85/np.abs(buf).max())
w=wave.open('voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
e=np.array([np.sqrt((buf[int(f*800):int(f*800)+800]**2).mean()) for f in range(N)]); e=np.clip((e-.012)/.16,0,1)**.7; e=np.convolve(e,[.25,.5,.25],'same')
J=dict(total=N,lines=L,mouth=[round(float(v),2) for v in e]); json.dump(J,open('work/lines.json','w')); open('web/lines.js','w').write('export default '+json.dumps(J)+';')
for l in L: print(l['id'],round(l['a']*30),round(l['b']*30),' '.join(f"{q['t']}@{round(q['a']*30)}" for q in l['words']))
print('total',N,round(N/30,1))
