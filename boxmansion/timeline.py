# splits the user's single voice file into lines, moves Mom's line to its place, writes voice.wav + word times
import json,re,wave,numpy as np
SR=24000; w=wave.open('voice/user/n.wav'); X=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
# id, gap before, [(text, start, end in the recording)...]
S=[('n1',.12,[("Mom tells you to clean your room.",.0,1.58),("So you hide in the one thing she never checks.",1.89,4.49),("An empty box.",4.93,6.19)]),
('n2',.3,[("But your legs stick out.",6.70,7.75),("So you cut the back off,",8.11,9.27),("and tape on a second box.",9.36,10.75)]),
('n3',.35,[("Now it's dark, and hot.",11.24,12.88),("So you cut a window,",13.27,14.17),("and plug in a fan.",14.30,15.29)]),
('n4',.4,[("But now Mom sees a box with a window.",15.81,17.77),("So you write",18.2,18.69),("\"old socks\" on the front.",18.89,20.24),("Nobody opens old socks.",20.56,22.2)]),
('n5',.45,[("Then you get hungry.",22.77,23.6),("So you order a pizza.",23.85,24.86),("To the box.",25.25,26.05)]),
('n6',.55,[("Now the pizza guy knows your secret.",26.62,28.37),("So you give him a bedroom.",28.79,29.82)]),
('n7',.5,[("But two people don't fit.",30.21,31.58),("So you stack more boxes, and build upstairs.",31.95,34.49)]),
('n8',.55,[("Then the tower hits the ceiling.",34.97,36.49),("So you paint it to look just like the wall.",36.87,38.82)]),
('n9',.4,[("Now nobody can see it.",39.17,40.5)]),('na',.5,[("So you keep going.",40.9,41.75)]),
('nb',.3,[("A slide.",42.07,42.78)]),('nc',.6,[("A movie theater.",42.93,43.79)]),('nd',.6,[("A swimming pool.",43.88,44.93)]),
('ne',.8,[("But cardboard hates water.",45.41,46.98)]),
('nf',1.9,[("Mom opens the door.",47.49,48.56),("She looks at the boxes.",48.88,49.99),("She looks at your room.",50.31,52.01)]),('ng',.5,[("And it's spotless.",52.18,53.03)]),
('nh',.55,[("Because everything on your floor is now inside the box.",53.38,56.52)]),
('ni',.35,[("You cleaned your whole room,",56.81,58.68),("by hiding from cleaning your room.",58.78,60.49)]),
('nj',.4,[("Mom smiles.",61.03,61.94),("Then she points at the giant wet pile.",62.33,64.48)]),
('q1',.35,[("Great!",68.0,68.56),("Now clean that.",68.85,70.07)]),
('nk',.65,[("So you look for a bigger box.",65.12,67.59)])]; TAIL=.75
syl=lambda w:max(1,len(re.findall(r'[aeiouyAEIOUY]+',w)))+(.35 if w[-1] in '.?!,' else 0)
lev=lambda x:np.sqrt((x[np.abs(x)>.02]**2).mean())
gN=.12/lev(X[:int(67.7*SR)]); gM=.12/lev(X[int(67.9*SR):])
t=0;L=[];clips=[]
for id,gap,ph in S:
    a=max(0,ph[0][1]-.07); x=X[int(a*SR):int((ph[-1][2]+.12)*SR)].copy()*(gM if id=='q1' else gN); x[:200]*=np.linspace(0,1,200); x[-1200:]*=np.linspace(1,0,1200); t+=gap; W=[]
    for tx,s0,s1 in ph:
        g=tx.split(); tot=sum(map(syl,g)); q=t+s0-a
        for k in g: d=(s1-s0)*syl(k)/tot; W.append(dict(t=k,a=round(q,3),b=round(q+d,3))); q+=d
    L.append(dict(id=id,who='mom' if id=='q1' else 'nar',a=W[0]['a'],b=W[-1]['b'],words=W)); clips.append((t,x)); t+=len(x)/SR
N=int(round((t+TAIL)*30)); buf=np.zeros(int(N/30*SR)+SR)
for s,x in clips: k=int(s*SR); buf[k:k+len(x)]+=x
buf=buf[:int(N/30*SR)]; buf*=min(1,.85/np.abs(buf).max())
w=wave.open('voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('<i2').tobytes())
e=np.array([np.sqrt((buf[f*800:f*800+800]**2).mean()) for f in range(N)]); e=np.clip((e-.012)/.16,0,1)**.7; e=np.convolve(e,[.25,.5,.25],'same')
J=dict(total=N,lines=L,mouth=[round(float(v),2) for v in e]); json.dump(J,open('work/lines.json','w')); open('web/lines.js','w').write('export default '+json.dumps(J)+';')
print(' '.join(f"{l['id']}:{round(l['a']*30)}-{round(l['b']*30)}" for l in L)); print('total',N,round(N/30,1))
