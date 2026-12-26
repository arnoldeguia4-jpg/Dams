# Original score (music box, felt piano, strings) + synthesized SFX -> out/music.wav, out/sfx.wav
import numpy as np, wave, json
SR=48000; N=json.load(open('work/lines.json'))['total']; D=N/30; n=int(D*SR)+SR*2
rng=np.random.default_rng(4); T=lambda s:np.arange(int(s*SR))/SR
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
B=60/72; BAR=4*B
C={'C':[48,55,60,64],'G':[43,55,59,62],'Am':[45,52,60,64],'F':[41,53,57,60],'Em':[40,52,55,59],'Dm':[38,53,57,62],'E':[40,52,56,59],'Gs':[43,55,60,62]}
prog=['C','Am','F','Gs','Am','F','Dm','E','F','C','Dm','E','Am','F','C','G','F','Em','Am','F','G','Am','F','G','C','Am','F','G','C']
mel={0:[(0,76),(1,79),(2,84),(3,83)],1:[(0,81),(1.5,79),(2,76)],2:[(0,77),(1,81),(2,84),(3,81)],3:[(0,79),(2,74)],4:[(0,76),(1,72),(2,71),(3,72)],5:[(0,69),(2,72)],8:[(0,81),(1,84),(2,86),(3,84)],9:[(0,79),(.5,84),(1,88),(2,84)],12:[(0,72),(1,71),(2,69)],13:[(0,77),(1,76),(2,72)],14:[(0,76),(1,79),(2,84),(3,83)],15:[(0,79),(1,83),(2,86)],16:[(0,84),(1,81),(2,77)],17:[(0,79),(2,76)],18:[(0,84),(1,83),(2,81),(3,76)],19:[(0,77),(1,81),(2,84)],22:[(2,72),(3,74)],23:[(0,76),(1,79),(2,84),(3,83)],24:[(0,88),(1,84),(2,79),(3,84)],25:[(0,81),(1.5,79),(2,76),(3,79)],26:[(0,84),(1,81),(2,84),(3,86)]}
bx,pn,st=(np.zeros(n) for _ in range(3))
for i,c in enumerate(prog):
    t=i*BAR; ch=C[c]
    if t>D: break
    for b,m in mel.get(i,[]): add(bx,t+b*B,box(m),.5); add(pn,t+b*B,piano(m-12),.28)
    for k,m in enumerate([ch[0],ch[2],ch[3],ch[1]+12,ch[3],ch[2],ch[1]+12,ch[2]]): add(pn,t+k*B/2,piano(m),.34 if k else .5)
    for m in ch: add(st,t-.15,strg(m,BAR+.9),.16)
    add(st,t-.1,strg(ch[2]+12,BAR+.8),.07)
bx*=curve([(0,1),(18,.9),(18.8,0),(25,0),(25.6,1),(31,1),(31.3,.1),(42,.5),(56,1),(67,.7),(71,.8),(74.2,0),(76.6,.3),(79,1),(89,1)])
pn*=curve([(0,.25),(6,.8),(18.4,.8),(18.9,.15),(25.2,.3),(26,1),(31,.8),(31.4,.35),(37,.9),(55,.8),(67,.8),(74,.6),(74.3,0),(76.4,0),(77,.9),(90,1.1)])
st*=curve([(0,0),(6.3,.15),(8,.8),(18.4,.6),(18.8,.9),(25,.6),(31,.4),(32,1),(41,1.1),(43,.5),(53,.6),(57,1.4),(60,.9),(67,.8),(74,1.1),(74.3,0),(75.8,0),(78,1.0),(82,1.7),(86,1.6),(88,.9),(90,0)])
m=bx+pn+st
for a,b in((18.8,24.9),(31.1,36.6),(67.4,70.6)):   # low tension pulse for the boss / Tita
    t=a
    while t<b: x=T(.5); add(m,t,np.sin(2*np.pi*(55*x+6*(1-np.exp(-18*x))))*np.exp(-7*x),.55); t+=B/2
# hall reverb
ir=T(2.4); ir=lp(rng.standard_normal(len(ir)),3800)*np.exp(-2.6*ir); ir/=np.sqrt((ir**2).sum()); L=len(m)+len(ir); wet=np.fft.irfft(np.fft.rfft(m,L)*np.fft.rfft(ir,L),L)[:len(m)]; m=m*.8+wet*.38
m*=curve([(0,0),(.3,1),(86,1),(88.6,0),(90,0)])
dk=np.ones(n)   # duck the score under every spoken line, most under the last one
for l in json.load(open('work/lines.json'))['lines']:
    g=.34 if l['id']=='happy' else .5 if l['id']=='hug' else .62; tt=np.arange(n)/SR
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
for f in(191,453,1105,1755): add(s,F(f),whoosh(.5,150,1200),.7)
for f in(298,553,845,927,1252,1591,1697,1831,2013,2121,2223): add(s,F(f),whoosh(),.5)
for f in(566,607,650,681): add(s,F(f),thud(),.8)
for i in range(6): add(s,F(773+i*12),coin(i%3),.6)
for i in range(22): add(s,F(768+i*3.1),coin((i*5)%4),.16)
add(s,F(857),pop(),.4); add(s,F(1346),chime(),.45); add(s,F(1020),cloth(.5),.12)
for f in(1439,1455,1535,1548,1561,1574,1587): add(s,F(f),drip(),.45)
add(s,F(1598),cloth(1.5),.3); add(s,F(1646),pop(),.5); add(s,F(1654),chime(),.5)
for f in(1763,1784,1805): add(s,F(f),heart(),.9)
add(s,F(1912),cloth(1.4),.3)
add(s,F(2228),crowd(.9,500,1800),.7)
for f in(2236,2262,2285): add(s,F(f),heart(),1)
add(s,F(2258),cloth(1.1),.35); add(s,F(2314),thud(),.45); add(s,F(2288),chime(),.5); add(s,F(2384),cloth(.6),.25)
t=F(2484)
while t<F(2590):
    g=np.interp(t,[F(2484),F(2500),F(2560),F(2590)],[.1,.4,.35,0]); add(s,t,bp(noise(.05),900,3200)*np.exp(-70*T(.05)),g*(1.1 if t<F(2506) or t>F(2574) else .22)); t+=rng.exponential(.03)
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
