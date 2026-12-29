# maps a time (s) of the first cut onto the current voice timing, word by word
import json,numpy as np
A,B=(json.load(open(f'work/{n}.json')) for n in('lines_old','lines'))
def pts(J):
    o=[0.]
    for l in J['lines']: o+=[w['a'] for w in l['words']]+[l['b']]
    return o+[J['total']/30]
X,Y=np.array(pts(A)),np.array(pts(B)); assert len(X)==len(Y)
R=lambda t:float(np.interp(t,X,Y))
