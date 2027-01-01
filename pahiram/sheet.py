import sys,os,json
from PIL import Image,ImageDraw
d,out=sys.argv[1],sys.argv[2]; fs=sorted(x for x in os.listdir(d) if x.endswith('.jpg'))
tw,th=225,400
SH=json.load(open(os.path.join(d,'shots.json'))) if os.path.exists(os.path.join(d,'shots.json')) else []
def lab(f):
    n=int(f[1:-4]); return next((f'#{s[0]} t{s[1]} f{n}' for s in SH if s[2]<=n<=s[3]),f)
cols=min(int(os.environ.get('COLS',8)),len(fs)); rows=(len(fs)+cols-1)//cols
S=Image.new('RGB',(cols*tw,rows*(th+24)),'white'); D=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    im=Image.open(os.path.join(d,f)).resize((tw,th)); x,y=(i%cols)*tw,(i//cols)*(th+24); S.paste(im,(x,y+24)); D.text((x+4,y+4),lab(f),fill='black')
S.save(out,quality=88)
