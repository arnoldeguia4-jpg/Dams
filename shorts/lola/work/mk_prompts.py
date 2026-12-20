import json
L={l['id']:l for l in json.load(open('work/lines.json'))}
TAG={1:'loud, crying, almost shouting',2:'shaking voice',3:'quiet, sad storytelling',4:'storytelling, wistful',5:'cheerful, sweet, old woman',6:'sleepy, giggling child',
7:'fond storytelling',8:'pleading child',9:'laughing softly',10:'storytelling, fond',11:'smiling storytelling',12:'stern',13:'calm, gentle',14:'whispering, smiling',
15:'storytelling',16:'warm storytelling',17:'laughing, friendly',18:'tired but happy',19:'storytelling, sad',20:'crying child',21:'soothing, gentle',22:'storytelling, tender',
23:'slow, sad storytelling',24:'curious, worried child',25:'quick, evasive, light laugh',26:'voice breaking',27:'heavy storytelling',28:'angry teenager, shouting',
29:'soft, trembling, forcing a smile',30:'quiet, guilty storytelling',31:'storytelling',32:'blunt',33:'quiet, sad',34:'storytelling, anxious',35:'impatient clerk',
36:'out of breath, calling loudly',37:'panting, laughing',38:'crying storytelling',39:'storytelling, regretful',40:'on the phone, cheerful',41:'laughing, on the phone',
42:'laughing warmly, on the phone',43:'distracted, busy',44:'heavy, regretful',45:'coughing, forcing cheer, on the phone',46:'on the phone, crying',47:'storytelling, tense',
48:'weak, tender',49:'crying',50:'weak, holding his hand, gentle',51:'whispering, smiling, weak',52:'laughing through tears',53:'quiet, solemn',54:'almost whispering, crying',
55:'emotional storytelling',56:'sobbing',57:'storytelling, tearful',58:'gentle, loving, like a letter read aloud',59:'gentle, loving',60:'tender, voice breaking',
61:'warm storytelling, hopeful',62:'laughing, teary',63:'excited child',64:'laughing, playful',65:'whispering, smiling',66:'laughing and crying',67:'warm, teary storytelling',68:'gentle, sincere, to the viewer'}
B=[i for i in L if L[i]['spk']=='BEN']
G={'benA':[i for i in B if i<=26],'benB':[i for i in B if 27<=i<=47],'benC':[i for i in B if i>=48]}
for s,k in (('LOLA','lola'),('TITA MERCY','mercy'),('MANG TOMAS','tomas')): G[k]=[i for i in L if L[i]['spk']==s]
G['bata']=[i for i in L if L[i]['spk'] in ('BATANG BEN','JUN-JUN')]
assert sum(len(v) for v in G.values())==len(L)
P={k:'\n\n'.join(f'[{TAG[i]}] {L[i]["text"]}' for i in v) for k,v in G.items()}
json.dump(G,open('work/groups.json','w')); json.dump(P,open('work/prompts.json','w'),ensure_ascii=False,indent=1)
for k,v in P.items(): print(k,len(G[k]),len(v))
