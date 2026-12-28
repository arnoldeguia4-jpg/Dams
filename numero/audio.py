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
form=[]; t=0.
while t<D:
    k='Q' if t<35 else 'A' if t<66 else 'Q' if t<118 else 'S'
    for i in range(8):
        form.append((t,k,i)); t+=BAR
        if any(form[-1][0]<x<=t for x in(35,50,66,86.8,115,131,152)): break   # restart the phrase at a story turn
bx,pn,st=(np.zeros(n) for _ in range(3))
for t,k,i in form:
    if t>D: break
    ch=C[{'A':A,'Q':Q,'S':S}[k][i]]
    for b,m in tune[k][i]: add(bx,t+b*B,box(m),.5); add(pn,t+b*B,piano(m-12),.3)
    add(pn,t,piano(ch[0]),.55); add(pn,t+2*B,piano(ch[0]+12),.2)
    for b,j in((.5,1),(1,2),(1.5,3),(2.5,2),(3,3),(3.5,2)): add(pn,t+b*B,piano(ch[j]),.15)
    for m in ch: add(st,t-.15,strg(m,BAR+.9),.16)
    add(st,t-.1,strg(ch[2]+12,BAR+.8),.07)
bx*=curve([(0,.5),(26,.5),(28,.8),(34,.5),(50,.7),(52,1),(62,1),(64,.1),(68,.5),(70,.1),(86,.1),(94,.1),(106,.3),(115,.3),(130,.7),(134,1),(142,.7),(158,1)])
pn*=curve([(0,.7),(26,.7),(38,.6),(42.5,.4),(46,.9),(60,1),(63,.5),(74,.4),(77.3,0),(80,.4),(85,.2),(87,.1),(90,.9),(93,.3),(102,.3),(105,.8),(120,.7),(122,.1),(124,.9),(136,1),(139,.4),(158,1)])
st*=curve([(0,.35),(26,.35),(28,1),(35,.5),(45,.5),(47,1),(55,.8),(62,.5),(68,.9),(74,.8),(77,0),(80,.7),(86,1.2),(87.5,.2),(90.4,1.6),(94,.7),(102,.9),(114,.9),(121,.6),(122.2,.1),(124,1.5),(130,1.1),(136,1.3),(140,.4),(148,.9),(152,1.5),(158,1)])
m=bx+pn+st
# hall reverb
ir=T(2.4); ir=lp(rng.standard_normal(len(ir)),3800)*np.exp(-2.6*ir); ir/=np.sqrt((ir**2).sum()); L=len(m)+len(ir); wet=np.fft.irfft(np.fft.rfft(m,L)*np.fft.rfft(ir,L),L)[:len(m)]; m=m*.8+wet*.38
m*=curve([(0,0),(.3,1),(154.5,1),(158.2,0),(200,0)])
dk=np.ones(n)   # duck the score under every spoken line, most under the last one
for l in json.load(open('work/lines.json'))['lines']:
    g=.45 if l['id'] in('opo','kayo','hindi','hinihintay') else .62; tt=np.arange(n)/SR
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
def buzzr(d=.75): t=T(d); return (np.sign(np.sin(2*np.pi*152*t))*.4+np.sin(2*np.pi*76*t))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.04)
def ring(d=1.1,f0=880):  # soft marimba ringtone, original motif
    o=np.zeros(int((d+.8)*SR))
    for i,m in enumerate((76,81,79,84,81,76)): add(o,i*.16,box(m,.6),.6)
    return o
def dial(d=1.0): t=T(d); return (np.sin(2*np.pi*425*t)+np.sin(2*np.pi*400*t))*.4*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.03)
def paper(): return bp(noise(.28),1500,7000)*np.exp(-9*T(.28))*(1+.8*np.sin(140*T(.28)))
def creak(): t=T(1.1); ph=np.cumsum(np.interp(t,[0,.5,1.1],[60,130,85]))/SR; return bp((ph%1<.12)*1.,300,2400)*np.sin(np.pi*t/1.1)*3
for f in(237,334,489,637,1285,1386,1599,2231,2405,2781,3257,3711,4363,4443): add(s,F(f-4),whoosh(),.5)
for f in(549,873,1063,1505,2021,2477,2603,3213,3457,3866,3996,4193,4556): add(s,F(f-5),whoosh(.5,150,1200),.6)
for f in(4,42,82,122): add(s,F(f),ring(),.4); add(s,F(f),buzzr(),.3)
for f in(637,676,1066,1100): add(s,F(f),ring(),.4); add(s,F(f),buzzr(),.3)
for f in(240,334,1177,3937): add(s,F(f),click(),.8)
for f in(540,412): add(s,F(f),click(),.7); add(s,F(f),thud(),.3)
for a,b in((549,636),(2231,2404),(4193,4262)):
    for i,f in enumerate(range(a,b,15)): add(s,F(f),tick(i%2),.45)
for f in(1290,1316,1342,2320,2350,2380,2790,2815,3190,3205): add(s,F(f),heart(),.9)
for f in(1428,1456,1484): add(s,F(f),drip(),.25)
for f in(1907,2160): add(s,F(f),pop(),.4)
add(s,F(2166),bp(noise(.5),300,1800)*np.exp(-9*T(.5)),.7)
for f in range(2484,2576,11): add(s,F(f),thud(),.22)
add(s,F(2604),creak(),.5); add(s,F(2659),chime(),.3); add(s,F(2714),thud(),1); add(s,F(2716),chime(),.35)
for f in range(3215,3250,9): add(s,F(f),lp(noise(.18),900)*np.exp(-16*T(.18)),.5)
add(s,F(3335),thud(),1); add(s,F(3335),sum(np.sin(2*np.pi*f*T(.8))*np.exp(-7*T(.8)) for f in(410,733,1190))*.25,.7)
add(s,F(3478),thud(),.8); add(s,F(3478),paper(),.5); add(s,F(3573),paper(),.6); add(s,F(3660),thud(),1.3)
for i in range(12): add(s,F(3672+i*3),paper(),.45)
for f in range(3716,3786,13): add(s,F(f),bp(noise(.3),2500,8000)*np.sin(np.pi*T(.3)/.3),.12)
add(s,F(4000),chime(),.3)
for f in(4270,4325): add(s,F(f),dial(),.35)
for f in(4560,4675): add(s,F(f),chime(),.45)
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
