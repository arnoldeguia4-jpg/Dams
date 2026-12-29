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
# ---------------- mystery score: low drone, felt piano, music box that belongs to Mia ----------------
import re
F=lambda f:f/30
L=json.load(open('work/lines.json'))['lines']
shots={m[0]:int(m[1]) for m in re.findall(r'(\w+):(\d+)-',open('work/shots.txt').read())}
C=json.load(open('work/cues.json')); A={k:F(v) for k,v in shots.items()}
B=60/58; dr,pn,bx,st=(np.zeros(n) for _ in range(4))
def drone(m,d):
    t=T(d);f=hz(m);x=sum(np.sin(2*np.pi*f*k*(1+c)*t+k)/k**1.5 for k in(1,2,3,4) for c in(-.002,.0023)); return x*(1+.25*np.sin(2*np.pi*.13*t))*np.minimum(1,t/1.2)*np.minimum(1,(d-t)/1.2).clip(0)
END=F(C['yOff'])
def sec(a,b,chords,pat,g=1,warm=0):
    t=a;i=0
    while t<b-.4:
        ch=chords[i%len(chords)]; d=min(4*B,b-t); add(dr,t-.1,drone(ch[0]-12 if ch[0]>40 else ch[0],d+1.2),.3*g*(.45 if warm else 1))
        for m in ch[1:]: add(st,t-.1,strg(m,d+.9),.12*g)
        for k,j in pat:
            if k*B<d: add(pn,t+k*B,piano(ch[j%len(ch)]+(12 if j>3 else 0)),.34*g)
        t+=4*B;i+=1
Am,F_,Dm,E7,Bd,Cj,G=[45,57,60,64],[41,57,60,65],[38,57,62,65],[40,56,62,64],[47,53,59,65],[48,55,60,64],[43,59,62,67]
slow=[(0,1),(1.5,3),(3,2)]; arp=[(0,1),(.5,2),(1,3),(1.5,5),(2,3),(2.5,2),(3,1)]; tick2=[(0,3),(1,3),(2,3),(3,3)]
sec(0,F(206),[Am,Bd],tick2,1.5); sec(F(206),A['k3'],[Cj,G,Am,F_],arp,.9,1); sec(A['k3'],A['x1'],[Dm,E7],slow,1.1); sec(A['x1'],A['h1'],[Am,F_],slow,1.2)
sec(A['h1'],F(C['hF']),[F_,G],arp,.7,1); sec(F(C['hF']),A['s1'],[Am,F_,Dm,E7],slow,1); sec(A['s1'],A['g1'],[Dm,E7],slow,1.2); sec(A['g1'],A['kk'],[Am,Bd,Dm,E7],slow,1.25)
sec(A['kk'],A['m1'],[Am,Bd],tick2,1.2); sec(A['m1'],A['w1'],[Am,F_],slow,1.0); sec(A['w1'],A['o1'],[Dm,Bd],tick2,1.2); sec(A['o1'],A['y1'],[Am,F_],slow,1.5); sec(A['y1'],END,[Bd,E7],tick2,1.6)
tune=[76,72,74,71,72,69,71,68]    # Mia's lullaby: whenever the photo or the child is near
for a,g in((A['p2'],.8),(F(C['lF']),.9),(A['q1'],.7),(A['m1'],1),(A['v1'],1),(F(C['y0']),.5)):
    for i,m in enumerate(tune[:7]):
        if a+i*.55<END: add(bx,a+i*.55,box(m+12,2.4),.5*g)
def riser(d): t=T(d); ph=np.cumsum(110*2**(2.2*t/d))/SR; return (sum(np.sin(2*np.pi*ph*k*c)/k for k in(1,2,3) for c in(1,1.012,.991))*.3+bp(noise(d),400,5000)*.6)*(t/d)**2.2
m=dr*.8+pn+bx+st
for a,b,g in((A['z2'],A['o1']+1.0,.9),(A['y1'],END,1.5),(A['x1'],F(C['x4']),1.0)): add(m,a,riser(b-a),g)
ir=T(2.4); ir=lp(rng.standard_normal(len(ir)),3800)*np.exp(-2.6*ir); ir/=np.sqrt((ir**2).sum()); Z=len(m)+len(ir); wet=np.fft.irfft(np.fft.rfft(m,Z)*np.fft.rfft(ir,Z),Z)[:len(m)]; m=m*.8+wet*.42
tt=np.arange(n)/SR; m*=np.interp(tt,[0,END-.02,END+.03,999],[1,1,0,0])      # lights out = silence
yB=F(C['yB']); stg=lambda d:sum(strg(q,d) for q in(33,45,46,58,64,69,70)); hitm=np.zeros(n); add(hitm,yB-.05,stg(1.6),.5); hitm*=np.interp(tt,[0,F(C['yEnd']),F(C['yEnd'])+.04],[1,1,0]); m+=hitm
dk=np.ones(n)
for l in L: dk=np.minimum(dk,np.interp(tt,[l['a']-.3,l['a']-.02,l['b'],l['b']+.5],[1,.6,.6,1]))
m*=dk
# ---------------- sound effects ----------------
s=np.zeros(n)
def knock(): return thud()*.9+np.pad(bp(noise(.09),300,1800)*np.exp(-45*T(.09))*4,(0,int(.5*SR)-int(.09*SR)))
def smash(): o=np.zeros(int(1.0*SR)); add(o,0,bp(noise(.3),1500,9000)*np.exp(-16*T(.3))*3,1); [add(o,.02+rng.random()*.4,clink(),.35*rng.random()+.1) for _ in range(8)]; return o
def zap(): t=T(.35); return np.sign(np.sin(2*np.pi*60*t))*bp(noise(.35),1500,8000)*np.exp(-9*t)*1.5
tr=[x for x in map(int,open('work/trs.txt').read().split(',')) ]
for f in tr: add(s,F(f-4),whoosh(),.35)
rain=lp(noise(D),6500)-lp(noise(D),700); deep=lp(rain,1300)
night=[(0,206),(shots['k3'],shots['h1']),(shots['g1'],C['yEnd'])]; out=[(shots['x1'],C['x4']),(shots['g1'],shots['g2']),(shots['q2'],shots['kk']),(shots['m1'],shots['m2']),(C['op'],C['yEnd'])]
env=lambda R_:np.max([np.interp(np.arange(len(rain))/SR,[F(a)-.1,F(a)+.1,F(b)-.05,F(b)+.05],[0,1,1,0]) for a,b in R_],0)
r=deep*env(night)*.16+rain*env(out)*.09; s[:len(r)]+=r
for f,g in((2,.9),(34,.5),(187,.5),(shots['k3']+60,.5),(shots['b1']+60,.4),(C['x4']+48,.4),(C['KN'][2]+16,.5),(shots['r1']+32,.5),(shots['w1']+16,.6),(C['op']+12,1),(shots['v1']+5,.5),(C['yB'],1.5)): add(s,F(f),thunder(),.6*g)
add(s,0,hit(),1)
for a,b in((0,42),(shots['r1'],shots['r1']+42),(shots['w1'],shots['w1']+10)):
    for f in range(a,b,6): add(s,F(f),step(),.55)
for f in range(206,274,13): add(s,F(f),step(),.3)
for f in(C['k3'],C['k3']+10,C['k3']+30): add(s,F(f),rattle(),.6)
for f in(C['k3']+22,C['k3']+27): add(s,F(f),knock(),1)
add(s,F(C['kP']+34),rattle(),.5); add(s,F(C['kP']+48),click(),.8); add(s,F(300),clink(),.2)
add(s,F(C['x4']-34),tires(),.8); add(s,F(C['x4']-3),bang(),1.2); add(s,F(C['x4']-3),smash(),.8)
for f in range(shots['h1'],C['hF']-6,16): add(s,F(f),sweep(),.3)
add(s,F(C['hF']-2),flutter(.8),.5); add(s,F(C['hF']+22),paperr(),.5); add(s,F(shots['p1']),paperr(),.4); add(s,F(C['lF']),paperr(),.55)
for f in(1131,1365): add(s,F(f),heart(),.8)
add(s,F(C['cD']+17),smash(),1.3); add(s,F(C['cD']+17),hit(),.4); add(s,F(C['snT']+2),whoosh(.25,600,4000),.8); add(s,F(C['snT']+3),paperr(),.7)
for f in range(shots['n2'],shots['g1'],26): add(s,F(f),heart(),.8)
d=F(shots['q1']-shots['g1']); cr=np.zeros(int(d*SR)); [add(cr,rng.random()*d,bp(noise(.03),900,6000)*np.exp(-120*T(.03))*3,rng.random()) for _ in range(int(d*22))]; add(s,A['g1'],cr+lp(noise(d),350)*.5,.25)
d2=F(shots['kk']-shots['q2']); add(s,A['q2'],(cr+0)[:int(d2*SR)],.25); add(s,F(C['gB']+12),whoosh(.7,150,1200),1)
add(s,F(shots['q2']+40),heart(),.8); add(s,F(shots['q2']+66),heart(),.8)
for f in C['KN']: add(s,F(f),knock(),1.5)
for f in(shots['r2']+55,shots['r2']+63,shots['r2']+71,C['m0']+4,C['m0']+12,C['m0']+20): add(s,F(f),knock(),1)
for f in range(shots['z2'],C['o0'],20): add(s,F(f),heart(),1)
add(s,F(C['o0']+14),rattle(),.9); add(s,F(C['o0']+22),click(),1); add(s,F(C['op']),creak(1.0),.7)
for f in range(shots['y1'],C['yOff'],max(1,18)): add(s,F(f),heart(),1+.6*(f-shots['y1'])/144)
for f in range(C['y0']+36,C['yOff'],9): add(s,F(f),zap(),.35)
add(s,F(C['yOff']),click(),1.6); add(s,F(C['yOff']),lp(thud(),400),1.2)
for i in(9,17): add(s,F(C['yOff']+i),step(),1.0)       # one, two steps in the dark
gate=np.interp(np.arange(n)/SR,[0,F(C['yEnd']),F(C['yEnd'])+.05],[1,1,0]); s*=gate
add(s,F(C['yEnd']),bang(),1.6)                         # the door slams on black
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
