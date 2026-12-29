import subprocess,sys,time
from concurrent.futures import ThreadPoolExecutor as P
from script import S
V={'paolo':('Puck','isang lalaking Pilipino, edad 27'),'nanay':('Gacrux','isang matandang nanay na Pilipina, edad 60')}
want=sys.argv[1:]
def go(x):
    i,w,st,t=x;v,d=V[w]
    for k in range(4):
        r=subprocess.run(['python3','tts.py',v,f'voice/{i}.wav',f'Basahin sa natural na Tagalog bilang {d} sa isang madamdaming drama. Tono: {st}. Sabihin lang ang linya:',t],capture_output=True,text=True)
        if r.returncode==0: return r.stdout.strip()
        time.sleep(8*(k+1))
    return 'FAIL '+r.stdout.strip()
with P(4) as p:
    for o in p.map(go,[x for x in S if not want or x[0] in want]): print(o,flush=True)
