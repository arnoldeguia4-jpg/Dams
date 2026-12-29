ffmpeg -v error -y -i stills/ph/f9001.jpg -vf "crop=1080:1437:0:295,scale=900:-1,eq=saturation=.85:gamma=1.05,colorbalance=rs=.05:bs=-.05" -q:v 3 web/photo.jpg
