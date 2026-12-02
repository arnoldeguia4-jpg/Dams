# Thumbnails from a real frame of the video (e.g. the #4 reveal with Roger laughing)
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import sys
# usage: python3 thumb.py <frame number of the best still> ; edit the text lines below for each video
src = Image.open('frames/f%04d.jpg' % int(sys.argv[1] if len(sys.argv) > 1 else 0)).convert('RGB')
F = lambda s: ImageFont.truetype('fonts/Nunito-Black.ttf', s)
def text(d, xy, s, size, fill, anchor='mm', stroke=14):
    d.text((xy[0] + 8, xy[1] + 10), s, font=F(size), fill=(0, 0, 0), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=F(size), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(20, 14, 24))
V = src.copy(); d = ImageDraw.Draw(V)
d.rectangle((0, 0, 1080, 320), fill=(200, 40, 40))
text(d, (540, 110), "SIPSIP SA OPISINA?", 92, (255, 255, 255))
text(d, (540, 240), "ANONG KLASE KA?!", 86, (255, 214, 64))
text(d, (540, 1060), "OVERTIME HERO KA, GAGO!", 70, (226, 69, 60))
V.save('out/thumbnail_vertical.jpg', quality=93)
bg = ImageEnhance.Brightness(src.resize((1280, int(1920 * 1280 / 1080))).crop((0, 300, 1280, 1020)).filter(ImageFilter.GaussianBlur(14))).enhance(0.5)
L = bg.copy(); fg = src.crop((0, 120, 1080, 1920)).resize((int(1080 * 760 / 1800), 760)); L.paste(fg, (1280 - fg.width - 10, -20))
d = ImageDraw.Draw(L)
text(d, (40, 120), "SIPSIP KA BA?", 92, (255, 255, 255), anchor='lm', stroke=10)
text(d, (40, 240), "4 NA URI…", 76, (255, 255, 255), anchor='lm', stroke=10)
text(d, (40, 400), "OVERTIME HERO", 96, (255, 214, 64), anchor='lm', stroke=10)
text(d, (40, 520), "KA, GAGO!", 120, (226, 69, 60), anchor='lm', stroke=12)
L.save('out/thumbnail_youtube.jpg', quality=93); print('ok')
