# Synthesised soundtrack: a chop on every cut, whoosh + chime on the reveal, chest beats and booms.
import json, subprocess, wave, numpy as np
js="import('./web/timing.js').then(m=>console.log(JSON.stringify({c:m.cuts.map(c=>[c.t,c.axis]),T:m.T,END:m.END})))"
d=json.loads(subprocess.check_output(['node','--input-type=module','-e',js])); T=d['T']; SR=48000
n=int(d['END']*SR); mix=np.zeros((n,2)); rng=np.random.default_rng(3)
def band(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR); F*=1/(1+(lo/np.maximum(f,1))**6)*1/(1+(f/hi)**6); return np.fft.irfft(F,len(x))
def tt(s): return np.arange(int(s*SR))/SR
def put(x,at,g=1,pan=0):
    i=int(at*SR); x=x[:n-i]; mix[i:i+len(x),0]+=x*g*(1-max(pan,0)*.5); mix[i:i+len(x),1]+=x*g*(1+min(pan,0)*.5)
def chop(p):
    t=tt(.22); a=np.sin(2*np.pi*(190*p*t+5*(1-np.exp(-t*45))))*np.exp(-t*30)*.9          # block thump
    a+=np.sin(2*np.pi*430*p*t)*np.exp(-t*48)*.4
    w=band(rng.standard_normal(len(t)),3500,9500); a+=w/np.abs(w).max()*np.exp(-t*55)*.55   # blade slice
    for f in (3150,5230,7410): a+=np.sin(2*np.pi*f*p*t)*np.exp(-t*24)*.035                  # steel ring
    return a*np.minimum(1,t/.001)
V=[chop(p) for p in np.linspace(.94,1.06,9)]
xs=[c[0] for c in d['c']]
for i,(at,ax) in enumerate(d['c']):
    gap=(xs[i+1]-at) if i+1<len(xs) else .05
    put(V[rng.integers(9)],at,.62*min(1,(gap/.25)**.45)*rng.uniform(.9,1.05),rng.uniform(-.3,.3))
# whoosh into the reveal
t=tt(.75); w=band(rng.standard_normal(len(t)),300,2600); put(w/np.abs(w).max()*(t/.75)**2.2*np.minimum(1,(.75-t)/.04),T['title']-.74,.6)
# chime chord
t=tt(2.4); c=sum(np.sin(2*np.pi*f*t)*np.exp(-t*(1.8+k*.5))*g+.25*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*7)*g for k,(f,g) in enumerate([(261.6,.8),(523.3,1),(659.3,.8),(784,.8),(1046.5,.7),(1568,.3)]))
put(c*np.minimum(1,t/.003),T['title'],.16)
def boom():
    t=tt(1.5); x=np.sin(2*np.pi*(46*t+7*(1-np.exp(-t*16))))*np.exp(-t*3.2)+.4*np.sin(2*np.pi*(92*t+10*(1-np.exp(-t*18))))*np.exp(-t*6)
    k=band(rng.standard_normal(len(t)),80,1200); return np.tanh((x+k/np.abs(k).max()*np.exp(-t*30)*.6)*1.8)
for a in ('punch1','punch2'): put(boom(),T[a],.72)
put(boom(),T['wide'],.5)
def beat():  # hollow chest beat
    t=tt(.2); return (np.sin(2*np.pi*(150*t+1.6*(1-np.exp(-t*50))))*np.exp(-t*22)+.5*np.sin(2*np.pi*330*t)*np.exp(-t*38))*np.minimum(1,t/.001)
for k in range(12): put(beat(),T['growEnd']+.1+k*.115,.55*(.8+.2*(k%2==0)),.4*(-1)**k)
for k in range(8): put(beat(),T['wide']+.3+k*.115,.5,.4*(-1)**k)
f=int(.35*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
print('peak',np.abs(mix).max()); mix=np.tanh(mix*1.15); mix*=.89/np.abs(mix).max()
with wave.open('work/audio.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((mix*32767).astype('<i2').tobytes())
