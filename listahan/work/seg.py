import wave,numpy as np,sys
w=wave.open('voice/user/in1.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.
e=np.sqrt((x[:len(x)//240*240].reshape(-1,240)**2).mean(1));th=.03*np.percentile(e,97);on=e>th
S=[];s=None;q=0
for i,v in enumerate(list(on)+[False]*200):
    if v:
        if s is None:s=i
        q=0;l=i
    elif s is not None:
        q+=1
        if q>=int(sys.argv[1]): S.append((s/100,(l+1)/100));s=None
def f0(a,b):
    y=x[int(a*24000):int(b*24000)];o=[]
    for i in range(0,len(y)-1440,480):
        c=y[i:i+1440]
        if np.sqrt((c**2).mean())<.03:continue
        r=np.correlate(c,c,'full')[1439:];k=60+r[60:340].argmax()
        if r[k]>.5*r[0]:o.append(24000/k)
    return (round(float(np.median(o))),round(float(np.percentile(o,90)))) if o else 0
for k,(a,b) in enumerate(S):print(k+1,a,b,f0(a,b))
