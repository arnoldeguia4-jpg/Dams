# Thumbnails for "Laging Wala si Lola": Ben in tears before the open biscuit tin (hero) + Lola smiling (inset).
# out/thumbnail_vertical.jpg (1080x1920) + out/thumbnail_youtube.jpg (1280x720). Never stretched: crops keep the aspect.
import os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
F = 'fonts/LuckiestGuy-Regular.ttf'
fr = lambda p: ImageEnhance.Contrast(ImageEnhance.Color(Image.open(p).convert('RGB')).enhance(1.25)).enhance(1.08)
HERO, CARLA = fr('work/th_hero.jpg'), fr('work/th_pair.jpg')
INK, YEL, RED, WHITE, PINK = (18, 12, 22), (255, 214, 64), (214, 34, 52), (255, 255, 255), (255, 120, 170)

def fit(s, size, maxw):
    while ImageFont.truetype(F, size).getlength(s) > maxw: size -= 2
    return size
def text(d, xy, s, size, fill, anchor='mm', stroke=10):
    f = ImageFont.truetype(F, size)
    d.text((xy[0] + 6, xy[1] + 8), s, font=f, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=INK)
def band(img, y0, y1, a0, a1):
    ov = Image.new('RGBA', img.size, INK + (0,)); dd = ImageDraw.Draw(ov)
    for y in range(y0, y1): dd.line([(0, y), (img.width, y)], fill=INK + (int(a0 + (a1 - a0) * (y - y0) / max(1, y1 - y0 - 1)),))
    return Image.alpha_composite(img.convert('RGBA'), ov)
def circle(src, box, size, ring=RED):
    c = src.crop(box).resize((size, size)); m = Image.new('L', (size, size), 0); ImageDraw.Draw(m).ellipse([0, 0, size - 1, size - 1], fill=255)
    out = Image.new('RGBA', (size + 28, size + 28), (0, 0, 0, 0)); d = ImageDraw.Draw(out)
    d.ellipse([0, 0, size + 27, size + 27], fill=INK); d.ellipse([6, 6, size + 21, size + 21], fill=ring)
    out.paste(c, (14, 14), m); return out
FACE = tuple(int(v) for v in os.environ.get('FACE', '0,500,1080,1580').split(','))   # the full table (square crop)

os.makedirs('out', exist_ok=True)
# ---- vertical: hero pushed down 280 px (top band holds the title, never over his head); kiss inset bottom-right below his chin
V = Image.new('RGBA', (1080, 1920), INK + (255,)); V.paste(HERO.crop((0, 0, 1080, 1640)), (0, 280))
V = band(V, 0, 470, 255, 0); V = band(V, 1600, 1920, 0, 245)
V.alpha_composite(circle(CARLA, FACE, 340, RED), (700, 1240))
d = ImageDraw.Draw(V)
s = 'LAGING "WALA" SI LOLA...'; text(d, (540, 110), s, fit(s, 120, 1010), WHITE, stroke=9)
s = 'PERO SA LUMANG LATA...'; text(d, (540, 245), s, fit(s, 110, 1000), YEL)
d.rounded_rectangle([40, 1470, 420, 1550], 20, fill=RED, outline=INK, width=6); text(d, (230, 1512), 'MISS NA KITA, LA', fit('MISS NA KITA, LA', 60, 340), WHITE, stroke=5)
s = '28 SOBRE PARA SA AKIN!'; text(d, (540, 1760), s, fit(s, 150, 1010), YEL)
V.convert('RGB').save('out/thumbnail_vertical.jpg', quality=92)
# ---- YouTube: hero cropped (no stretching) on the left, dark panel on the right with the kiss inset and the text
H = Image.new('RGBA', (1280, 720), INK + (255,))
H.paste(HERO.crop((0, 60, 1080, 1275)).resize((640, 720)), (0, 0))
H.alpha_composite(circle(CARLA, FACE, 280, RED), (816, 18))
d = ImageDraw.Draw(H)
for k, (s_, sz, col, st) in enumerate([('LAGING "WALA"', 70, WHITE, 6), ('SI LOLA...', 70, WHITE, 6), ('PERO SA LATA:', 64, YEL, 6), ('28 SOBRE!', 80, YEL, 8)]):
    text(d, (960, 380 + k * 84), s_, fit(s_, sz, 600), col, stroke=st)
H.convert('RGB').save('out/thumbnail_youtube.jpg', quality=92)
print('out/thumbnail_vertical.jpg out/thumbnail_youtube.jpg')
