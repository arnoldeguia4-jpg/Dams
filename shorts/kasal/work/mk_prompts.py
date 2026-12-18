import json
L={l['id']:l for l in json.load(open('work/lines.json'))}
TAG={1:'quiet, bitter',2:'calm, formal priest',3:'holding back tears',4:'storytelling',5:'storytelling, nostalgic',6:'embarrassed, laughing',7:'storytelling',8:'whispering, excited',9:'quick, eager',10:'pause, then laughs softly',11:'quiet, regretful',
12:'storytelling, fond',13:'giggling, happy',14:'storytelling, warm',15:'joking',16:'storytelling',17:'sweet but serious',18:'casual, confident',19:'storytelling',20:'crying but smiling',21:'storytelling',22:'firm, trusting',23:'serious',
24:'tense storytelling',25:'crying, panicked',26:'guilty, quiet',27:'heavy, regretful',28:'weak, raspy',29:'forcing a smile',30:'storytelling',31:'guilty storytelling',32:'quiet, ashamed',33:'calm but exhausted',34:'sobbing softly',35:'stammering, desperate',36:'flat, hurt',
37:'storytelling, heavy',38:'tense, slowing down',39:'shouting, furious',40:'out of breath, hurt',41:'pleading, firm',42:'crying',43:'low, painful',44:'quiet realization',45:'storytelling',46:'nervous',47:'conflicted',48:'quiet, resolved',
49:'storytelling, steady',50:'calm, formal priest',51:'steady, proud',52:'tearful, smiling',53:'proud, warm old man',54:'storytelling, tense',55:'steady, emotional',56:'sincere, warm',57:'raising a toast, cheerful',58:'crying, hugging',
59:'storytelling, lighter',60:'teasing, laughing',61:'laughs',62:'playful',63:'confident, smiling',64:'gentle',65:'warm, hopeful'}
G={'johnA':[i for i in L if L[i]['spk']=='JOHN' and i<=22],'johnB':[i for i in L if L[i]['spk']=='JOHN' and 23<=i<=48],'johnC':[i for i in L if L[i]['spk']=='JOHN' and i>=49],
 'kate':[i for i in L if L[i]['spk']=='KATE'],'mike':[i for i in L if L[i]['spk']=='MIKE'],'rudy':[i for i in L if L[i]['spk'] in('RUDY','PARI')],'bea':[i for i in L if L[i]['spk']=='BEA']}
P={k:'\n\n'.join(f'[{TAG[i]}] {L[i]["text"]}' for i in v) for k,v in G.items()}
json.dump(G,open('work/groups.json','w')); json.dump(P,open('work/prompts.json','w'),ensure_ascii=False,indent=1)
for k,v in P.items(): print(k,len(G[k]),len(v))
