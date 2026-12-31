# bash stl.sh name perRow f1,f2,... : 4 parallel stills, big tiles
n=$1; w=$2; IFS=, read -ra F <<< "$3"; mkdir -p stills/$n; rm -f stills/$n/*; for k in 0 1 2 3; do l=""; for ((i=k;i<${#F[@]};i+=4)); do l="$l,${F[i]}"; done; [ -n "$l" ] && node render.mjs stills/$n "${l:1}" | grep -iE "error|not def" & done; wait
python3 - $n $w <<'P'
import os,sys
from PIL import Image,ImageDraw
d='stills/'+sys.argv[1];w=int(sys.argv[2]);fs=sorted(os.listdir(d));S=Image.new('RGB',(w*200,-(-len(fs)//w)*356));D=ImageDraw.Draw(S)
for i,f in enumerate(fs): x,y=i%w*200,i//w*356;S.paste(Image.open(d+'/'+f).resize((198,354)),(x,y));D.text((x+4,y+3),f[1:5],fill='yellow')
S.save(d+'.jpg',quality=88)
P
