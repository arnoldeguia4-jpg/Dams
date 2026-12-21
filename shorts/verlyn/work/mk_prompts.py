import json
L={l['id']:l for l in json.load(open('work/lines.json'))}
TAG={1:'voice breaking, loud, desperate',2:'cold, serious, flat',3:'quiet, sleepless, sad storytelling',4:'wistful storytelling',5:'quiet storytelling',
6:'tender, smiling softly',7:'laughing, teasing friend',8:'nervous, laughing awkwardly',9:'storytelling, nervous laugh',10:'storytelling, amazed',
11:'laughing in disbelief',12:'storytelling, playful, typing and deleting',13:'giggling, sweet',14:'laughing, fond storytelling',15:'sleepy, giggling, on the phone',
16:'laughing softly',17:'warm storytelling',18:'teasing, playful',19:'serious, tender',20:'storytelling, building excitement',21:'shy, quiet',
22:'laughing and teary',23:'shouting from another room',24:'shouting, overjoyed',25:'storytelling, amused',26:'strict at first, then laughing warmly',
27:'warm, hopeful storytelling',28:'heavy, sad storytelling',29:'tired, sad storytelling',30:'angry, exhausted, shouting',31:'quiet, hurt',
32:'serious, concerned friend',33:'firm, steady',34:'sad but determined',35:'tense storytelling',36:'nervous storytelling',37:'trembling, nervous',
38:'crying, heartfelt, from the heart',39:'stunned, then laughing through tears',40:'soft, crying',41:'crying, honest',42:'sobbing',43:'stunned, quiet',
44:'laughing while crying',45:'gentle, reflective',46:'sincere, hopeful',47:'warm, certain',48:'crying and smiling, tender',49:'loving, sincere',
50:'smiling, playful, warm',51:'soft, smiling, to the viewer'}
A=[i for i in L if L[i]['spk']=='AKO']
G={'akoA':[i for i in A if i<=16],'akoB':[i for i in A if 17<=i<=35],'akoC':[i for i in A if i>=36]}
for s,k in (('VERLYN','verlyn'),('MIGS','migs'),('MAMA','mama')): G[k]=[i for i in L if L[i]['spk']==s]
assert sum(len(v) for v in G.values())==len(L)
P={k:'\n\n'.join(f'[{TAG[i]}] {L[i]["text"]}' for i in v) for k,v in G.items()}
json.dump(G,open('work/groups.json','w')); json.dump(P,open('work/prompts.json','w'),ensure_ascii=False,indent=1)
for k,v in P.items(): print(k,len(G[k]),len(v))
