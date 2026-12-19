import json
L={l['id']:l for l in json.load(open('work/lines.json'))}
TAG={1:'quiet, bitter',2:'sweet, intimate voice message',3:'holding back tears',4:'storytelling, warm',5:'laughing, teasing',6:'laughing',7:'storytelling, fond',8:'sleepy, sweet',9:'wholehearted, promising',
10:'storytelling, ominous',11:'storytelling, regretful',12:'tipsy, flirty',13:'heavy, guilty storytelling',14:'whispering, seductive',15:'sobering up, firm',16:'quiet, dread',
17:'tense storytelling',18:'shaking, crying',19:'pleading, desperate',20:'shouting, crying',21:'storytelling, ashamed',22:'long pause, then quietly',23:'relieved but naive storytelling',
24:'storytelling, determined',25:'uneasy storytelling',26:'avoiding, casual',27:'uneasy, observant',28:'bitter, conflicted',29:'annoyed, defensive',30:'quiet, defeated',
31:'storytelling, hopeful',32:'confused',33:'stunned',34:'hesitant, apologetic, quiet',35:'bitter realization',36:'tense, quiet storytelling',38:'startled, cold',39:'quiet, broken',
40:'long silence, then crying',41:'holding back anger',42:'almost whispering',43:'devastated storytelling',44:'crying, confessing',45:'voice breaking',46:'desperate, pleading',47:'quiet, exhausted',
48:'heavy storytelling',49:'crying at the door',50:'holding back tears',51:'flat storytelling',52:'reflective, calm',53:'storytelling, calm',54:'gentle, sad smile',55:'calm',
56:'sincere',57:'quiet, honest',58:'long pause, then smiling',59:'tearful but smiling',60:'cheerful, calling from behind',61:'warm storytelling',62:'smiling, kind',63:'smiling',64:'peaceful',65:'calm, happy, hopeful'}
K=[i for i in L if L[i]['spk']=='KEVIN']
G={'kevA':[i for i in K if i<=23],'kevB':[i for i in K if 24<=i<=47],'kevC':[i for i in K if i>=48],
 'joy':[i for i in L if L[i]['spk']=='JOY'],'trina':[i for i in L if L[i]['spk']=='TRINA'],'ramon':[2],
 'liza':[i for i in L if L[i]['spk'] in ('LIZA','ANDREA')]}
P={k:'\n\n'.join(f'[{TAG[i]}] {L[i]["text"]}' for i in v) for k,v in G.items()}
json.dump(G,open('work/groups.json','w')); json.dump(P,open('work/prompts.json','w'),ensure_ascii=False,indent=1)
for k,v in P.items(): print(k,len(G[k]),len(v))
