# Original score (music box, felt piano, strings) + synthesized SFX -> out/music.wav, out/sfx.wav
import numpy as np, wave, json
SR=48000; N=json.load(open('work/lines.json'))['total']; D=N/30; n=int(D*SR)+SR*2
rng=np.random.default_rng(11); T=lambda s:np.arange(int(s*SR))/SR
def add(b,t,x,g=1):
    i=int(t*SR)
    if i<0 or i>=len(b): return
    x=x[:len(b)-i]; b[i:i+len(x)]+=g*x
hz=lambda m:440*2**((m-69)/12)
def lp(x,fc):  # fft low-pass
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def bp(x,a,b): X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*np.exp(-((np.log(np.maximum(f,1))-np.log((a*b)**.5))/np.log(b/a)*2)**2),len(x))
def box(m,d=2.2): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-2.6*t)+.35*np.sin(2*np.pi*f*3.01*t)*np.exp(-6*t)+.12*np.sin(2*np.pi*f*6.2*t)*np.exp(-14*t))*np.minimum(1,t/.002)
def piano(m,d=3.4): t=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-(1.1+.75*k)*t)/k**1.55 for k in range(1,8))*np.minimum(1,t/.008)
def strg(m,d):
    t=T(d);f=hz(m);x=np.zeros_like(t)
    for c in(-6,-2,3,7):
        ph=2*np.pi*f*2**(c/1200)*t+.25*np.sin(2*np.pi*5.1*t+c); x+=sum(np.sin(k*ph+c*k)/k**1.4 for k in range(1,7))
    e=np.minimum(1,t/.7)*np.minimum(1,(d-t)/.9).clip(0); return x*e/4
def curve(p): return np.interp(np.arange(n)/SR,[a for a,_ in p],[b for _,b in p])
B=60/66; BAR=4*B
C={'C':[48,55,60,64],'G':[43,55,59,62],'Am':[45,52,60,64],'F':[41,53,57,60],'Em':[40,52,55,59],'Dm':[38,53,57,62],'E':[40,52,56,59],'Gs':[43,55,60,62]}
C['Bb']=[46,53,58,62]
prog=['F','C','Dm','Bb','F','Dm','Bb','C','F','C','Dm','Am','Bb','F','Bb','C','Dm','Bb','F','C','F','F']
mel={0:[(0,81),(1.5,79),(2,77)],1:[(0,76),(1,79),(2,84)],2:[(0,81),(2,77)],3:[(1,74),(2,77),(3,79)],4:[(0,81),(2,77)],7:[(2,79),(3,76)],8:[(0,81),(.5,84),(1,86),(2,84)],9:[(0,79),(1,84),(2,83)],10:[(0,81),(2,77)],11:[(0,76),(2,72)],14:[(0,74),(1,77),(2,81),(3,79)],15:[(0,79),(1,76),(2,72)],16:[(0,77),(1,81),(2,84),(3,81)],17:[(0,82),(1,81),(2,77)],18:[(0,81),(1,84),(2,86),(3,84)],19:[(0,88),(1,86),(2,84),(3,79)],20:[(0,81),(2,84)],21:[(0,89)]}
bx,pn,st=(np.zeros(n) for _ in range(3))
for i,c in enumerate(prog):
    t=i*BAR; ch=C[c]
    if t>D: break
    for b,m in mel.get(i,[]): add(bx,t+b*B,box(m),.5); add(pn,t+b*B,piano(m-12),.28)
    for k,m in enumerate([ch[0],ch[2],ch[3],ch[1]+12,ch[3],ch[2],ch[1]+12,ch[2]]): add(pn,t+k*B/2,piano(m),.34 if k else .5)
    for m in ch: add(st,t-.15,strg(m,BAR+.9),.16)
    add(st,t-.1,strg(ch[2]+12,BAR+.8),.07)
bx*=curve([(0,.9),(13,.9),(14,.4),(21.4,.2),(21.8,0),(26.2,0),(26.8,.9),(43,.9),(45.4,.3),(47,0),(53,.1),(56,.7),(65,1),(78,1)])
pn*=curve([(0,.5),(6,.9),(13,.8),(21.5,.6),(22,.1),(26,.1),(26.8,.9),(43,.8),(45.5,.25),(48,0),(52,.4),(56,1),(65,1),(66,.5),(68,1),(78,1.1)])
st*=curve([(0,0),(4,.2),(13,.5),(21,.8),(22,1.3),(26,1),(27,.3),(40,.5),(45.6,.8),(48,.3),(52,.7),(56,1.1),(62,1.5),(65.5,1.3),(66.5,.3),(68.5,1.5),(73,1.7),(76,.9),(78,0)])
m=bx+pn+st
for a,b in((22,26),(45.8,52)):   # low heartbeat under the storm and the reveal
    t=a
    while t<b: x=T(.5); add(m,t,np.sin(2*np.pi*(52*x+6*(1-np.exp(-18*x))))*np.exp(-7*x),.6); t+=B
# hall reverb
ir=T(2.4); ir=lp(rng.standard_normal(len(ir)),3800)*np.exp(-2.6*ir); ir/=np.sqrt((ir**2).sum()); L=len(m)+len(ir); wet=np.fft.irfft(np.fft.rfft(m,L)*np.fft.rfft(ir,L),L)[:len(m)]; m=m*.8+wet*.38
m*=curve([(0,0),(.3,1),(75,1),(77.4,0),(90,0)])
dk=np.ones(n)   # duck the score under every spoken line, most under the last one
for l in json.load(open('work/lines.json'))['lines']:
    g=.45 if l['id'] in('kandila','kaya','buboy') else .62; tt=np.arange(n)/SR
    dk=np.minimum(dk,np.interp(tt,[l['a']-.35,l['a']-.02,l['b'],l['b']+.5],[1,g,g,1]))
m*=dk
# ---------- SFX ----------
s=np.zeros(n); F=lambda f:f/30
def noise(d): return rng.standard_normal(int(d*SR))
def whoosh(d=.4,a=400,b=2600): x=noise(d);t=T(d)/d; return (bp(x,a,b*.6)*(1-t)+bp(x,a*2,b*1.6)*t)*np.sin(np.pi*t)**2*2
def pop(): t=T(.12); return np.sin(2*np.pi*(320*t+1500*t*t))*np.exp(-32*t)
def thud(): t=T(.5); return np.sin(2*np.pi*(46*t+5*(1-np.exp(-30*t))))*np.exp(-9*t)+.3*lp(noise(.5),500)*np.exp(-24*t)
def coin(k): t=T(.7); return sum(np.sin(2*np.pi*f*(1+.02*k)*t)*np.exp(-d*t) for f,d in((2630,9),(4180,13),(6100,20)))*.35
def drip(): t=T(.22); return np.sin(2*np.pi*(700*t+2600*t*t))*np.exp(-20*t)
def cloth(d): return bp(noise(d),900,5200)*(np.abs(np.sin(T(d)*19))**2)*np.sin(np.pi*T(d)/d)
def chime(): return sum(np.pad(box(a,1.8),(int(i*.07*SR),0))[:int(1.8*SR)] for i,a in enumerate((84,88,91,96)))*.35
def heart(): t=T(.4); b=np.sin(2*np.pi*(50*t+3*(1-np.exp(-40*t))))*np.exp(-13*t); return b+np.pad(b*.7,(int(.2*SR),0))[:len(b)]
def crowd(d,a,b): return bp(noise(d),a,b)*np.sin(np.pi*T(d)/d)**1.2
def bark(k): t=T(.2); return (np.sin(2*np.pi*(430+k*40)*t-900*2*np.pi*t*t*.6)+.5*bp(noise(.2),500,2200))*np.sin(np.pi*np.minimum(1,t/.18))**.7*np.exp(-6*t)
def thunder(d=2.6): t=T(d); return lp(noise(d),190)*4*np.exp(-1.5*t)*(1+.6*np.sin(9*t))+bp(noise(d),200,1500)*np.exp(-12*t)*.8
def clink(): t=T(.5); return sum(np.sin(2*np.pi*f*t)*np.exp(-e*t) for f,e in((2100,14),(3350,18),(5200,26)))*.4
for f in(102,330,888,2020,2212): add(s,F(f),whoosh(),.5)
for f in(652,792,1368,1415,2140): add(s,F(f),whoosh(.5,150,1200),.6)
for i in range(4): add(s,F(120+i*9),bp(noise(.11),1500,6000)*np.sin(np.pi*T(.11)/.11),.25)   # pencil
for i in range(5): add(s,F(406+i*11),thud(),.28)                                              # Nanay walks off
rn=lp(noise(5.2),6500)-lp(noise(5.2),700); t=T(5.2); add(s,F(648),rn*np.interp(t,[0,.5,4.4,5.2],[0,1,1,0]),.22)
for f,g in((664,.9),(718,1),(752,.6),(786,1.1)): add(s,F(f),thunder(),g)
for f in(660,674,690,700): add(s,F(f),bark(0),.45)
for f in(796,803,884): add(s,F(f),bark(2),.5)
add(s,F(975),pop(),.4); add(s,F(978),chime(),.4); add(s,F(900),clink(),.3); add(s,F(1172),clink(),.3)
for f in(1463,1487,1511,1535,1559): add(s,F(f),heart(),.9)
add(s,F(1487),thud(),.7); add(s,F(1580),chime(),.35)
for f in(1712,1744,1786): add(s,F(f),drip(),.3)
add(s,F(1930),chime(),.5); add(s,F(1966),whoosh(.9,300,1800),.3)
add(s,F(2033),pop(),.4); add(s,F(2069),clink(),.6); add(s,F(2074),chime(),.5)
for f in(2150,2160,2186): add(s,F(f),bark(3),.45)
add(s,F(2168),chime(),.5); add(s,F(2222),chime(),.4)
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
