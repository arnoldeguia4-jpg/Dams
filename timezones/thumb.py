# 16:9 long-form thumbnail (1280x720) + vertical crop (1080x1920) from the 1920x1080 thumb still.
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
F = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
src = Image.open('stills/thumb/f9000.jpg').convert('RGB')
src = ImageEnhance.Color(src).enhance(1.2); src = ImageEnhance.Contrast(src).enhance(1.08)
def text(d, xy, s, size, fill, anchor='lm', stroke=12):
    f = ImageFont.truetype(F, size)
    d.text((xy[0] + 8, xy[1] + 10), s, font=f, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(20, 14, 24))
L = src.resize((1280, 720)); d = ImageDraw.Draw(L)
text(d, (44, 470), "WHY DO WE HAVE", 70, (255, 255, 255), stroke=10)
text(d, (44, 590), "TIME ZONES?", 120, (255, 214, 64))
L.save('out/thumbnail_youtube.jpg', quality=93)
V = src.crop((1920 // 2 - 304, 0, 1920 // 2 + 304, 1080)).resize((1080, 1920)); d = ImageDraw.Draw(V)
text(d, (540, 1500), "WHY DO WE HAVE", 88, (255, 255, 255), anchor='mm')
text(d, (540, 1660), "TIME ZONES?", 130, (255, 214, 64), anchor='mm')
V.save('out/thumbnail_vertical.jpg', quality=90)
print('ok')
