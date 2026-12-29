node render.mjs stills/p 9001,9002 | grep -iE "error"
python3 - <<'P'
from PIL import Image,ImageDraw,ImageEnhance
a=Image.open('stills/p/f9001.jpg').crop((0,300,1080,1380)).resize((512,512)); a=ImageEnhance.Color(a).enhance(.75); a.save('web/lando.jpg',quality=92)
b=Image.open('stills/p/f9002.jpg').crop((60,420,1020,1380)).resize((512,512)); m=Image.new('L',(1024,1024)); ImageDraw.Draw(m).ellipse((6,6,1018,1018),fill=255); b.putalpha(m.resize((512,512))); b.save('web/migo.png')
P
