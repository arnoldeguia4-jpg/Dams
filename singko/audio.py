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
B=60/84; BAR=3*B      # a slow old waltz
C={'G':[43,59,62,67],'D':[42,57,62,66],'Em':[40,59,64,67],'C':[48,60,64,67],'Am':[45,57,60,64],'Bm':[47,59,62,66],'B7':[47,57,63,66],'Cm':[48,60,63,67],'Gm':[43,58,62,67],'Eb':[51,58,63,67]}
A=['G','D','Em','C','G','Am','D','G']; Q=['Em','B7','Em','C','Am','Em','B7','Em']; S=['C','D','Bm','Em','C','Am','D','G']
tune={'A':[[(0,74),(2,79)],[(0,78),(2,74)],[(0,76),(1,79),(2,83)],[(0,79)],[(0,74),(2,79)],[(0,81),(1,79),(2,76)],[(0,78),(2,81)],[(0,79)]],
 'Q':[[(0,71)],[],[(0,76),(2,71)],[(0,72)],[],[(0,79),(2,76)],[(0,75)],[]],
 'S':[[(0,79),(1,83),(2,84)],[(0,86),(2,81)],[(0,83),(2,78)],[(0,79)],[(0,84),(1,83),(2,79)],[(0,81),(2,84)],[(0,86),(1,84),(2,81)],[(0,79)]]}
# waltz follows the story: memory, doubt, then the love theme
form=[]; t=0.
while t<D:
    k='A' if t<50 else 'Q' if t<84 else 'S' if t<104 else 'Q' if t<131 else 'A' if t<149 else 'Q' if t<157 else 'S'
    for i in range(8): form.append((t,k,i)); t+=BAR
bx,pn,st=(np.zeros(n) for _ in range(3))
for t,k,i in form:
    if t>D: break
    ch=C[{'A':A,'Q':Q,'S':S}[k][i]]
    for b,m in tune[k][i]: add(bx,t+b*B,box(m),.5); add(pn,t+b*B,piano(m-12),.3)
    add(pn,t,piano(ch[0]),.55)
    for b in(1,2):
        for m in ch[1:]: add(pn,t+b*B,piano(m),.17)
    for m in ch: add(st,t-.15,strg(m,BAR+.9),.16)
    add(st,t-.1,strg(ch[2]+12,BAR+.8),.07)
bx*=curve([(0,.9),(52,.9),(56,.3),(60,.2),(76,.1),(83,0),(90,.9),(100,.9),(104,.3),(122,.1),(132,.6),(148,.8),(150,.1),(159,.2),(161,1),(169,.6),(172,.3),(177,.8),(190,1.1)])
pn*=curve([(0,.8),(51,.9),(53.5,.5),(72,.6),(78,.25),(81,0),(84,.5),(90,1),(102,.9),(104,.5),(121,.6),(132,.8),(148,.9),(150,.2),(157,.2),(161,1),(168,.8),(170,.3),(177,.8),(190,1.1)])
st*=curve([(0,.2),(12,.6),(25,.3),(50,.5),(60,.6),(70,1),(77,.5),(80.5,0),(84,1),(90,1.3),(101,1),(105,.5),(116,.8),(129,.4),(134,1),(148,.7),(151,.4),(156,.8),(161,1.7),(168,1.3),(170,.2),(177,.8),(183,1.6),(188,0)])
m=bx+pn+st
# hall reverb
ir=T(2.4); ir=lp(rng.standard_normal(len(ir)),3800)*np.exp(-2.6*ir); ir/=np.sqrt((ir**2).sum()); L=len(m)+len(ir); wet=np.fft.irfft(np.fft.rfft(m,L)*np.fft.rfft(ir,L),L)[:len(m)]; m=m*.8+wet*.38
m*=curve([(0,0),(.3,1),(184,1),(188.2,0),(200,0)])
dk=np.ones(n)   # duck the score under every spoken line, most under the last one
for l in json.load(open('work/lines.json'))['lines']:
    g=.45 if l['id'] in('kamay','tomas','tagal2','bukas') else .62; tt=np.arange(n)/SR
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
for f in(751,1341,2065,2856,2906,3276,3481,3811,4281): add(s,F(f-4),whoosh(),.5)
for f in(223,531,1536,1809,2131,2673,3561,3963,4501,4833,5101,5471): add(s,F(f-5),whoosh(.5,150,1200),.6)
for a,b in((290,362),(651,750),(2301,2410),(4599,4648)):
    for i,f in enumerate(range(a,b,15)): add(s,F(f),tick(i%2),.4)
for f in range(762,888,20): add(s,F(f),sweep(),.22)
add(s,F(1562),steam(4.8),.55); add(s,F(462),steam(3.0),.3)
add(s,F(3868),click(),.9); add(s,F(3872),steam(3.4,1),.6); add(s,F(3960),click(),.6)
for a,b in((2131,2676),(4501,4836)):
    d=(b-a)/30; rn=lp(noise(d),6500)-lp(noise(d),700); t=T(d); rn=rn[:len(t)]; add(s,F(a),rn*np.interp(t,[0,.6,d-.6,d],[0,1,1,0]),.2)
add(s,F(2140),thunder(),.8); add(s,F(2490),thunder(),1); add(s,F(4505),thunder(),.45)
for f in(2222,): add(s,F(f),pop(),.4); add(s,F(f),cloth(.5),.4)
for f in(2370,2394,2418,2442,2466,4650,4676,4702): add(s,F(f),heart(),.9)
for f in range(2682,2772,9): add(s,F(f),thud(),.22)
for f in(2045,2112): add(s,F(f),drip(),.25)
for f in(2838,3322,3384,3450): add(s,F(f),chime(),.3)
t=T(2.6); bell=sum(np.sin(2*np.pi*392*r*t)*np.exp(-d*t) for r,d in((1,1.2),(2,1.8),(2.4,2.4),(3.01,3)))*.3; add(s,F(2860),bell,.5); add(s,F(2886),bell,.4)
add(s,F(4735),chime(),.5); add(s,F(4836),chime(),.5); add(s,F(5474),chime(),.4)
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
