import json
L={l['id']:l for l in json.load(open('work/lines.json'))}
TAG={1:'loud, shaking, almost shouting',2:'soft, forcing a smile',3:'quiet, sad',4:'warm storytelling, nostalgic',5:'cheerful, booming laugh',6:'young, excited',7:'playful, laughing',
8:'fond storytelling',9:'calling from the kitchen, sweet',10:'raising a glass, wholehearted',11:'storytelling, wistful',12:'storytelling, sad',13:'video call, rushed, apologetic',14:'bitter, quiet',
15:'storytelling',16:'at the airport, forcing courage',17:'storytelling, lonely',18:'heavy storytelling',19:'weak, struggling to breathe',20:'holding back tears',21:'quiet, broken',
22:'storytelling, grim',23:'angry, crying',24:'shouting',25:'cold',26:'shouting, desperate',27:'storytelling, heavy',28:'quiet storytelling',29:'soft, to herself, tearful',30:'determined, emotional',
31:'storytelling, curious',32:'old recording, cheerful, laughter in the background',33:'sobbing',34:'storytelling, hopeful',35:'storytelling, anxious',36:'video call at night, tired, emotional',37:'crying, confessing',
38:'gentle, pleading',39:'stunned, then sobbing',40:'storytelling, disappointed',41:'storytelling, quiet',42:'soft, forcing a smile',43:'quiet, defeated',44:'shouting from outside the gate',45:'puzzled',
46:'crying, loud',47:'gasping, sobbing with joy',48:'emotional, sincere',49:'storytelling, rising excitement',50:'out of breath, crying, loud',51:'shouting with joy',52:'laughing through tears',
53:'quiet, ashamed',54:'crying, warm',55:'emotional storytelling',56:'laughing through tears',57:'happy, teasing',58:'happy storytelling',59:'cheerful, laughing',60:'laughing',
61:'warm storytelling',62:'old recording, warm',63:'soft, happy, to the lantern',64:'warm, emotional',65:'warm, happy, hopeful'}
T=[i for i in L if L[i]['spk']=='TONTON']
G={'tonA':[i for i in T if i<=21],'tonB':[i for i in T if 22<=i<=43],'tonC':[i for i in T if i>=44]}
for s,k in (('NANAY','nanay'),('GRACE','grace'),('NONOY','nonoy'),('TATAY','tatay')): G[k]=[i for i in L if L[i]['spk']==s and i!=44]
G['kapit']=[44]
P={k:'\n\n'.join(f'[{TAG[i]}] {L[i]["text"]}' for i in v) for k,v in G.items()}
json.dump(G,open('work/groups.json','w')); json.dump(P,open('work/prompts.json','w'),ensure_ascii=False,indent=1)
for k,v in P.items(): print(k,len(G[k]),len(v))
