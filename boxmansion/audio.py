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


# ---------------- theme "Sneaky Box" (our own tune), C major, 4/4, plucks + soft bass, stays under the voice ----------------
c=lambda k:F(C[k])
def pluck(m,d=.9): t=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-(3.4+1.8*k)*t)/k**1.2 for k in range(1,8))*np.minimum(1,t/.003)
def mar(m,d=.6): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-7*t)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-22*t))*np.minimum(1,t/.002)
def bass(m,d=.45): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-5*t)*np.minimum(1,t/.006)
def shk(): return bp(noise(.07),5000,11000)*np.exp(-55*T(.07))
def snap(): return bp(noise(.09),1200,3200)*np.exp(-60*T(.09))*2
m=np.zeros(n)
CH=[(36,[60,64,67]),(45,[57,60,64]),(41,[57,60,65]),(43,[59,62,67])]
TU=[[(0,72),(1.5,67),(2,69),(3,67)],[(0,64),(.75,67),(1.5,69),(3,72)],[(0,69),(1.5,72),(2,74),(3,72)],[(0,71),(1,67),(2,62),(2.5,65),(3,67)]]
MI=[(33,[57,60,64]),(38,[57,62,65]),(40,[56,59,64]),(33,[57,60,64])]
def groove(a,b,bpm=112,lvl=1,g=1.,tr=0,ch=CH,tune=1,start=0):
    B=60/bpm;t=a;i=start
    while t<b-.1:
        r,tri=ch[i%4]
        for q,x in ((0,r),(1.5,r+7),(2,r),(3,r+7)):
            if t+q*B<b-.05: add(m,t+q*B,bass(x+tr+12),.5*g)
        for q in (.5,1.5,2.5,3.5):
            if t+q*B<b-.05: [add(m,t+q*B+.008*j,pluck(x+tr),.13*g) for j,x in enumerate(tri)]
        if tune:
            for q,x in TU[i%4]:
                if t+q*B<b-.05: add(m,t+q*B,mar(x+tr+(12 if lvl>2 else 0)),.42*g)
        if lvl>1:
            for q in range(8):
                if t+q*B/2<b-.05: add(m,t+q*B/2,shk(),(.10 if q%2 else .16)*g)
            for q in (1,3):
                if t+q*B<b-.05: add(m,t+q*B,snap(),.16*g)
        if lvl>2:
            for x in tri: add(m,t,strg(x+tr+12,min(4*B+.4,b-t+.3)),.05*g)
        t+=4*B;i+=1
def pad(a,b,xs,g=1): [add(m,a,strg(x,b-a+.5),.12*g) for x in xs]
groove(0,c('s2'),112,1); groove(c('s2'),c('s3')-.05,112,2)
pad(c('s3'),c('s3b'),(45,57,60,64)); groove(c('s3b'),c('s4')-.05,112,2)
groove(c('s4'),c('s4b')-.05,100,1,.8,0,MI,0); groove(c('s4b'),c('s5')-.05,112,2,1,0,CH,1,1)
groove(c('s5'),c('s6')-.05,112,2); pad(c('s6'),c('s6b'),(45,57,60,63),.9); groove(c('s6b'),c('s7')-.05,104,1,.9)
groove(c('s7'),c('s8')-.05,118,2,1,2); groove(c('s8'),c('s9')-.05,118,2,1,2,CH,1,2); groove(c('s9'),c('s9a')-.05,100,1,.7,0,MI,0)
groove(c('s9a'),c('s10')-.02,126,3,1.15,5)
pad(c('s10')+.1,c('co'),(40,52,55,58),.8)                                                    # everything stops for the water
[add(m,c('co')+2.05+k*.16,mar(x,.7),.4) for k,x in enumerate((67,66,65,64))]
pad(c('s11'),c('s11d'),(45,57,60),.6); [add(m,c('s11')+.7+k*.66,bass(45 if k%2 else 40,.6),.42) for k in range(5)]
[add(m,wd('ng',1)-.02+k*.05,mar(x,1.2),.35) for k,x in enumerate((72,76,79,84))]; pad(c('s11d')+.1,c('s12'),(48,60,64,67),.8)
groove(c('s12'),c('s14')-.05,118,3,1.,0); groove(c('s14'),c('sq')-.05,100,1,.8); groove(c('s15'),D-.5,112,2,1.05)
[add(m,D-.42+k*.1,bass(x+12,.4),.5) for k,x in enumerate((43,48))]
tt=np.arange(n)/SR; dk=np.ones(n)
for l in L: dk=np.minimum(dk,np.interp(tt,[l['a']-.2,l['a']-.02,l['b'],l['b']+.25],[1,.66,.66,1]))
m*=dk*np.interp(tt,[0,.05,D-.12,D-.01,999],[.6,1,1,0,0])
# ---------------- sound effects ----------------
s=np.zeros(n)
def knock(g=1): t=T(.3); return (np.sin(2*np.pi*(120*t+3*(1-np.exp(-40*t))))*np.exp(-22*t)+.6*bp(noise(.3),250,1400)*np.exp(-34*t)*2)*g   # hollow cardboard
def tape(d=.35): return bp(noise(d),1800,7500)*(.5+.5*np.sign(np.sin(2*np.pi*70*T(d))))*np.sin(np.pi*T(d)/d)**.5
def saw(d): t=T(d); return bp(noise(d),900,4200)*np.abs(np.sin(2*np.pi*4.2*t))**1.2*np.sin(np.pi*t/d)**.3
def fanb(d): t=T(d); return (lp(noise(d),900)*2*(1+.4*np.sin(2*np.pi*27*t))+.2*np.sin(2*np.pi*108*t))*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.3).clip(0)
def growl(d=.9): t=T(d); return lp(np.sin(2*np.pi*np.cumsum(62+22*np.sin(2*np.pi*3.1*t)+9*np.sin(2*np.pi*11*t))/SR)+.4*noise(d),420)*np.sin(np.pi*t/d)*(1+.5*np.sin(2*np.pi*17*t))
def splash(d=1.): t=T(d); return bp(noise(d),500,5200)*np.exp(-5*t)*np.minimum(1,t/.02)*1.6
def crunch(d=.9): t=T(d); g=(rng.random(int(d*60)).repeat(SR//60)[:len(t)]); g=np.pad(g,(0,len(t)-len(g))); return bp(noise(d),400,3600)*g**3*np.exp(-2.2*t)*3
def ding(x=88): return box(x,1.4)
def swsh(): return whoosh(.3,500,3000)
for k in ('s1b','s2','s2b','s2c','s4','s4b','s5','s7','s8','s9','s9b','s9c','s11','s11b','s11c','s13','s14','s14b','s15'): add(s,c(k)-.14,swsh(),.32)
for k in ('s3b','s4c','s6','s7b','s9a','s9d','s11d','s12','sq'): add(s,c(k)-.16,whoosh(.42,300,2400),.42)
add(s,0,step(),.8); [add(s,c('s1b')+.1+i*.2,step(),.5) for i in range(6)]; add(s,c('s1b')+38/30,whoosh(.3,600,2600),.5); add(s,c('s1b')+50/30,knock(),1.1); add(s,c('s1b')+58/30,knock(.6),.8)
[add(s,c('s1c')+q,pop(),.35) for q in(.05,.75)]
[add(s,c('s2')+.15+i*.21,knock(.5),.45) for i in range(6)]
add(s,c('s2b')+.1,saw(.9),.6); add(s,c('s2b')+30/30,knock(),.9); add(s,c('s2c'),whoosh(.4,200,1500),.5); add(s,c('s2c')+.36,knock(1.2),1.1); add(s,c('s2c')+.5,tape(.4),.4); add(s,c('s2c')+.95,ding(84),.3)
add(s,c('s3')+.1,creak(.8),.25); [add(s,wd('n3',3)+.1+i*.3,drip(),.4) for i in range(3)]
add(s,c('s3b')+.03,saw(.5),.6); add(s,c('s3b')+17/30,knock(),1); add(s,c('s3b')+22/30,pop(),.5); add(s,c('s3c')+.1,click(),.7); add(s,c('s3c')+.15,fanb(1.15),.5)
[add(s,c('s4')+i*.24,step(),.6) for i in range(3)]; add(s,wd('n4',5),pop(),.3); add(s,c('s4b')+.05,knock(.7),.8); add(s,c('s4b')+.2,scrib((C['s4c']-C['s4b'])/30-.35),.6)
add(s,c('s4c')+.33,flutter(.5),.3); [add(s,c('s4c')+1.2+i*.2,step(),.5) for i in range(4)]
add(s,c('s5')+.12,growl(1.),1.); [add(s,c('s5b')+i*.1,ding(86+3*(i%2)),.14) for i in range(3)]; add(s,c('s5c')+.12,ding(88),.45); add(s,c('s5c')+.42,ding(84),.45); add(s,c('s5c')+.55,knock(.7),.7)
add(s,c('s6')+.35,hit(),.5); add(s,c('s6b')+.2,cloth(.5),.4); add(s,c('s6b')+.4,chime(),.25)
[add(s,c('s7')+q,creak(.6),.3) for q in(.1,.9)]; add(s,c('s7')+.14,knock(),.6)
for d_ in C['D7']: add(s,F(d_),whoosh(.32,300,1400),.4); add(s,F(d_+9),knock(1.4),1.2); add(s,F(d_+9),thud(),.6)
add(s,c('s8')+20/30,thud(),1.); add(s,c('s8')+20/30,crunch(.5),.5)
[add(s,c('s8b')+i*(C['s9']-6-C['s8b'])/180,sweep(),.5) for i in range(6)]
[add(s,c('s9')+i*.25,step(),.5) for i in range(4)]; add(s,c('s9')+.68,pop(),.4)
add(s,c('s9a'),chime(),.5); add(s,c('s9b'),whoosh(1.2,300,2600),.6); add(s,c('s9b')+.5,whoosh(1.1,250,2200),.45); [add(s,c('s9c')+.5+i*.13,click(),.35) for i in range(4)]; add(s,c('s9c')+.1,rattle(),.3)
add(s,c('s9d')+4/30,splash(1.1),.9); add(s,c('s9d')+.7,ding(91),.25)
[add(s,c('s10')+.35+i*.13+.03*(i%3),drip(),.45) for i in range(11)]; add(s,c('s10')+.6,creak(1.4),.6)
add(s,c('co')-.05,crunch(1.3),1.3); add(s,c('co')+.12,splash(1.6),1.2); add(s,c('co')+18/30,hit(),1.5); add(s,c('co')+18/30,splash(1.4),1.); add(s,c('co')+27/30,thud(),.7); [add(s,c('co')+1.3+i*.24,drip(),.35) for i in range(5)]
add(s,c('s11')+.2,creak(.7),.5); add(s,c('s11')+.55,knock(.6),.4); [add(s,c('s11b')+.3+i*.45,drip(),.3) for i in range(3)]
[add(s,c('s11c')+.3+i*.42,ding(93+2*i),.13) for i in range(4)]; add(s,wd('ng',1)-.05,chime(),.6)
[add(s,c('s12')+(8+i*1.9)/30+.02,pop(),.28) for i in range(22)]; [add(s,c('s12')+(8+i*1.9+13)/30,knock(.3),.3) for i in range(0,22,2)]
[add(s,c('s13b')+.75+i*.17,snap(),.5) for i in range(6)]
add(s,c('s14')+.35,ding(84),.3); add(s,wd('nj',4),pop(),.4); [add(s,c('s14b')+.8+i*.4,drip(),.3) for i in range(4)]
add(s,c('sq')+.1,knock(),.7); add(s,W['q1']['a']-.05,chime(),.35); add(s,wd('q1',1)-.05,thud(),.8)
[add(s,c('s15')+.6+i*.17,step(),.5) for i in range(5)]; add(s,c('s15b')+8/30,whoosh(.35,500,2600),.5); add(s,c('s15b')+16/30,whoosh(.35,450,2300),.45); add(s,c('s15b')+24/30,knock(1.3),1.1); add(s,c('s15b')+32/30,knock(1.4),1.2)
for nm,b in(('music',m),('sfx',s)):
    b=np.nan_to_num(b)[:int(D*SR)]; b=b/np.abs(b).max()*.8
    w=wave.open(f'out/{nm}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b*32767).astype('<i2').tobytes())
print('ok',D)
