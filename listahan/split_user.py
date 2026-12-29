# python3 split_user.py paolo|nanay file.wav : cuts the user's recording into one wav per line -> voice/new/<id>.wav
import wave,sys,os,numpy as np
IDS={'paolo':'tr1 ask pito bday work butas gabi alis kahon mali pass takbo nay ako dulo'.split(),'nanay':'tr2 sulat pas akin utang bahay kain bayad'.split()}
who,src=sys.argv[1:3]; ids=IDS[who]; w=wave.open(src); SR=w.getframerate(); r=np.frombuffer(w.readframes(w.getnframes()),'<i2'); x=r/32768.
h=SR//100; e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)); on=np.where(e>.03*np.percentile(e,97))[0]
from script import S; T={s[0]:s[3] for s in S}
# word-count model picks the right pauses even when a pause inside a line is as long as one between lines
b=[(on[i]+1,on[i+1]) for i in range(len(on)-1) if on[i+1]-on[i]>25]; syl=lambda t:sum(c in 'aeiouAEIOU' for c in t)+4
n=len(ids); st=[on[0]]+[q[1] for q in b]; en=[q[0] for q in b]+[on[-1]+1]; m=len(st); INF=1e9
ALL=os.environ.get('ALL'); rate=sum(en[i]-st[i] for i in range(m))/sum(syl(T[i]) for i in (IDS['paolo']+IDS['nanay'] if ALL else ids))
if ALL: ids=IDS['paolo']+IDS['nanay']; n=len(ids)
C=[[INF]*(m+1) for _ in range(n+1)]; P={}; C[0][0]=0
for i in range(n):
    for j in range(m):
        if C[i][j]>=INF: continue
        for k in range(j+1,min(m,j+9)+1):
            d=sum(en[q]-st[q] for q in range(j,k)); g=(st[k]-en[k-1])/100 if k<m else 1.2; inner=sum(max(0,(st[q+1]-en[q])/100-.7) for q in range(j,k-1))
            c=C[i][j]+abs(np.log(d/(rate*syl(T[ids[i]]))))*2-min(g,1.2)*2+inner*4
            if c<C[i+1][k]: C[i+1][k]=c; P[i+1,k]=j
k=m; cut=[]
for i in range(n,0,-1): j=P[i,k]; cut.append((ids[i-1],st[j],en[k-1])); k=j
os.makedirs('voice/new',exist_ok=True)
for id,a,c in cut[::-1]:
    if id not in IDS[who]: continue
    y=r[max(0,a-8)*h:(c+18)*h]; o=wave.open(f'voice/new/{id}.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(y.tobytes()); o.close(); print(id,a/100,c/100,round(len(y)/SR,2),T[id][:40])
