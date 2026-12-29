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
# tense string bed: low pulse, rising cluster to each impact, drop to near silence, then the door
m=np.zeros(n)
for i in range(26): add(m,i*.4,piano(38 if i%4 else 26,1.2),.5 if i*.4<9 else .2)
for t,d,ch in((0,3.2,(38,50,57,65)),(3.05,2.2,(37,49,58,64)),(5.0,3.0,(38,53,57,62)),(7.9,1.1,(41,56,62,68)),(8.95,2.6,(38,50,61,62))):
    for x in ch: add(m,t,strg(x,d),.3)
for t,x in((5.2,77),(5.9,76),(6.6,74),(7.2,69),(9.1,86),(9.7,85)): add(m,t,box(x),.4)
ir=T(1.8); ir=lp(rng.standard_normal(len(ir)),3800)*np.exp(-3*ir); ir/=np.sqrt((ir**2).sum()); L=len(m)+len(ir); m=m+.35*np.fft.irfft(np.fft.rfft(m,L)*np.fft.rfft(ir,L),L)[:len(m)]
s=np.zeros(n); F=lambda f:f/30
def noise(d): return rng.standard_normal(int(d*SR))
def whoosh(d=.4,a=400,b=2600): x=noise(d);t=T(d)/d; return (bp(x,a,b*.6)*(1-t)+bp(x,a*2,b*1.6)*t)*np.sin(np.pi*t)**2*2
def pop(): t=T(.12); return np.sin(2*np.pi*(320*t+1500*t*t))*np.exp(-32*t)
def thud(): t=T(.5); return np.sin(2*np.pi*(46*t+5*(1-np.exp(-30*t))))*np.exp(-9*t)+.3*lp(noise(.5),500)*np.exp(-24*t)
def cloth(d): return bp(noise(d),900,5200)*(np.abs(np.sin(T(d)*19))**2)*np.sin(np.pi*T(d)/d)
def heart(): t=T(.4); b=np.sin(2*np.pi*(50*t+3*(1-np.exp(-40*t))))*np.exp(-13*t); return b+np.pad(b*.7,(int(.2*SR),0))[:len(b)]
def clink(): t=T(.5); return sum(np.sin(2*np.pi*f*t)*np.exp(-e*t) for f,e in((2100,14),(3350,18),(5200,26)))*.4
def hit(): t=T(1.6); return np.sin(2*np.pi*(40*t+6*(1-np.exp(-18*t))))*np.exp(-3.2*t)+.35*lp(noise(1.6),700)*np.exp(-9*t)
def keys(): o=np.zeros(int(.7*SR)); [add(o,rng.random()*.35,sum(np.sin(2*np.pi*f*(1+.05*rng.random())*T(.25))*np.exp(-22*T(.25)) for f in(3100,4700,6900)),.25) for _ in range(6)]; return o
def rattle(): o=np.zeros(int(.7*SR)); [add(o,i*.09,bp(noise(.08),700,3600)*np.exp(-45*T(.08))*3,.5) for i in range(5)]; return o
def smash():
    o=np.zeros(int(1.5*SR)); add(o,0,bp(noise(.35),1800,9000)*np.exp(-13*T(.35)),3); add(o,0,thud(),.8)
    for i in range(34): f=2400+5200*rng.random(); t=T(.22); add(o,.01+.95*rng.random()**1.7,np.sin(2*np.pi*f*t)*np.exp(-(18+20*rng.random())*t),.35*(1-i/50))
    return o
add(s,0,hit(),.7); add(s,F(57),clink(),.4); add(s,F(64),whoosh(.45),.5); add(s,F(77),whoosh(.5,500,3400),1.0); add(s,F(92),smash(),1.1); add(s,F(93),hit(),.7); add(s,F(128),clink(),.12); add(s,F(134),clink(),.08)
add(s,F(150),whoosh(.6,200,1300),.45); add(s,F(214),keys(),.25); add(s,F(233),keys(),.45); add(s,F(240),whoosh(.7,500,3000),.8); add(s,F(246),keys(),.45); add(s,F(254),keys(),.4); add(s,F(263),keys(),.8); add(s,F(263),thud(),.7)
for f in(268,290): add(s,F(f),heart(),.9)
add(s,F(285),whoosh(.35),.8); add(s,F(293),rattle(),.9); add(s,F(300),rattle(),.8); add(s,F(303),hit(),.6)
def save(p,x):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s)
