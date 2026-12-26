# Reels/Shorts cover: python3 thumb_reels.py (needs: node render.mjs stills/thumb 9000 1). Text stays inside the 3:4 grid crop (y 240-1680).
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
im = Image.open('stills/thumb/f9000.jpg').convert('RGB'); im = ImageEnhance.Color(im).enhance(1.12).convert('RGBA'); INK = '#120f18'
F = lambda z: ImageFont.truetype('web/LuckiestGuy-Regular.ttf', z)
def text(s, z, c, cy, rot, cx=540, sw=20):
    L = Image.new('RGBA', (1500, 700)); d = ImageDraw.Draw(L); f = F(z)
    d.text((762, 366), s, font=f, fill=INK, anchor='mm', stroke_width=sw + 4, stroke_fill=INK); d.text((750, 350), s, font=f, fill=c, anchor='mm', stroke_width=sw, stroke_fill=INK)
    if sw > 12: d.text((750, 350), s, font=f, fill=c, anchor='mm', stroke_width=5, stroke_fill='white')
    L = L.rotate(rot, resample=Image.BICUBIC); im.alpha_composite(L.crop((750 - cx, 350 - 345, 750 - cx + 1080, 695)), (0, cy - 345))
text('LUMABAS AKO', 150, '#ffffff', 1330, 4); text('SA BRAZIL?!', 180, '#ff1a24', 1515, 4)
im.convert('RGB').save('out/thumbnail_reels.jpg', quality=92)
