# python3 thumb.py img/thumb.png "SHE WAITED 10 YEARS" "...FOR THE WRONG MAN?"
#   -> out/thumbnail_vertical.jpg (1080x1920, Shorts) + out/thumbnail_youtube.jpg (1280x720)
# Line 1 white (the setup), line 2 pink (the emotional payoff). A soft heart sits beside line 2. Text stays off faces:
# vertical puts text top + bottom over dark gradients; landscape puts the image right and the text left.
import sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
F = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
src = Image.open(sys.argv[1]).convert('RGB'); L1 = sys.argv[2].upper(); L2 = sys.argv[3].upper()
PINK = (255, 120, 170)
def cover(im, w, h):
    k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    return im.crop(((im.width - w) // 2, (im.height - h) // 2, (im.width - w) // 2 + w, (im.height - h) // 2 + h))
def fit(d, s, maxw, size):
    while size > 40 and d.textlength(s, font=ImageFont.truetype(F, size)) > maxw: size -= 4
    return ImageFont.truetype(F, size)
def text(d, xy, s, f, fill, anchor='mm'):
    d.text((xy[0] + 6, xy[1] + 8), s, font=f, fill=(0, 0, 0), anchor=anchor, stroke_width=12, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=10, stroke_fill=(30, 10, 25))
def heart(d, cx, cy, r, col=PINK):
    pts = [(cx + r * 16 * math.sin(t) ** 3 / 16, cy - r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16)
           for t in [i / 60 * 2 * math.pi for i in range(60)]]
    d.polygon(pts, fill=col, outline=(30, 10, 25), width=6)
def lines(d, s, maxw, size):  # -> (lines, one shared font): split in 2 balanced lines if one doesn't fit at a readable size
    if fit(d, s, maxw, size).size >= size * 0.75 or ' ' not in s: ls = [s]
    else:
        w = s.split(); k = min(range(1, len(w)), key=lambda k: abs(len(' '.join(w[:k])) - len(' '.join(w[k:])))); ls = [' '.join(w[:k]), ' '.join(w[k:])]
    return ls, min((fit(d, x, maxw, size) for x in ls), key=lambda f: f.size)
src = ImageEnhance.Contrast(ImageEnhance.Color(src).enhance(1.12)).enhance(1.06)
# ---- vertical ----
V = cover(src, 1080, 1920); g = Image.new('L', (1, 1920))
for y in range(1920): g.putpixel((0, y), int(190 * max(0, 1 - y / 560) + 200 * max(0, (y - 1380) / 540)))
V.paste(Image.new('RGB', V.size, (14, 6, 14)), (0, 0), g.resize(V.size)); d = ImageDraw.Draw(V)
y = 170; ls1, f = lines(d, L1, 960, 120)
for s in ls1: text(d, (540, y), s, f, (255, 255, 255)); y += f.size + 24
ls2, f = lines(d, L2, 900, 130); y = 1810 - (len(ls2) - 1) * (f.size + 20)
for s in ls2: text(d, (540, y), s, f, PINK); y += f.size + 20
heart(d, 960, 1500, 70)
V.save('out/thumbnail_vertical.jpg', quality=90)
# ---- landscape ----
bg = ImageEnhance.Brightness(cover(src, 1280, 720).filter(ImageFilter.GaussianBlur(16))).enhance(0.45)
fg = cover(src, 560, 720); m = Image.new('L', (560, 1)); [m.putpixel((x, 0), min(255, int(255 * x / 140))) for x in range(560)]
bg.paste(fg, (720, 0), m.resize((560, 720)))  # soft left edge
d = ImageDraw.Draw(bg); ls1, f1 = lines(d, L1, 660, 92); ls2, f2 = lines(d, L2, 660, 104)
y = 360 - (len(ls1) * (f1.size + 18) + 30 + len(ls2) * (f2.size + 18)) / 2 + f1.size / 2
for s in ls1: text(d, (40, y), s, f1, (255, 255, 255), 'lm'); y += f1.size + 18
y += 30
for s in ls2: text(d, (40, y), s, f2, PINK, 'lm'); y += f2.size + 18
heart(d, 650, 640, 46)
bg.save('out/thumbnail_youtube.jpg', quality=90)
print('-> out/thumbnail_vertical.jpg, out/thumbnail_youtube.jpg')
