# Builds out/blocky_character_sheet.png from the six stills
from PIL import Image, ImageDraw, ImageFont
F = lambda s: ImageFont.truetype('fonts/Nunito-Black.ttf', s)
W, H = 2400, 1500
sh = Image.new('RGB', (W, H), (30, 32, 44)); d = ImageDraw.Draw(sh)
def put(fn, box, label):
    im = Image.open(fn).convert('RGB'); x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0
    r = max(w / im.width, h / im.height); im = im.resize((int(im.width * r), int(im.height * r)))
    cx, cy = (im.width - w) // 2, (im.height - h) // 2; sh.paste(im.crop((cx, cy, cx + w, cy + h)), (x0, y0))
    d.rounded_rectangle((x0, y0, x1, y1), 18, outline=(247, 197, 30), width=6)
    d.text(((x0 + x1) // 2, y1 - 40), label, font=F(38), fill=(255, 255, 255), anchor='mm', stroke_width=7, stroke_fill=(20, 14, 24))
d.text((60, 70), 'BLOCKY VERSION', font=F(88), fill=(247, 197, 30), anchor='lm', stroke_width=10, stroke_fill=(20, 14, 24))
d.text((60, 150), 'Magulong buhok · bungi · manipis na bigote · itim na V-neck', font=F(38), fill=(255, 255, 255), anchor='lm')
put('stills/a/f0000.jpg', (60, 210, 860, 1440), 'NAGKUKUWENTO')
put('stills/a/f0001.jpg', (900, 210, 1380, 1440), 'BUONG KATAWAN')
put('stills/a/f0002.jpg', (1420, 210, 1900, 820), 'KUMAKAWAY')
put('stills/a/f0003.jpg', (1940, 210, 2340, 820), 'GILID')
put('stills/a/f0004.jpg', (1420, 860, 1880, 1440), 'TUMATAWA')
put('stills/a/f0005.jpg', (1900, 860, 2340, 1440), 'GULAT')
sh.save('out/blocky_character_sheet.png')
Image.open('stills/a/f0000.jpg').save('out/blocky_character_closeup.png')
Image.open('stills/a/f0001.jpg').save('out/blocky_character_fullbody.png')
print('ok')
