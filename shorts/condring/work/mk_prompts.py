import json
L={l['id']:l for l in json.load(open('work/lines.json'))}
TAG={1:'loud, hurt, voice full of resentment',2:'mocking, smug, sassy',3:'quiet, mysterious storytelling',4:'warm, nostalgic storytelling',5:'young, cheerful, playful',
6:'young, cheerful, laughing',7:'thoughtful, slightly uneasy storytelling',8:'playful, sweet but greedy',9:'resigned, gentle storytelling',10:'fond, smiling storytelling',
11:'charming, sweet',12:'regretful storytelling',13:'flirty, sweet',14:'suspicious, sad storytelling',15:'tense storytelling',16:'voice breaking, shocked',
17:'guilty, avoiding, awkward',18:'snobbish, sharp',19:'hopeful, hurt',20:'cold, dismissive',21:'crying, heartbroken',22:'bitter storytelling',
23:'laughing, mocking',24:'hurt, angry storytelling',25:'whispering gossip, sly',26:'firm, determined',27:'calm storytelling',28:'amused, fond storytelling',
29:'smiling, gentle, shy',30:'laughing, teasing',31:'laughing, warm',32:'warm, fond storytelling',33:'serious, tender, reassuring',34:'moved, grateful',
35:'amazed, emotional storytelling',36:'tense storytelling',37:'mocking, loud, sassy',38:'laughing meanly',39:'calm, quiet storytelling',
40:'formal announcer, loud into a microphone',41:'shocked, then moved',42:'heartfelt speech, proud, sincere',43:'stunned, quiet, disbelief',
44:'calm storytelling',45:'awkward, tired, breaking up',46:'angry, shouting',47:'crying, angry, shouting back',48:'calm, a little sad',49:'gentle, firm, forgiving',
50:'warm, happy storytelling',51:'teary, loving, sincere',52:'proud, happy storytelling',53:'smiling, warm, to the viewer'}
S=[i for i in L if L[i]['spk']=='SARAH JEAN']
G={'sjA':[i for i in S if i<=21],'sjB':[i for i in S if 22<=i<=41],'sjC':[i for i in S if i>=44]}
for s,k in (('NICE','nice'),('ANGELICA','angelica'),('HUNTER','hunter'),('LIAM','liam')): G[k]=[i for i in L if L[i]['spk']==s]
assert sum(len(v) for v in G.values())==len(L)
P={k:'\n\n'.join(f'[{TAG[i]}] {L[i]["text"]}' for i in v) for k,v in G.items()}
json.dump(G,open('work/groups.json','w')); json.dump(P,open('work/prompts.json','w'),ensure_ascii=False,indent=1)
for k,v in P.items(): print(k,len(G[k]),len(v))
