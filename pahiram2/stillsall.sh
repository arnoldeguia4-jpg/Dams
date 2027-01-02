#!/bin/bash
# bash stillsall.sh <dir> <frac> [lo hi]: middle still of every shot, 4 workers, contact sheets
cd "$(dirname "$0")"; D=stills/$1; rm -rf $D; L=${3:-0}; H=${4:-253}; Q=$(( (H-L+4)/4 )); for w in 0 1 2 3; do a=$((L+w*Q)); b=$((a+Q-1)); [ $b -gt $H ] && b=$H; RW=${RW:-360} node render.mjs $D "mid:$a-$b:$2" 2>&1 | grep -E "pageerror|rror:" & done; wait; ls $D | wc -l
python3 - $D <<'P'
import sys,os,json
from PIL import Image,ImageDraw
d=sys.argv[1]; fs=sorted([x for x in os.listdir(d) if x.endswith('.jpg')],key=lambda x:int(x[1:-4])); SH=json.load(open(d+'/shots.json')); C=11; R=4; tw,th=180,320
for k in range(0,len(fs),C*R):
  S=Image.new('RGB',(C*tw,R*(th+14)),'white'); D=ImageDraw.Draw(S)
  for i,f in enumerate(fs[k:k+C*R]):
    n=int(f[1:-4]); l=next(f'#{s[0]} t{s[1]} {s[4]} f{n}' for s in SH if s[2]<=n<=s[3]); S.paste(Image.open(d+'/'+f).resize((tw,th)),(i%C*tw,i//C*(th+14)+14)); D.text((i%C*tw+2,i//C*(th+14)+1),l,fill='black')
  S.save(f'{d}_{k//(C*R)}.jpg',quality=88)
P
