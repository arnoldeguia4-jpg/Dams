import json
L={l['id']:l for l in json.load(open('work/lines.json'))}
TAG={1:'loud, full of regret, voice cracking',2:'quiet, hurt',3:'calm, gentle, holding back tears',4:'bitter, doubtful storytelling',5:'fond, plain storytelling',
6:'warm, tender storytelling',7:'simple, gentle',8:'wistful, then bored storytelling',9:'worried, motherly, gentle',10:'quiet, regretful',
11:'excited, starry-eyed storytelling',12:'flirty, smooth, boastful',13:'quiet, guilty storytelling',14:'sad, regretful storytelling',15:'cheerful, showy',
16:'happy, then uncertain storytelling',17:'tense storytelling, rain',18:'hurried, friendly',19:'forced smile, lying',20:'scared, shaking, pleading',
21:'sleepy, annoyed, dismissive',22:'hurt, flat',23:'cold, sad storytelling',24:'slow, searching storytelling',25:'curious, then stunned',
26:'gentle, warm, sincere, like reading a letter',27:'crying',28:'remorseful, crying softly storytelling',29:'soft, teary',30:'alert, calm, caring',
31:'trembling, nervous storytelling',32:'worried, urgent, caring',33:'crying, moved',34:'crying, apologetic',35:'firm, calm, reassuring',
36:'relieved, moved storytelling',37:'out of breath, gentle',38:'quiet storytelling',39:'quiet, hesitant',40:'long pause, then soft, sad and honest',
41:'crying, hopeful',42:'quiet, heavy storytelling',43:'gentle, sad, honest',44:'soft, resigned',45:'stunned, heartbroken storytelling',
46:'gentle, sad smile',47:'quiet, lonely storytelling',48:'sobbing, then quiet',49:'gentle, motherly, comforting',50:'calm, wistful storytelling',
51:'light, happy, at peace',52:'smiling through tears',53:'calm, wise, warm, to the viewer'}
assert set(TAG)==set(L)
T=[i for i in L if L[i]['spk']=='TESSA']
G={'teA':[i for i in T if i<=24],'teB':[i for i in T if i>=25]}
for s,k in (('RAMIL','ramil'),('DARWIN','darwin'),('NANAY','nanay')): G[k]=[i for i in L if L[i]['spk']==s]
assert sum(len(v) for v in G.values())==len(L)
P={k:'\n\n'.join(f'[{TAG[i]}] {L[i]["text"]}' for i in v) for k,v in G.items()}
json.dump(G,open('work/groups.json','w')); json.dump(P,open('work/prompts.json','w'),ensure_ascii=False,indent=1)
for k,v in P.items(): print(k,len(G[k]),len(v))
