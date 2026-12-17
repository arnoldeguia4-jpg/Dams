# Thumbnails for "Kalawang": the rusty jeep arriving at the sitio (hero) + the black "4X4" pickup stuck in the mud (inset).
# out/thumbnail_vertical.jpg (1080x1920) + out/thumbnail_youtube.jpg (1280x720). Never stretched: crops keep the aspect.
import os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
F = 'fonts/LuckiestGuy-Regular.ttf'
SRC = os.environ.get('TF', 'stills/a/f%05d.jpg')
fr = lambda n: ImageEnhance.Contrast(ImageEnhance.Color(Image.open(SRC % n).convert('RGB')).enhance(1.25)).enhance(1.08)
HERO, MUD, LANCE = fr(8552), fr(7368), fr(8154)
INK, YEL, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 34, 52), (255, 255, 255)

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

os.makedirs('out', exist_ok=True)
# ---- vertical: hero full-bleed, text only in the lower band (faces sit at y 700-900)
V = band(HERO.copy(), 1200, 1920, 0, 235)
ins = circle(MUD, (60, 560, 1020, 1520), 390); V.alpha_composite(ins, (650, 1010))
d = ImageDraw.Draw(V)
d.rounded_rectangle([690, 1440, 1050, 1530], 22, fill=RED, outline=INK, width=6); text(d, (870, 1487), 'LUBOG!', fit('LUBOG!', 70, 320), WHITE, stroke=6)
s = '"4X4" DAW?'; text(d, (540, 1610), s, fit(s, 150, 980), YEL)
s = 'PERO KALAWANG ANG UMAKYAT!'; text(d, (540, 1760), s, fit(s, 96, 1010), WHITE, stroke=8)
V.convert('RGB').save('out/thumbnail_vertical.jpg', quality=92)
# ---- YouTube: hero cropped at 16:9 (no stretching) on the left, Lance's face inset on the right, text bottom-left
H = HERO.crop((0, 520, 1080, 520 + 608)).resize((1280, 720))
H = band(H, 430, 720, 0, 230)
li = circle(LANCE, (90, 380, 990, 1280), 300); H.alpha_composite(li, (950, 60))
mi = circle(MUD, (60, 560, 1020, 1520), 230, YEL); H.alpha_composite(mi, (1000, 420))
d = ImageDraw.Draw(H)
s = '"4X4" DAW?'; text(d, (470, 560), s, fit(s, 130, 860), YEL)
s = 'KALAWANG ANG UMAKYAT!'; text(d, (470, 665), s, fit(s, 80, 880), WHITE, stroke=7)
H.convert('RGB').save('out/thumbnail_youtube.jpg', quality=92)
print('out/thumbnail_vertical.jpg out/thumbnail_youtube.jpg')
