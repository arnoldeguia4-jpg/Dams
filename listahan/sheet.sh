#!/bin/bash
# bash sheet.sh name "f1,f2" "f3,f4" ...: render stills in parallel and tile them
n=$1; shift; mkdir -p stills/$n; rm -f stills/$n/*; for F in "$@"; do node render.mjs stills/$n "$F" | grep -iE "error|not defined|DONE" & done; wait
python3 - $n <<'P'
import os,sys
from PIL import Image,ImageDraw
d='stills/'+sys.argv[1];fs=sorted(os.listdir(d));w=10;S=Image.new('RGB',(w*220,-(-len(fs)//w)*408),'white');D=ImageDraw.Draw(S)
for i,f in enumerate(fs): x,y=(i%w)*220,(i//w)*408;S.paste(Image.open(d+'/'+f).resize((218,388)),(x,y+18));D.text((x+4,y+3),f,fill='black')
S.save(d+'.jpg',quality=88);print(len(fs))
P
