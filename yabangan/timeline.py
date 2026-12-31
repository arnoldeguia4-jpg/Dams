# joins the user's three voice files in story order (the extra English line at the end of c.wav is left out)
import json,re,wave,numpy as np
SR=24000
def rd(k): w=wave.open(f'voice/user/{k}.wav'); return np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
V={k:rd(k) for k in 'abc'}; WHO={'c':'l1','b':'l2','a':'l3'}
S=[('1a',2.75,'c',[("Alam mo pre,",.11,.88),("asensado na talaga ang anak ko!",1.24,3.12),("Engineer na siya ngayon,",3.6,4.78),("at binilhan niya ng mamahaling kotse ang girlfriend niya!",5.01,8.16)]),
('2a',.45,'b',[("Ang anak ko naman pre,",.0,1.54),("professional doctor na!",1.91,3.31),("Nakaraang linggo lang, binilhan niya ng helicopter ang girlfriend niya!",3.75,6.95)]),
('1b',.6,'c',[("Ikaw pre,",8.78,9.3),("ano na ang naabot ng anak mo?",9.71,11.0)]),
('3a',.75,'a',[("Naging bakla ang anak ko pre.",.16,1.8),("Sa gay bar siya nagtatrabaho ngayon.",2.14,3.88)]),
('2b',.95,'b',[("Pasensya na pre.",7.48,8.45),("Siguro dismayado ka sa anak mo ngayon.",8.74,10.86)]),
('3b',.5,'a',[("Dismayado?",4.26,5.13)]),('3c',.3,'a',[("Hindi ah!",5.39,6.35),("Proud pa nga ako!",6.59,7.47)]),
('3d',.3,'a',[("Kasi dalawa ang boyfriend niya.",7.86,9.59)]),('3e',.35,'a',[("Yung isa,",9.81,10.38),("binilhan siya ng mamahaling kotse.",10.52,12.22)]),
('3f',.5,'a',[("Yung isa naman,",12.4,13.3),("binigyan siya ng helicopter!",13.42,14.68)]),('3l',.0,'a',[("Hahaha!",14.77,15.97)]),
('1c',2.0,'c',[("HA?!",11.41,11.86)]),('2c',.22,'b',[("ANO?!",11.11,11.98)])]; TAIL=3.6
syl=lambda w:max(1,len(re.findall(r'[aeiouyAEIOUY]+',w)))+(.35 if w[-1] in '.?!,' else 0)
lev=lambda x:np.sqrt((x[np.abs(x)>.02]**2).mean())
G={'a':.12/lev(V['a']),'b':.12/lev(V['b']),'c':.12/lev(V['c'][:int(12*SR)])}
t=0;L=[];clips=[]
for id,gap,k,ph in S:
    a=max(0,ph[0][1]-.05); b=ph[-1][2]+(.02 if id=='3f' else .1); x=V[k][int(a*SR):int(b*SR)].copy()*G[k]; x[:120]*=np.linspace(0,1,120); x[-400:]*=np.linspace(1,0,400); t+=gap; W=[]
    for tx,s0,s1 in ph:
        g=tx.split(); tot=sum(map(syl,g)); q=t+s0-a
        for w in g: d=(s1-s0)*syl(w)/tot; W.append(dict(t=w,a=round(q,3),b=round(q+d,3))); q+=d
    L.append(dict(id=id,who=WHO[k],a=W[0]['a'],b=W[-1]['b'],words=W)); clips.append((t,x)); t+=len(x)/SR
N=int(round((t+TAIL)*30)); buf=np.zeros(int(N/30*SR)+SR)
for s,x in clips: i=int(s*SR); buf[i:i+len(x)]+=x
zb=L[-1]['b']+.13
for q,g in ((.05,.8),(1.2,.6),(2.3,.35)): i=int((zb+q)*SR); x=clips[10][1][:max(0,len(buf)-i)]; buf[i:i+len(x)]+=g*x   # the user's own laugh returns, softer, in the last shot
buf=buf[:int(N/30*SR)]; buf*=min(1,.85/np.abs(buf).max())
w=wave.open('voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
lx=clips[10][1]; w=wave.open('work/laugh.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(lx/np.abs(lx).max()*.8,-1,1)*32767).astype('<i2').tobytes())
e=np.array([np.sqrt((buf[f*800:f*800+800]**2).mean()) for f in range(N)]); e=np.clip((e-.012)/.16,0,1)**.7; e=np.convolve(e,[.25,.5,.25],'same')
J=dict(total=N,lines=L,mouth=[round(float(v),2) for v in e]); json.dump(J,open('work/lines.json','w')); open('web/lines.js','w').write('export default '+json.dumps(J)+';')
print(' '.join(f"{l['id']}:{round(l['a']*30)}-{round(l['b']*30)}" for l in L)); print('total',N,round(N/30,1))
