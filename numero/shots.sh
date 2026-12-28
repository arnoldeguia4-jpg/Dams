# bash shots.sh name "frames" "frames" : renders stills on two workers + contact sheet
node render.mjs stills/$1 "$2" | grep -v GPU & node render.mjs stills/$1 "$3" | grep -v GPU; wait
python3 - "$1" <<'P'
import os,sys
from PIL import Image,ImageDraw
d='stills/'+sys.argv[1];fs=sorted(os.listdir(d));r=-(-len(fs)//7)
S=Image.new('RGB',(2100,r*550),'white');D=ImageDraw.Draw(S)
for i,f in enumerate(fs):
  x,y=(i%7)*300,(i//7)*550;S.paste(Image.open(d+'/'+f).resize((298,530)),(x,y+18));D.text((x+4,y+3),f,fill='black')
S.save(d+'.jpg',quality=90)
P
