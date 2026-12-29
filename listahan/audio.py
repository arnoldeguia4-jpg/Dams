# Original score (music box, felt piano, strings) + synthesized SFX -> out/music.wav, out/sfx.wav
import numpy as np, wave, json
from remap import R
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

curveR=lambda p:curve([(R(t),v) for t,v in p])
B=60/66; BAR=4*B      # slow kundiman-like ballad: piano + strings, music box for the childhood
L=json.load(open('work/lines.json'))['lines']; AT={l['id']:l['a'] for l in L}; EN={l['id']:l['b'] for l in L}
C={'Am':[45,57,60,64],'F':[41,57,60,65],'C':[48,55,60,64],'G':[43,59,62,67],'Dm':[38,57,62,65],'E7':[40,56,62,64],'Em':[40,55,59,64],'C/E':[40,55,60,67],'G7':[43,59,62,65]}
P={'A':['Am','F','C','G','Dm','Am','E7','Am'],'S':['F','G','C/E','Am','Dm','G','C','E7'],'M':['C','G','Am','F','C/E','Dm','G7','C']}
tune={'A':[[(0,76),(2,72)],[(0,69),(2,72)],[(0,67),(1.5,72),(2,76)],[(0,74)],[(0,77),(2,74)],[(0,72),(3,71)],[(0,68),(2,71)],[(0,69)]],
 'S':[[(0,69),(1,72),(2,77)],[(0,79),(2,74)],[(0,76),(1,79),(2,84)],[(0,81),(3,79)],[(0,77),(1,81),(2,86)],[(0,83),(2,79)],[(0,84),(2,79)],[(0,80),(2,76)]],
 'M':[[(0,79),(1.5,76),(2,72)],[(0,74),(2,79)],[(0,76),(1.5,79),(2,84)],[(0,81),(2,77)],[(0,79),(2,84)],[(0,81),(1,79),(2,77)],[(0,74),(2,71)],[(0,72)]]}
X=[R(q) for q in(0,6.2,56.6,68.2,73.1,82.2,93.4,106.1,116,123.7,130.7,136.3,142.2,148.3)]; K=['A','M','A','A','A','A','S','S','S','S','A','S','M','M']
form=[]
for q,(t0,k) in enumerate(zip(X,K)):
    e=X[q+1] if q+1<len(X) else D; t=t0;i=0
    while t<e-.3: form.append((t,k,i%8,min(BAR,e-t))); t+=BAR;i+=1
bx,pn,st=(np.zeros(n) for _ in range(3))
for t,k,i,d in form:
    ch=C[P[k][i]]; nb=d/B
    for b,m in tune[k][i]:
        if b<nb: add(bx,t+b*B,box(m),.5); add(pn,t+b*B,piano(m-12 if k!='S' else m),.32)
    add(pn,t,piano(ch[0]),.55)
    for b,j in((.5,1),(1,2),(1.5,3),(2,2),(2.5,3),(3,2),(3.5,1)):
        if b<nb: add(pn,t+b*B,piano(ch[j]),.14)
    for m in ch: add(st,t-.15,strg(m,d+.9),.16)
    if k=='S': add(st,t-.1,strg(tune[k][i][0][1],d+.8),.16)
bx*=curveR([(0,0),(6,0),(6.3,1),(20,.8),(33,.7),(40,.2),(56,0),(82,0),(94,.4),(106,.1),(142,.5),(148,1),(163,1)])
pn*=curveR([(0,.5),(6,.5),(7,.4),(37,.7),(56,.6),(66,.3),(68,.8),(82,.6),(93.4,1),(116,1),(127,.8),(130.5,.3),(131.5,.0),(136,.1),(137,1),(163,1)])
st*=curveR([(0,1.3),(5.5,.8),(6.5,.35),(26,.5),(37,.5),(50,.7),(56.6,1),(65,1.7),(68.4,.7),(81,.6),(88,1.1),(93.4,.9),(104,1.3),(112,1.5),(116,1),(123.7,1.7),(129,1.8),(130.6,.4),(131.6,.05),(135.8,.12),(137,1.3),(148,1.2),(156,1),(163,1.2)])
m=bx+pn+st
for a,b in((0,R(4)),(R(56.6),R(68))):   # low pulse under the fight
    t=a
    while t<b: add(m,t,piano(33,1.4),.55); t+=B
ir=T(2.4); ir=lp(rng.standard_normal(len(ir)),3800)*np.exp(-2.6*ir); ir/=np.sqrt((ir**2).sum()); Z=len(m)+len(ir); wet=np.fft.irfft(np.fft.rfft(m,Z)*np.fft.rfft(ir,Z),Z)[:len(m)]; m=m*.8+wet*.38
m*=curve([(0,1),(D-2.5,1),(D-.1,0),(300,0)]); dk=np.ones(n); tt=np.arange(n)/SR
for l in L: g=.5 if l['id'] in('kain','bayad','bahay','nay') else .62; dk=np.minimum(dk,np.interp(tt,[l['a']-.35,l['a']-.02,l['b'],l['b']+.5],[1,g,g,1]))
m*=dk
s=np.zeros(n); F=lambda f:R(f/30)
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
def steam(d,lofi=0):   # chuffing train with a two-note horn
    t=T(d); r=np.interp(t,[0,d*.7,d],[9,4,1.5]); ph=np.cumsum(r)/SR; e=np.exp(-5*(ph%1)); x=lp(noise(d),1500)*3*e+lp(noise(d),160)*3
    h=np.zeros_like(t)
    for a0,l in((.05,.45),(.62,1.0)):
        g=np.interp(t,[a0,a0+.05,a0+l,a0+l+.2],[0,1,1,0]); h+=g*sum(np.sin(2*np.pi*f*t+k)/k for f in(311,370,466) for k in(1,2,3))
    x=(x*.6+h*.35)*np.interp(t,[0,.3,d-.8,d],[.3,1,.8,0]); return bp(x,500,2200)*2.4+.03*noise(d) if lofi else x
def tick(k): t=T(.05); return np.sin(2*np.pi*(2300-k*500)*t)*np.exp(-110*t)
def click(): t=T(.09); return bp(noise(.09),900,4200)*np.exp(-50*t)*3
def sweep(): return bp(noise(.38),1200,6000)*np.sin(np.pi*T(.38)/.38)
def paperr(): return bp(noise(.28),1500,7000)*np.exp(-9*T(.28))
def creak(d=1.1): t=T(d); ph=np.cumsum(np.interp(t,[0,d*.45,d],[55,125,80]))/SR; return bp((ph%1<.12)*1.,300,2400)*np.sin(np.pi*t/d)*3
def hit(): t=T(1.6); return np.sin(2*np.pi*(40*t+6*(1-np.exp(-18*t))))*np.exp(-3.2*t)+.35*lp(noise(1.6),700)*np.exp(-9*t)
def keys(): o=np.zeros(int(.7*SR)); [add(o,rng.random()*.35,sum(np.sin(2*np.pi*f*(1+.05*rng.random())*T(.25))*np.exp(-22*T(.25)) for f in(3100,4700,6900)),.25) for _ in range(6)]; return o
def rattle(): o=np.zeros(int(.7*SR)); [add(o,i*.09,bp(noise(.08),700,3600)*np.exp(-45*T(.08))*3,.5) for i in range(5)]; return o
def cry(d=.75,f0=430):  # small synthetic newborn "uwaa"
    t=T(d); f=f0*np.interp(t,[0,.12,d*.6,d],[.82,1.12,1.05,.78])*(1+.025*np.sin(2*np.pi*7*t)); ph=2*np.pi*np.cumsum(f)/SR; x=sum(np.sin(k*ph)/k**.8*np.exp(-((k*f0-1250)/900)**2) for k in range(1,9)); return x*np.sin(np.pi*np.minimum(1,t/d))**.6*(1+.15*lp(rng.standard_normal(len(t)),60)*4)
def step(): return thud()*.5
def tires(): t=T(.9); return bp(noise(.9),900,2600)*np.sin(np.pi*t/.9)*1.5+np.sin(2*np.pi*(880*t-90*t*t))*.15*np.sin(np.pi*t/.9)

def sob(d=.5): x=bp(noise(d),700,3200); t=T(d); return x*(np.exp(-((t-.1)/.045)**2)+.8*np.exp(-((t-.26)/.05)**2))   # breathy sniffle
def scrib(d): t=T(d); return bp(noise(d),2200,7500)*np.abs(np.sin(2*np.pi*4.5*t))**1.5*np.sin(np.pi*t/d)**.3
def flutter(d): t=T(d); return bp(noise(d),1500,6500)*np.abs(np.sin(2*np.pi*(17*t-3*t*t)))**2*np.exp(-1.5*t)
def bang(): o=thud()*1.2; o=np.pad(o,(0,SR//2)); add(o,0,bp(noise(.2),200,2200)*np.exp(-22*T(.2))*3,1); return o
for f in(103,186,766,1131,1291,1330,1698,1869,2046,2194,2803,2975,3711,3832,3926,4088,4450,4736): add(s,F(f-4),whoosh(),.45)
for f in(350,1367,1610,2122,2346,2541,2671,2882,3345,3418,3478,3958,3984,4145,4674): add(s,F(f-5),whoosh(.5,150,1200),.4)
add(s,0,hit(),1.0)
for th in(64,1934): add(s,F(th-8),whoosh(.4,500,3600),1.1); add(s,F(th),hit(),.9); add(s,F(th+2),flutter(1.7),.55)
add(s,F(248),clink(),.35)
for a,b in((186,234),(1512,1604),(1131,1145)):
    for f in range(a,b,13): add(s,F(f),step(),.3)
for f in range(3711,3831,9): add(s,F(f),step(),.55)
for a,d in((440,2.4),(890,2.6),(2541,1.0),(2628,.9),(3482,2.2),(4584,1.6),(4680,.5),(4692,.6),(4708,.5)): add(s,F(a),scrib(d),.35)
for f in(660,2470,3183): add(s,F(f),paperr(),.4)
add(s,F(786),chime(),.3)
for f in(1204,1299,1338,1399): add(s,F(f),paperr(),.4)
add(s,F(1627),pop(),.3); add(s,F(1690),hit(),.35)
for f in range(1704,1862,24): add(s,F(f),heart(),.8)
for f in(1690,1734,2006): add(s,F(f),thunder(),.55)
for f in range(2050,2100,12): add(s,F(f),step(),.45)
add(s,F(2118),bang(),1.0)
d=17; rn=lp(noise(d),6500)-lp(noise(d),700); add(s,F(2194),rn*np.interp(T(d),[0,.6,d-1,d],[0,1,.8,0]),.07)
add(s,F(2346),cloth(.6),.5); add(s,F(2352),creak(.5),.25)
for f in(2741,2948,3079,3154,3222,3440,3464,3630,3684,3965,4170,4214,4250,4330,4410): add(s,F(f),sob(),.3)
add(s,F(2700),heart(),.7); add(s,F(2730),heart(),.7)
add(s,F(3322),thud(),.6); add(s,F(3322),paperr(),.5)
for i in range(16): add(s,F(3353+i*2.8),tick(i%2),.28)
add(s,F(3400),chime(),.4); add(s,F(3835),bang(),1.0); add(s,F(3835),creak(.6),.4)
add(s,F(3930),box(76,2),.18); add(s,F(3984),cloth(.5),.4); add(s,F(3990),clink(),.15)
add(s,F(4078),cloth(.4),.4); add(s,F(4108),thud(),.5); add(s,F(4108),cloth(.6),.5); add(s,F(4163),thud(),.4)
add(s,F(4450),chime(),.4); add(s,F(4726),chime(),.35); add(s,F(4790),chime(),.4)
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
