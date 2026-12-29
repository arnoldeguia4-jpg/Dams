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

# ---------------- theme "Himig ni Lando" (our own melody), D major, 3/4 ----------------
CHD=[[50,62,66,69],[43,62,67,71],[50,62,66,69],[45,61,64,69],[47,62,66,71],[43,62,67,71],[45,61,64,67],[50,62,66,69]]
MEL=[[(0,2,69),(2,1,71)],[(0,2,74),(2,1,71)],[(0,1.5,69),(1.5,.5,66),(2,1,69)],[(0,3,64)],[(0,2,66),(2,1,69)],[(0,2,71),(2,1,74)],[(0,1,73),(1,1,71),(2,1,69)],[(0,3,62)]]
SAD=[[47,59,62,66],[43,59,62,67],[40,59,64,67],[42,58,61,66]]
c=lambda k:F(C[k])
def pluck(m,d=1.4): t=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-(2.2+1.5*k)*t)/k**1.2 for k in range(1,9))*np.minimum(1,t/.003)
m=np.zeros(n)
def waltz(a,b,B=.6,mel=None,g=1.,comp='g',start=0):
    t=a;i=start
    while t<b-.2:
        ch=CHD[i%8]; add(m,t,strg(ch[0],min(3*B+.8,b-t+.8)),.16*g)
        for x in ch[1:3]: add(m,t,strg(x,min(3*B+.8,b-t+.8)),.05*g)
        if comp:
            for k in range(3):
                if t+k*B<b-.1:
                    for j,x in enumerate(ch[1:] if k else ch[:1]): add(m,t+k*B+.015*j,pluck(x) if comp=='g' else piano(x,2.4),(.17 if k else .34)*g*(1 if comp=='g' else .6))
        if mel:
            for q,d,x in MEL[i%8]:
                if t+q*B<b-.15: add(m,t+q*B,(box(x+12) if mel=='b' else piano(x+(12 if mel=='P' else 0))),(.42 if mel=='b' else .5)*g)
        t+=3*B;i+=1
def sad(a,b,g=1.,p=1,step=2.6):
    t=a;i=0
    while t<b-.2:
        ch=SAD[i%4]; L=min(step+1,b-t+1)
        for x,v in zip(ch,(.2,.07,.07,.07)): add(m,t,strg(x,L),v*g)
        if p:
            for k,x in enumerate((ch[3]+12,ch[2]+12,ch[1]+12)): 
                if t+.15+k*step/3.2<b: add(m,t+.15+k*step/3.2,piano(x),.34*g)
        t+=step;i+=1
def drone(a,b,g=1.):
    for x,v in((35,.4),(42,.18),(47,.1)): add(m,a,strg(x,b-a+.6),v*g)
sad(0,c('o1')-.1,.9); waltz(c('o1'),c('ti')-.1,.78,'p',.95,None,4)
waltz(c('ti'),c('m6')-.1,.56,'b',.8); waltz(c('m6'),c('m7')-.1,.6,'P',1.15,'p'); waltz(c('m7'),c('hu')-3.4,.62,None,.7,'g')
for k,ch in enumerate(CHD[:4]):                                                    # bare pad under the hum
    for x in ch[:3]: add(m,W['m7']['b']+.2+k*1.74,strg(x,2.6),.06)
waltz(c('a4'),c('nx')-.1,.6,'p',.9,'g',4)
for i_,x in enumerate((62,66,69,74)): add(m,c('a5')-.1+i_*.02,piano(x-12),.0)
sad(c('a5')+.2,c('r3')-.2,.95)
drone(c('r3')-.2,c('r3b')-.2,1.2)
t=c('r3b');j=0
while t<c('r5')-.3:                                                                # her days, a music box that keeps losing notes
    for q,d,x in MEL[j%8]:
        if t+q*.72<c('r5')-.3 and rng.random()>(t-c('r3b'))/(c('r5')-c('r3b'))*.75: add(m,t+q*.72,box(x+12,2.6),.42)
    for x in CHD[j%8][:2]: add(m,t,strg(x,3),.07)
    t+=3*.72;j+=1
sad(c('r5'),c('m12')-.3,1.0); waltz(c('m12'),c('a9')-.1,.6,'p',.85,'g'); sad(c('a9'),W['m15']['a']-.2,.9)
waltz(W['m15']['a']-.1,c('m16')-.1,.64,'P',1.15,'p',4); waltz(c('m16'),c('D0')-.1,.72,'b',.85,None)
waltz(c('D0'),c('m19')-.1,.3778*1.5,'P',1.25,'g'); waltz(c('m19'),c('hm')-.2,.7,None,.8,None,4)
for k in(0,1):
    for x in CHD[k][:3]: add(m,c('hm')+k*1.74,strg(x,2.6),.06)
waltz(c('a10'),c('m20')-.05,.56,None,.7,'g')
drone(F(C['DR'])+.4,c('r6'),.7)
for k in range(5): add(m,c('m20b')+1.2+k*1.9,piano((66,65,62,61,59)[k]),.35)
drone(c('r6'),c('z1'),1.0)
t=c('r6');k=0
while t<c('z1')-.3:                                                                # strings that climb, slowly
    add(m,t,strg(59+k,2.6),.06+.012*k); add(m,t,strg(66+k,2.6),.03+.01*k); t+=1.45;k+=1
for q,d,x in((0,2,69),(2,1,71),(3,2,74),(5,1,71)): add(m,c('m21b')+q*.62,box(x+12,2.4),.35)  # his tune, over his photograph
for q,x in((0,57),(1.4,59),(2.1,62)): add(m,c('z1')+.3+q,strg(x-12,2.4),.3)
drone(c('z1'),D-.6,1.3); add(m,c('z2')+.05,piano(38,3.4),.9); add(m,c('z2')+.05,piano(45,3.4),.5)
dk=np.ones(n); tt=np.arange(n)/SR
for l in L: dk=np.minimum(dk,np.interp(tt,[l['a']-.3,l['a']-.02,l['b'],l['b']+.45],[1,.62,.62,1]))
m*=dk*np.interp(tt,[0,.3,D-.7,D-.05,999],[.3,1,1,0,0])
# ---------------- sound effects ----------------
s=np.zeros(n)
def hum(bars,B,tr,limit,fem):                                                      # closed-mouth humming, synthetic
    N_=int(limit*SR); f=np.zeros(N_); e=np.zeros(N_)
    for i,b in enumerate(bars):
        for q,d,x in b:
            a_=int((i*3+q)*B*SR); z_=min(N_,int((i*3+q+d)*B*SR))
            if a_<N_: f[a_:z_]=hz(x+tr); u=np.linspace(0,1,z_-a_); e[a_:z_]=np.minimum(1,u*(z_-a_)/SR/.09)*np.minimum(1,(1-u)*(z_-a_)/SR/.1)*.75+.25
    f[f==0]=f[f>0][-1]; f=lp(np.pad(f,(SR//2,SR//2),'edge'),7)[SR//2:SR//2+N_]; t=np.arange(N_)/SR
    f*=1+(.007 if fem else .0035)*np.sin(2*np.pi*(5.1 if fem else 4.4)*t)*np.minimum(1,t/.6); ph=2*np.pi*np.cumsum(f)/SR
    x=sum(np.sin(k*ph)*((np.exp(-((k*f-260)/230)**2) if fem else .8*np.exp(-((k*f-330)/330)**2)+.12*np.exp(-((k*f-750)/200)**2))+.10*np.exp(-((k*f-1050)/280)**2)+.05*np.exp(-((k*f-2200)/400)**2)) for k in range(1,16))
    x+=.02*bp(rng.standard_normal(N_),300,1800); return x*e*np.minimum(1,t/.15)*np.minimum(1,(limit-t)/.7).clip(0)
hs=W['m7']['b']+.25; 
import sys; sys.path.insert(0,'work'); from hum import sing
H1=sing('migo',(69.41,69.5),111,MEL[:4],.58,-24,W['a4']['a']-hs-.25); H2=sing('alina',(12.32,12.43),285,MEL[:3],.58,-12,W['a10']['a']-c('hm')-.35)
def room(x,wet=.3):
    ir=lp(noise(1.1),2600)*np.exp(-5.5*T(1.1)); ir/=np.sqrt((ir**2).sum()); L_=len(x)+len(ir); y=np.fft.irfft(np.fft.rfft(x,L_)*np.fft.rfft(ir,L_),L_); return np.pad(x,(0,len(ir)))+wet*y
nz=lambda x:x/np.abs(x).max()
S1=hum(MEL[:4],.58,-24,len(H1)/SR,0); S2=hum(MEL[:3],.58,-12,len(H2)/SR,1); k1=min(len(S1),len(H1)); k2=min(len(S2),len(H2))
H1=room(nz(lp(H1[:k1],900))+.45*nz(S1[:k1])); H2=room(nz(lp(H2[:k2],2800))+.12*nz(S2[:k2]))
for i,b in enumerate(MEL[:4]):                                                     # a very soft piano follows the hum
    for q,d,x in b: add(m,hs+(i*3+q)*.58,piano(x),.55)
for i,b in enumerate(MEL[:2]):
    for q,d,x in b: add(m,c('hm')+.15+(i*3+q)*.58,piano(x),.28)
V=np.zeros(n); add(V,hs,.6*H1/np.abs(H1).max()); add(V,c('hm')+.15,H2/np.abs(H2).max()*np.interp(T(len(H2)/SR+.001)[:len(H2)],[0,2.5],[.55,1]))
def sea(d): t=T(d); x=noise(d); return (lp(x,700)*2.2*(.35+.65*np.sin(np.pi*t/5.2)**4)+bp(x,900,5000)*.6*np.sin(np.pi*(t/5.2-.08))**8)
def rainy(d): x=noise(d); return (bp(x,900,8000)*.8+lp(x,500)*.8)*np.minimum(1,T(d)/.5)*np.minimum(1,(d-T(d))/.4).clip(0)
def cricket(d): t=T(d); return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*27*t)>0)*(np.sin(2*np.pi*1.4*t)>.2)*np.minimum(1,t)*np.minimum(1,(d-t)).clip(0)
def bird(k): t=T(.16); return np.sin(2*np.pi*np.cumsum(2700+k*350+900*np.sin(2*np.pi*13*t))/SR)*np.sin(np.pi*t/.16)
def static(d): return bp(noise(d),1200,4500)*(rng.random(int(d*SR))>.3)*np.sin(np.pi*T(d)/d)**.5
def tapeclick(): return click()+.6*np.pad(click(),(int(.05*SR),0))[:len(click())]
def lap(a_,b_,x,g): add(s,a_,x(b_-a_),g)
for a_,b_,g in((0,c('o1'),.05),(c('o1'),c('ti'),.17),(c('ti'),c('m7'),.05),(c('nx'),c('r3'),.05),(c('m19'),c('z1'),.05),(F(C['D0']+2*C['DL']),F(C['D0']+3*C['DL']),.12),(F(C['D0']+5*C['DL']),F(C['D0']+6*C['DL']),.12)): lap(a_,b_,sea,g)
lap(c('m7')-.2,c('nx'),rainy,.13); lap(F(C['D0']+3*C['DL']),F(C['D0']+4*C['DL']),rainy,.12); lap(c('r3')-.1,c('r3b'),rainy,.22); lap(c('z2')-.05,D-.05,rainy,.26)
for a_,b_ in((c('r3b'),c('r4')),(c('m11'),c('m12')),(c('m16'),c('D0'))): lap(a_,b_,cricket,.035)
for a_,b_ in((c('ti'),c('m2')),(c('r4'),c('r5')),(c('m12'),c('m16')),(c('m19'),c('a10'))):
    t=a_
    while t<b_-.5: add(s,t,bird(rng.integers(0,4)),.09); add(s,t+.2,bird(rng.integers(0,4)),.07); t+=1.1+1.4*rng.random()
for f in map(int,open('work/trs.txt').read().split(',')): add(s,F(f-4),whoosh(),.3)
for f in C['bolts']: add(s,F(f),hit(),.6); add(s,F(f)+.05,thunder(),.9)
for k in range(5): add(s,c('m2')+.4+k*.75,rattle(),.18)                             # tools
add(s,c('m2b')+.5,static(1.7),.2); add(s,W['m2']['words'][15]['a'],chime(),.3)
for a_,b_ in((c('m3'),c('a1')-.2),(c('m8'),c('a5')-.3),(c('r1'),c('r1')+.6),(c('r2'),c('r2')+1.7),(c('m12'),c('m12')+.9),(c('m14'),c('a9')-.2),(c('hm'),c('a10')-.2)):
    t=a_+.15
    while t<b_: add(s,t,step(),.28); t+=.42
add(s,W['a2']['a']+.2,chime(),.35); add(s,c('m6b')+1.1,static(.3),.22); add(s,F(int(W['m6']['words'][7]['a']*30)),chime(),.45)
for k in range(4): add(s,c('m6b')+1.4+k*.72,heart(),.55)
for q,d,x in sum([[(i*3+a,b,z) for a,b,z in bar] for i,bar in enumerate(MEL[:2])],[]):   # the mended radio sings
    y=box(x+5,1.0); add(s,c('nx')+.05+q*.36,bp(y,600,3200),.5)
add(s,c('a5')+.05,static(.35),.25)
for f in C['pops']: add(s,F(f),chime(),.3); add(s,F(f)+.05,bp(noise(.5),2500,9000)*np.exp(-7*T(.5)),.25)
add(s,c('r4'),whoosh(.6,300,1500),.3)
add(s,W['m15']['b'],cloth(.5),.4); add(s,W['m15']['b']+.3,chime(),.4)
add(s,c('m16')+.25,tapeclick(),1.0); lap(c('m16')+.35,c('m17b'),lambda d:bp(noise(d),1800,5200)*.5+.4*np.sin(2*np.pi*98*T(d)),.05); add(s,W['m17']['b']+.45,tapeclick(),1.0)
for k in range(7): add(s,F(C['D0']+k*C['DL'])+.1,pop(),.4); add(s,F(C['D0']+k*C['DL'])+.12,box(74+[0,2,4,5,7,9,11][k],1.2),.4)
add(s,F(C['DR']+8),thud(),1.0); add(s,F(C['DR']+8),rattle(),.6); add(s,F(C['DR']+16),rattle(),.3)
for a_,b_,g in((c('m20b')+.3,W['a11']['a'],.5),(c('r6'),W['r6']['b'],.5),(c('z1'),c('z2')-.2,.8)):
    t=a_
    while t<b_: add(s,t,heart(),g); t+=.86
add(s,c('r6')-.1,hit(),.45); add(s,W['a11']['words'][5]['a'],chime(),.35)
add(s,F(C['SP']+7),thud(),1.0); add(s,F(C['SP']+7),bang(),.35)
for k in range(6): add(s,F(C['SP']+9)+k*.13,thud(),.35-.04*k)
add(s,c('r7')+2.9,sob(),.25); add(s,c('z1')-.05,hit(),.8)
def save(p,x,nm=1):
    x=x[:int(D*SR)]; x=x/np.abs(x).max()*.8 if nm else x; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
save('out/music.wav',m); save('out/sfx.wav',s); save('out/hum.wav',V)
