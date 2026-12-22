# Split each group's voice file into its lines without a transcriber: pauses (silencedetect) are the candidate cuts;
# a DP picks n-1 of them maximising pause length while keeping each line's duration close to its share of the text.
import json,subprocess,re,sys
G=json.load(open('work/groups.json'));L={l['id']:l for l in json.load(open('work/lines.json'))}
cuts={}
for key,ids in G.items():
    f=f'voices/{key}.mp3'
    dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    r=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-40dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
    S=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)];E=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]
    sil=list(zip(S,E+[dur]*(len(S)-len(E))))
    lead=sil[0][1] if sil and sil[0][0]<0.05 else 0.0; tail=sil[-1][0] if sil and sil[-1][1]>=dur-0.05 else dur
    gaps=[s for s in sil if s[0]>lead+0.05 and s[1]<tail-0.05]
    ch=[len(re.sub(r'[^A-Za-z]','',L[i]['text']))+8 for i in ids]; tot=sum(ch)
    sp=(tail-lead)-sum(b-a for a,b in gaps)*0.5
    exp=[sp*c/tot for c in ch]; n=len(ids); m=len(gaps)
    pts=[lead]+[ (a+b)/2 for a,b in gaps]+[tail]; gl=[0]+[b-a for a,b in gaps]+[0]
    INF=-1e9; best=[[INF]*(m+2) for _ in range(n+1)]; bk=[[0]*(m+2) for _ in range(n+1)]; best[0][0]=0
    def sc(i,j,k):
        d=pts[j]-pts[i]; e=exp[k]; return -abs(d-e)/max(e,1.0)*2.2 + (gl[j]*3 if j<=m else 0)
    for k in range(n):
        for i in range(m+1):
            if best[k][i]<=INF: continue
            for j in range(i+1,m+2):
                if (j==m+1)!=(k==n-1): continue
                v=best[k][i]+sc(i,j,k)
                if v>best[k+1][j]: best[k+1][j]=v; bk[k+1][j]=i
    j=m+1; seg=[]
    for k in range(n,0,-1): i=bk[k][j]; seg.append((i,j)); j=i
    seg.reverse()
    print(key, 'gaps',m,'lines',n)
    for lid,(i,j),e in zip(ids,seg,exp):
        a=pts[i] if i==0 else gaps[i-1][1]; b=pts[j] if j==m+1 else gaps[j-1][0]
        cuts[lid]=[round(max(0,a-0.06),3),round(min(dur,b+0.12),3),key]
        print(f'  {lid:4} {b-a:6.2f}s exp {e:5.2f}  gapR {gl[j]:.2f} | {L[lid]["text"][:60]}')
json.dump(cuts,open('work/cuts.json','w'),indent=0)
