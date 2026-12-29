# hum built from the characters' own recorded "m" (pitch-synchronous grains)
import numpy as np,wave
SR=24000
def load(k): w=wave.open(f'voice/user/{k}.wav'); return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.
def f0(y):
    r=np.correlate(y,y,'full')[len(y)-1:]; k=50+r[50:340].argmax(); return SR/k,r[k]/r[0]
def look(k,a,b):
    x=load(k)
    for t in np.arange(a,b,.02):
        y=x[int(t*SR):int((t+.045)*SR)]*np.hanning(int((t+.045)*SR)-int(t*SR)); S=np.abs(np.fft.rfft(y,4096))**2; f=np.fft.rfftfreq(4096,1/SR); hi=S[(f>600)].sum()/S.sum(); p,c=f0(y); print(k,f'{t:.2f} f0 {p:.0f} c{c:.2f} hi {hi:.3f} rms {np.sqrt((y**2).mean()):.3f}')
if __name__=='__main__': look('migo',22.66,22.92); look('migo',69.2,69.6); look('alina',38.34,38.6); look('alina',12.3,12.6)
def grains(k,a,b,T0):
    x=load(k); L=int(SR/T0); i=int(a*SR); G=[]; i+=np.argmax(np.abs(x[i:i+L]))
    while i<b*SR:
        w=x[i-L:i+L]*np.hanning(2*L); G.append(w/np.sqrt((w**2).mean()+1e-9)); j=i+L; s=int(L*.18); i=j-s+int(np.argmax([np.dot(x[i-L:i+L],x[j-s+q-L:j-s+q+L]) for q in range(2*s)]))
    return G
def sing(k,seg,T0,bars,B,tr,limit,seed=1):
    rng=np.random.default_rng(seed); G=grains(k,*seg,T0); N=int(limit*SR); f=np.zeros(N); e=np.zeros(N)
    for i,b in enumerate(bars):
        for q,d,m in b:
            s=int((i*3+q)*B*SR); z=min(N,int((i*3+q+d)*B*SR))
            if s>=N: continue
            t=np.arange(z-s)/SR; L=(z-s)/SR; f[s:z]=440*2**((m+tr-69-.5*np.exp(-t/.07)+.16*np.sin(2*np.pi*4.9*t)*np.clip((t-.35)/.4,0,1))/12); e[s:z]=.62+.38*np.minimum(1,t/.12)*np.minimum(1,(L-t)/.13)
    f[f==0]=f[f>0][-1]; K=int(.045*SR); f=np.convolve(np.pad(f,K,'edge'),np.hanning(K)/np.hanning(K).sum(),'same')[K:-K]
    drift=np.convolve(rng.standard_normal(N//200+40),np.ones(20)/20,'same'); f*=1+.012*np.interp(np.arange(N),np.arange(len(drift))*200,drift)
    o=np.zeros(N+4000); p=2000.; g=0; dr=1
    while p<N:
        w=G[g]; a=int(p)-len(w)//2
        if a>=0: o[a:a+len(w)]+=w*(1+.03*rng.standard_normal())
        g+=dr
        if g in(0,len(G)-1) or len(G)==1: dr=-dr
        g=min(max(g,0),len(G)-1); p+=SR/f[min(N-1,int(p))]*(1+.003*rng.standard_normal())
    t=np.arange(N)/SR; o=o[:N]*e*np.minimum(1,t/.2)*np.minimum(1,(limit-t)/.7).clip(0); return np.interp(np.arange(int(N*2))/2,np.arange(N),o)
