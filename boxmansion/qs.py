import sys,os
from PIL import Image,ImageDraw
a,b,st,o=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
fs=[f for f in range(a,b,st) if os.path.exists(f'frames/f{f:04d}.jpg')]; w=14; S=Image.new('RGB',(w*140,-(-len(fs)//w)*249)); D=ImageDraw.Draw(S)
for i,f in enumerate(fs): x,y=i%w*140,i//w*249; im=Image.open(f'frames/f{f:04d}.jpg'); im.draft('RGB',(270,480)); S.paste(im.resize((139,248)),(x,y)); D.text((x+3,y+2),str(f),fill='yellow')
S.save(o,quality=85)
