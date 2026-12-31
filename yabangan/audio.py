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


# ---------------- theme "Tatlong Tatay" (our own tune): ukulele, bass and whistle-like marimba ----------------
c=lambda k:F(C[k])
def pluck(m,d=.9): t=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-(3.4+1.8*k)*t)/k**1.2 for k in range(1,8))*np.minimum(1,t/.003)
def mar(m,d=.6): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-7*t)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-22*t))*np.minimum(1,t/.002)
def bass(m,d=.45): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-5*t)*np.minimum(1,t/.006)
def shk(): return bp(noise(.07),5000,11000)*np.exp(-55*T(.07))
def snap(): return bp(noise(.09),1200,3200)*np.exp(-60*T(.09))*2

def uke(m,d=.8): x=pluck(m,d); y=pluck(m+12,d*.7); x[:len(y)]+=.3*y; return x
m=np.zeros(n)
CH=[(41,[57,60,65]),(38,[57,62,65]),(46,[58,62,65]),(36,[55,60,64])]
TU=[[(0,72),(.5,69),(1,72),(2,77),(3,74)],[(0,72),(1,69),(1.5,65),(2,69)],[(0,70),(.5,74),(1,77),(2.5,74),(3,70)],[(0,67),(1,70),(2,72),(3,67)]]
def groove(a,b,bpm=104,lvl=1,g=1.,tr=0,tune=1,start=0):
    B=60/bpm;t=a;i=start
    while t<b-.1:
        r,tri=CH[i%4]
        for q,x in ((0,r),(2,r+7)):
            if t+q*B<b-.05: add(m,t+q*B,bass(x+tr),.55*g)
        for q,v in ((0,.7),(1,1),(1.5,.6),(2,.7),(3,1),(3.5,.6)):
            if t+q*B<b-.05: [add(m,t+q*B+.012*j,uke(x+tr),.12*g*v) for j,x in enumerate(tri)]
        if tune:
            for q,x in TU[i%4]:
                if t+q*B<b-.05: add(m,t+q*B,mar(x+tr),.36*g)
        if lvl>1:
            for q in range(8):
                if t+q*B/2<b-.05: add(m,t+q*B/2,shk(),(.1 if q%2 else .15)*g)
            for q in (1,3):
                if t+q*B<b-.05: add(m,t+q*B,snap(),.15*g)
        if lvl>2:
            for x in tri: add(m,t,strg(x+tr+12,min(4*B+.4,b-t+.3)),.06*g); add(m,t,strg(r+tr+12,min(4*B+.4,b-t+.3)),.05*g)
        t+=4*B;i+=1
def pad(a,b,xs,g=1): [add(m,a,strg(x,b-a+.5),.12*g) for x in xs]
def disco(a,b,g=1.):
    B=60/124;t=a;i=0
    while t<b-.1:
        r,tri=[(45,[60,64,69]),(41,[60,65,69]),(36,[60,64,67]),(43,[59,62,67])][i//4%4]
        add(m,t,thud(),.9*g); add(m,t+B/2,bass(r+12),.5*g); add(m,t+B/2,shk(),.3*g); add(m,t,bass(r),.4*g); [add(m,t+B/2,uke(x+12,.3),.16*g) for x in tri]
        if i%2: add(m,t,snap(),.35*g)
        t+=B;i+=1
groove(0,c('t1')-.02,120,3,1.1); groove(c('t1'),c('c1')-.05,100,1); groove(c('c1'),c('t2')-.05,120,3,1.05,0,1,2); groove(c('t2'),c('h1')-.05,100,1,1,0,1,1); groove(c('h1'),c('t3')-.05,120,3,1.05,2,1,0)
groove(c('t3'),c('t4')-.3,100,1,.9); pad(c('t4')-.1,c('b1')-.05,(41,57,60,65),.6)                       # it goes quiet: what will he say?
disco(c('b1'),c('r1')-.03,1.); [add(m,c('r1')+.25+k*.17,mar(x,.6),.35) for k,x in enumerate((65,64,63))]
pad(c('t5'),c('t6')-.1,(38,57,62,65),.7); [add(m,c('t5')+.3+k*.8,uke(x),.2) for k,x in enumerate((65,62,57,53))]
groove(c('t7'),c('b2')-.05,108,1,1.); disco(c('b2'),c('g1')-.03,.95); groove(c('g1'),c('t8')-.05,124,3,1.15,2); groove(c('t8'),c('sh')-.05,108,2,1,2,1,2)
pad(c('sh'),c('up'),(45,57,60,63),.7); groove(c('up'),c('k1')-.05,124,3,1.1,2); groove(c('z1'),D-.35,124,3,1.1,2,1,0)
[add(m,D-.42+k*.11,bass(x,.5),.55) for k,x in enumerate((48,43))]
tt=np.arange(n)/SR; dk=np.ones(n)
for l in L: dk=np.minimum(dk,np.interp(tt,[l['a']-.2,l['a']-.02,l['b'],l['b']+.25],[1,.62,.62,1]))
m*=dk*np.interp(tt,[0,.05,D-.12,D-.01,999],[.6,1,1,0,0])
# ---------------- sound effects ----------------
s=np.zeros(n)
def rotor(d,g0=1,g1=1): t=T(d); ph=(t*13)%1; return (lp(noise(d),420)*3*np.exp(-7*ph)+bp(noise(d),500,2600)*.35*np.exp(-9*ph)+.25*np.sin(2*np.pi*88*t)*np.exp(-4*ph))*np.linspace(g0,g1,len(t))*np.minimum(1,t/.08)*np.minimum(1,(d-t)/.15).clip(0)
def horn(): t=T(.32); return sum(np.sin(2*np.pi*f*k*t)/k for f in(466,587) for k in(1,2,3))*np.minimum(1,t/.01)*np.minimum(1,(.32-t)/.04)*.3
def vroom(): t=T(1.1); f=np.interp(t,[0,.35,1.1],[70,190,95]); ph=np.cumsum(f)/SR; return lp(((ph%1)-.5)*2+.3*noise(1.1),900)*np.sin(np.pi*t/1.1)**.6
def kching(): return coin(0)+np.pad(coin(1),(int(.09*SR),0))[:int(.7*SR)]
def cheer(d): t=T(d); return sum(bp(noise(d),a_,a_*1.7)*(1+.5*np.sin(2*np.pi*(3+k)*t+k)) for k,a_ in enumerate((500,900,1500)))*np.sin(np.pi*t/d)**.7
swsh=lambda:whoosh(.3,500,3000)
for k in ('t1b','c1b','t2','h1b','t3','t4','r1','t5','t7','k2','z1','up'): add(s,c(k)-.14,swsh(),.32)
for k in ('t1','c1','h1','b1','b2','g1','g2','g2b','t8','k1'): add(s,c(k)-.18,whoosh(.45,300,2400),.42)
add(s,0,rotor(c('t1'),.7,1.),1.); add(s,50/30,thud(),1.1); add(s,1.0,horn(),.4); add(s,1.9,chime(),.35)
add(s,c('c1')+.05,vroom(),.9); add(s,c('c1')+.25,kching(),.5); add(s,c('c1b')+.35,rattle(),.4); add(s,c('c1b')+.5,chime(),.3)
add(s,c('t2')+.35,pop(),.3); add(s,c('h1'),rotor(c('t3')-c('h1'),1,.6),.75); add(s,c('h1')+.25,kching(),.5); add(s,c('h1b')+.5,chime(),.3)
add(s,c('t4')+.25,clink(),.3); add(s,c('b1')+.05,cheer(2.0),.55); add(s,c('r1')+.02,pop(),.45); add(s,c('r1')+.08,hit(),.3)
[add(s,c('t5')+1.2+i*.45,tick(i%2),.3) for i in range(4)]; add(s,c('t6')-.02,pop(),.4); add(s,c('t7b')+.05,chime(),.3)
add(s,c('b2')+.3,cheer(1.7),.55); [add(s,c('b2')+.35+i*.12,step(),.4) for i in range(4)]; add(s,c('b2')+24/30,chime(),.4)
add(s,c('g1')+.05,vroom(),.85); add(s,c('g1')+.9,horn(),.35); add(s,c('g1')+1.15,horn(),.35); add(s,c('g1')+.4,kching(),.4)
add(s,c('g2'),rotor(c('t8')-c('g2'),.7,1.1),.75); add(s,c('g2b')+.2,kching(),.4); add(s,c('t8')+.35,thud(),.5)
add(s,c('sh'),rotor(c('k1')-c('sh'),.15,1.3),1.); add(s,c('k1'),rotor(D-c('k1'),.45,.35),.8); add(s,c('up')+.1,cheer(1.0),.5)
add(s,W['1c']['a']-.05,hit(),.7); add(s,W['2c']['a']-.05,hit(),.7); add(s,c('z1')+1.1,cheer(2.4),.35); add(s,c('z1')+1.7,thud(),.5)
# the user's own recorded laugh returns, softer, under the last shot
w_=wave.open('work/laugh.wav'); lg=np.frombuffer(w_.readframes(w_.getnframes()),'<i2')/32768; lg=np.interp(np.arange(len(lg)*2)/2,np.arange(len(lg)),lg)
for t0,g in ((c('z1')+.1,1.6),(c('z1')+1.3,1.25),(c('z1')+2.45,.8)): add(s,t0,lg,g)
for nm,b in(('music',m),('sfx',s)):
    b=np.nan_to_num(b)[:int(D*SR)]; b=b/np.abs(b).max()*.8
    w=wave.open(f'out/{nm}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b*32767).astype('<i2').tobytes())
print('ok',D)
