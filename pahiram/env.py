import numpy as np,subprocess,sys
SR=16000
x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i','voice.wav','-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
h=160;n=len(x)//h;r=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1));db=20*np.log10(r+1e-6)
np.save('work/env.npy',db)
for a,b in [(214,243),(386,397)]:
    d=db[a*100:b*100];k=np.convolve(d,np.ones(5)/5,'same');out=[];i=0
    thr=np.percentile(k,92)-22
    while i<len(k):
        if k[i]<thr:
            j=i
            while j<len(k) and k[j]<thr:j+=1
            if j-i>=6: out.append(f"{a+i/100:.2f}-{a+j/100:.2f}({k[i:j].min():.0f})")
            i=j
        i+=1
    print(a,b,'floor',np.percentile(d,5),' '.join(out))
