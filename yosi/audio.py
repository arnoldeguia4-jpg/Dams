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

F=lambda f:f/30
J=json.load(open('work/lines.json')); L=J['lines']; C=json.load(open('work/cues.json')); W={l['id']:l for l in L}; wd=lambda i,k:W[i]['words'][k]['a']; en=lambda i:W[i]['b']
sh={m.split(':')[0]:int(m.split(':')[1].split('-')[0]) for m in open('work/shots.txt').read().split()}
# ---------------- light "kanto" comedy tune: ukulele chop, plucked bass, pizzicato melody, shaker ----------------
B=60/112
def pluck(m,d=.7,br=1.): t=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-(4+2.2*k)*t)/k**(1.2/br) for k in range(1,9))*np.minimum(1,t/.003)
def bass(m,d=.5): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-5*t)*np.minimum(1,t/.006)
def shk(): return bp(noise(.07),5000,11000)*np.exp(-50*T(.07))
CH=[[48,60,64,67],[45,57,60,64],[41,57,60,65],[43,59,62,67]]*2
MEL=[[(0,72),(1,76),(1.5,79),(3,76)],[(0,72),(1.5,69),(2.5,72)],[(0,69),(1,72),(1.5,77),(3,76)],[(0,74),(1,71),(2,67)],[(0,79),(.5,76),(1.5,72),(3,74)],[(0,76),(1.5,72),(2.5,69)],[(0,77),(1,76),(2,74),(3,72)],[(0,71),(1.5,74),(2.5,79)]]
m=np.zeros(n)
def groove(a,b,mel=1,tr=0):
    t=a;i=0
    while t<b-.1:
        ch=CH[i%8]
        for k in range(4):
            q=t+k*B
            if q<b-.05:
                add(m,q,bass(ch[0]-(5 if k%2 else 0)+tr),.55 if k%2==0 else .4)
                for j,x in enumerate(ch[1:]): add(m,q+B/2+.012*j,pluck(x+12+tr,.35),.16)
                for z in(0,.5): add(m,q+z*B,shk(),.13 if z else .08)
        if mel:
            for k,x in MEL[i%8]:
                if t+k*B<b-.05: add(m,t+k*B,pluck(x+tr,.6,1.4),.42)
        t+=4*B;i+=1
A0=F(C['A0']); nJ=F(C['nJ']); pop_=F(C['pop']); end_=F(C['end'])
groove(0,A0-.15,0,5); groove(A0,F(C['n5b']),1)
for k in range(int((nJ-F(C['n5b']))/(B/2))): add(m,F(C['n5b'])+k*B/2,pluck(60+min(k,18),.3),.2+.02*k)      # climbing pizzicato while the coins pile up
groove(nJ+.25,F(C['n7h']),0,5)
for i,x in enumerate((60,64,67,72,76,79,84)): add(m,F(C['n7h'])+i*.05,box(x+12,1.8),.35)
groove(F(C['n7h'])+.1,F(sh['b4']),1,5)
t=F(sh['b4'])                                                            # sly walking bass for Berto's question
k=0
while t<F(C['pop'])-.1: add(m,t,bass([45,48,50,51,52,51,50,48][k%8]),.6); add(m,t+B/2,shk(),.1); t+=B; k+=1
def wah(f0,d): t=T(d); f=f0*2**(-.9*t/d/12)*(1+.012*np.sin(2*np.pi*5.5*t)); ph=2*np.pi*np.cumsum(f)/SR; x=sum(np.sin(k*ph)/k**1.1*np.exp(-((k*f0-(500+500*np.abs(np.sin(2*np.pi*2.2*t))))/600)**2) for k in range(1,10)); return x*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.12)
for i,(f0,d) in enumerate(((311,.32),(294,.32),(277,.32),(262,1.0))): add(m,end_+.12+i*.36,wah(f0,d),.8)
groove(end_+1.75,D-.2,1)
dk=np.ones(n); tt=np.arange(n)/SR
for l in L: dk=np.minimum(dk,np.interp(tt,[l['a']-.25,l['a']-.02,l['b'],l['b']+.35],[1,.6,.6,1]))
m*=dk*np.interp(tt,[0,D-.5,D-.02,999],[1,1,0,0])
# ---------------- sound effects ----------------
s=np.zeros(n)
def tick2(): t=T(.06); return np.sin(2*np.pi*1500*t)*np.exp(-90*t)
def boing(): t=T(.6); return np.sin(2*np.pi*np.cumsum(180+120*np.sin(2*np.pi*9*t)*np.exp(-4*t)+160*t)/SR)*np.exp(-5*t)
def puff(): return bp(noise(.75),500,2600)*np.sin(np.pi*T(.75)/.75)**1.5
def bird(k): t=T(.16); return np.sin(2*np.pi*np.cumsum(2700+k*350+900*np.sin(2*np.pi*13*t))/SR)*np.sin(np.pi*t/.16)
def ding(): return box(88,1.4)+.7*box(95,1.4)
def scratch(): t=T(.16); return bp(noise(.16),1800,6500)*np.sin(np.pi*t/.16)
def meow(): t=T(.55); f=np.interp(t,[0,.15,.55],[520,760,430]); ph=2*np.pi*np.cumsum(f)/SR; return sum(np.sin(k*ph)/k**1.2 for k in range(1,6))*np.sin(np.pi*t/.55)**.8
for f in map(int,open('work/trs.txt').read().split(',')): add(s,F(f-4),whoosh(),.4)
amb=lp(noise(D),900); s[:len(amb)]+=amb*.03
for i in range(int(D/1.7)):
    t=i*1.7+rng.random(); 
    if not F(C['n5b'])-.3<t<nJ: [add(s,t+j*.19,bird(rng.integers(0,4)),.1) for j in range(rng.integers(1,4))]
for t in((C['t0']+9)/30,nJ+.3): add(s,t,boing(),.7); add(s,t+.12,flutter(2.0),.5)
add(s,F(C['t0'])+.3,hit(),.5); add(s,nJ+.3,hit(),.6)
for i in('b1','b2','b3','b4'): add(s,F(C[i]+{'b1':10,'b2':8,'b3':12,'b4':12}[i]),puff(),.55)
for t in(wd('b1',0),wd('b2',1),wd('n3',0),wd('n3',4),wd('b3',1),wd('n5',0),wd('n5',4),wd('n5',7),wd('n5',12)): add(s,t,pop(),.6)
for t in(wd('n3',6),wd('n6',2),wd('tr',2)): add(s,t-.05,coin(1),.7); add(s,t+.05,ding(),.35)
for a_,b_ in((C['n3'],C['n3b']),(C['n5'],C['n5b'])):
    for f in range(a_+6,b_-4,8): add(s,F(f),tick2(),.28)
q=F(C['n5b'])
while q<F(C['n6'])-.1: add(s,q,coin(rng.random()*4),.22); q+=.055
for i in range(6): add(s,F(C['n7h'])+.1+i*.07,pop(),.4)
add(s,F(C['n7h'])+.75,chime(),.6); add(s,F(C['n7e']),whoosh(.4,300,1500),.5); add(s,wd('n8',0),thud(),.5)
add(s,pop_,pop(),1.6); add(s,pop_+.02,bp(noise(.12),900,7000)*np.exp(-40*T(.12))*3,.7); add(s,pop_+.3,boing(),.3)
f=W['n9']['a']-.1
while f<D-.5: add(s,f,scratch(),.3); f+=.23
add(s,D-1.15,meow(),.45)
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
