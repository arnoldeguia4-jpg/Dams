import json,re,wave,numpy as np
from lines import S; from chunks import *
SR=24000; X={}
for k in CH: w=wave.open(f'voice/user/{k}.wav'); X[k]=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
syl=lambda w:max(1,len(re.findall(r'[aeiouAEIOU]',w)))+(.35 if w[-1] in '.?!,' else 0)
T={};order=['tr'];c={k:0 for k in CH}
for who,_,t in S: i=c[who]; c[who]+=1; id=who[0]+str(i+1); order.append(id); T[id]=(who,re.sub(r'\[.*?\] ?','',t).split(),CH[who][i])
def cut(id):
    who,ws,ch=T[id]; pre=.72 if id=='r7' else .06; a=ch[0][1]-pre; x=X[who][max(0,int(a*SR)):int((ch[-1][2]+.13)*SR)].copy(); x[:240]*=np.linspace(0,1,240); x[-1400:]*=np.linspace(1,0,1400)
    n=sum(q[0] for q in ch); assert n==len(ws),(id,n,len(ws),ws); W=[];k=0
    for m,s0,s1 in ch:
        g=ws[k:k+m];k+=m;t=s0-a;tot=sum(map(syl,g))
        for q in g: d=(s1-s0)*syl(q)/tot; W.append(dict(t=q,a=t,b=t+d)); t+=d
    act=x[np.abs(x)>.02]; return x*.12/np.sqrt((act**2).mean()),W
t=0;L=[];clips=[]
for id in order:
    src='a5' if id=='tr' else id; x,W=cut(src); t+=GAP[id]; L.append(dict(id=id,who=T[src][0],a=round(t+W[0]['a'],3),b=round(t+W[-1]['b'],3),words=[dict(t=q['t'],a=round(t+q['a'],3),b=round(t+q['b'],3)) for q in W])); clips.append((t,x)); t+=len(x)/SR
N=int(round((t+TAIL)*30)); buf=np.zeros(int(N/30*SR)+SR)
for s,x in clips: k=int(s*SR); buf[k:k+len(x)]+=x
buf=buf[:int(N/30*SR)]; buf*=min(1,.85/np.abs(buf).max())
w=wave.open('voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
e=np.array([np.sqrt((buf[f*800:f*800+800]**2).mean()) for f in range(N)]); e=np.clip((e-.012)/.16,0,1)**.7; e=np.convolve(e,[.25,.5,.25],'same')
J=dict(total=N,lines=L,mouth=[round(float(v),2) for v in e]); json.dump(J,open('work/lines.json','w')); open('web/lines.js','w').write('export default '+json.dumps(J)+';')
print(' '.join(f"{l['id']}:{round(l['a']*30)}-{round(l['b']*30)}" for l in L)); print('total',N,round(N/30,1))
