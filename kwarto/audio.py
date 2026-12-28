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
B=60/72; BAR=4*B      # slow lullaby in four
C={'F':[41,57,60,65],'Dm':[38,57,62,65],'Bb':[46,58,62,65],'C':[48,55,60,64],'Am':[45,57,60,64],'Gm':[43,58,62,67],'A7':[45,55,61,64],'Bbm':[46,58,61,65],'F/A':[45,57,60,65],'C7':[48,58,60,64]}
A=['F','C','Dm','Bb','F/A','Gm','C7','F']; Q=['Dm','Gm','Dm','A7','Bb','Gm','A7','Dm']; S=['Bb','C','Am','Dm','Bb','F/A','Gm','C7']
tune={'A':[[(0,81),(1.5,79),(2,77)],[(0,79),(3,72)],[(0,77),(1.5,76),(2,74)],[(0,74),(2,77)],[(0,72),(1.5,77),(2,81)],[(0,82),(2,79)],[(0,76),(2,79)],[(0,77)]],
 'Q':[[(0,74),(3,77)],[],[(0,81),(3,76)],[(0,73)],[],[(0,79),(2,74)],[(0,76),(2,73)],[(0,74)]],
 'S':[[(0,77),(1,79),(2,82)],[(0,84),(3,79)],[(0,81),(1,79),(2,76)],[(0,77),(2,81)],[(0,86),(1.5,84),(2,82)],[(0,81),(2,84)],[(0,82),(1,81),(2,79)],[(0,79),(2,76)]]}
form=[]; t=0.; CUT=(5,31,46.7,71.1,77.1,86.2,97.8,119.3,136.9)
while t<D:
    k='Q' if t<119 else 'S' if t<136.8 else 'A'
    for i in range(8):
        t0=t; form.append((t,k,i)); t+=BAR
        if any(t0<x<=t for x in CUT): t=next(x for x in CUT if t0<x<=t); break   # restart the phrase at a story turn
bx,pn,st=(np.zeros(n) for _ in range(3))
for t,k,i in form:
    if t>D: break
    ch=C[{'A':A,'Q':Q,'S':S}[k][i]]
    for b,m in tune[k][i]: add(bx,t+b*B,box(m),.5); add(pn,t+b*B,piano(m-12),.3)
    add(pn,t,piano(ch[0]),.55); add(pn,t+2*B,piano(ch[0]+12),.2)
    for b,j in((.5,1),(1,2),(1.5,3),(2.5,2),(3,3),(3.5,2)): add(pn,t+b*B,piano(ch[j]),.15)
    for m in ch: add(st,t-.15,strg(m,BAR+.9),.16)
    add(st,t-.1,strg(ch[2]+12,BAR+.8),.07)
bx*=curve([(0,0),(5,0),(6,.5),(12,.5),(31,.3),(46,.25),(52,.6),(61,.3),(64,.1),(70,.3),(77,0),(86,.1),(94,.4),(100,.3),(114,.3),(119,.1),(121,.9),(131,1),(137,1),(145,.6),(150,1),(158,1)])
pn*=curve([(0,.2),(4.6,.2),(5,.8),(12,.8),(13,.3),(22,.6),(30,.8),(46,.8),(47,.6),(61,.7),(62,.2),(66,.7),(71,.3),(77,.05),(82,.05),(86,.8),(93,.6),(97.5,.9),(105,.9),(114,.6),(118,.15),(119.5,1),(136,1),(143,.5),(147,.8),(158,1)])
st*=curve([(0,1.1),(3.5,1.8),(5,.3),(12,.6),(17,1),(22,.5),(46,.7),(61,.8),(70,1),(71.3,1.3),(76.5,2),(77.3,.05),(82,.3),(85,1.1),(86.4,.8),(94,1.2),(97.5,1.4),(100.5,1.7),(101,.5),(113,.8),(118.6,.2),(120.5,1.6),(131,1.4),(136,1.2),(140,.7),(148,1),(152,1.6),(158,1)])
m=bx+pn+st
# hall reverb
ir=T(2.4); ir=lp(rng.standard_normal(len(ir)),3800)*np.exp(-2.6*ir); ir/=np.sqrt((ir**2).sum()); L=len(m)+len(ir); wet=np.fft.irfft(np.fft.rfft(m,L)*np.fft.rfft(ir,L),L)[:len(m)]; m=m*.8+wet*.38
m*=curve([(0,1),(.3,1),(153.2,1),(156.7,0),(200,0)])
dk=np.ones(n)   # duck the score under every spoken line, most under the last one
for l in json.load(open('work/lines.json'))['lines']:
    g=.45 if l['id'] in('sob','sob2','sob3','ikaw','patay','buhay','hindi') else .62; tt=np.arange(n)/SR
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
for f in(68,271,506,751,959,1103,1290,1509,1661,1973,2051,2210,2367,2407,2575,2803,3265,3325,3791,3877,4323,4411): add(s,F(f-4),whoosh(),.45)
for f in(151,373,691,885,1207,1389,1581,1846,2135,2314,2463,2699,2921,3023,3175,3423,3707,3967,4107,4179,4501): add(s,F(f-5),whoosh(.5,150,1200),.6)
add(s,0,hit(),1.1); add(s,F(68),hit(),.8); add(s,F(117),creak(1.0),.7); add(s,F(118),hit(),.6)
for f in(160,188,212): add(s,F(f),keys(),.5)
for f in(240,1487,3300): add(s,F(f),click(),.9)
for a,b in((284,372),(560,606),(1846,1972),(2141,2262)):
    for f in range(a,b,28): add(s,F(f),heart(),.8)
for f in(428,464,1902,1940): add(s,F(f),rattle(),.45)
add(s,F(975),thud(),.7); add(s,F(975),cloth(.4),.4); add(s,F(1046),thud(),.6); add(s,F(1070),thud(),.7)
add(s,F(1168),pop(),.35); add(s,F(1232),chime(),.25); add(s,F(1392),creak(.9),.45); add(s,F(1472),creak(.5),.35); add(s,F(1486),thud(),.5)
for f in(1606,1700,1732): add(s,F(f),drip(),.25)
for f in range(1980,2046,17): add(s,F(f),step(),.35)
for f in(2055,2078,2104): add(s,F(f),keys(),.6)
add(s,F(2143),hit(),.9); add(s,F(2212),hit(),.7); add(s,F(2264),creak(1.3),.8); add(s,F(2300),hit(),.9)
add(s,F(2381),box(84,1.8),.25); add(s,F(2420),box(88,1.8),.2); add(s,F(2512),hit(),.8)
for f in range(2704,2800,24): add(s,F(f),step(),.25)
d=3.4; rn=lp(noise(d),6500)-lp(noise(d),700); tt=T(d); add(s,F(2921),rn*np.interp(tt,[0,.4,d-.4,d],[0,1,1,0]),.2); add(s,F(2976),tires(),.7); add(s,F(3014),hit(),1.2)
for f in(3180,3215,3250,3715,3750,3785,3885,3920,3955): t=T(.12); add(s,F(f),np.sin(2*np.pi*988*t)*np.sin(np.pi*t/.12),.13)
for f in range(3428,3545,24): add(s,F(f),heart(),.8)
add(s,F(3621),chime(),.35); add(s,F(3812),chime(),.2); add(s,F(4070),chime(),.3); add(s,F(4112),chime(),.3)
for i,(f,k) in enumerate(((4184,1),(4212,1.06),(4242,.97),(4272,1.04),(4296,1.08),(4330,.95))): add(s,F(f),cry(.8,430*k),.55 if f<4320 else .25)
for f in(4504,4606): add(s,F(f),chime(),.45)
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
