# Thumbnails for "Sa Akin Nagtagal, Sa Iba Ikinasal": John in his best-man barong, in tears at the altar (hero) + Kate and Mike together (inset).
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
FACE = (150, 380, 900, 1130)                      # Mike and Kate side by side (square crop of the 1080x1920 still)

os.makedirs('out', exist_ok=True)
# ---- vertical: hero full-bleed; text in the top band (above Trixie's head) and the bottom band; Carla inset bottom-right
V = band(HERO.copy(), 0, 430, 235, 0); V = band(V, 1560, 1920, 0, 240)
ins = circle(CARLA, FACE, 360, PINK); V.alpha_composite(ins, (690, 1170))
d = ImageDraw.Draw(V)
s = 'SA AKIN NAGTAGAL,'; text(d, (540, 110), s, fit(s, 120, 1000), WHITE, stroke=9)
s = 'SA IBA IKINASAL'; text(d, (540, 250), s, fit(s, 150, 1010), YEL)
d.rounded_rectangle([40, 1400, 400, 1480], 20, fill=RED, outline=INK, width=6); text(d, (220, 1442), 'BARKADA KO!', fit('BARKADA KO!', 60, 330), WHITE, stroke=5)
s = 'AKO PA ANG'; text(d, (540, 1680), s, fit(s, 120, 1000), WHITE, stroke=9)
s = 'BEST MAN!'; text(d, (540, 1820), s, fit(s, 140, 1000), PINK)
V.convert('RGB').save('out/thumbnail_vertical.jpg', quality=92)
# ---- YouTube: hero cropped (no stretching) on the left, dark panel on the right with Carla's inset and the text
H = Image.new('RGBA', (1280, 720), INK + (255,))
H.paste(HERO.crop((0, 380, 960, 1460)).resize((640, 720)), (0, 0))
H.alpha_composite(circle(CARLA, FACE, 280, PINK), (816, 18))
d = ImageDraw.Draw(H)
for k, (s_, sz, col, st) in enumerate([('SA AKIN NAGTAGAL,', 64, WHITE, 6), ('SA IBA IKINASAL', 72, YEL, 7), ('AKO PA ANG', 60, WHITE, 6), ('BEST MAN!', 84, PINK, 8)]):
    text(d, (960, 380 + k * 84), s_, fit(s_, sz, 600), col, stroke=st)
H.convert('RGB').save('out/thumbnail_youtube.jpg', quality=92)
print('out/thumbnail_vertical.jpg out/thumbnail_youtube.jpg')
