# Thumbnails for "Hindi Ko Siya Kilala": one full-bleed hero frame, hook text on a dark fade,
# a "noon" circle inset with an arrow, and a red ribbon banner. out/thumbnail_vertical.jpg + out/thumbnail_youtube.jpg
import os, math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
F = 'fonts/LuckiestGuy-Regular.ttf'
SRC = os.environ.get('TF', 'frames/f%04d.jpg')
fr = lambda n: ImageEnhance.Color(Image.open(SRC % n).convert('RGB')).enhance(1.0)
INS = tuple(int(v) for v in os.environ.get('TB', '170,640,910,1380').split(','))
HERO, SAD = fr(int(os.environ.get('T1', 5560))), fr(int(os.environ.get('T2', 985)))
INK, YEL, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 34, 52), (255, 255, 255)

def text(d, xy, s, size, fill, anchor='mm', stroke=10):
    f = ImageFont.truetype(F, size)
    d.text((xy[0] + 6, xy[1] + 8), s, font=f, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=INK)
def fit(s, size, maxw):
    while ImageFont.truetype(F, size).getlength(s) > maxw: size -= 2
    return size
def heart(d, cx, cy, r, col):
    d.ellipse([cx - r, cy - r * 0.9, cx, cy + r * 0.1], fill=col); d.ellipse([cx, cy - r * 0.9, cx + r, cy + r * 0.1], fill=col)
    d.polygon([(cx - r * 0.97, cy - r * 0.25), (cx + r * 0.97, cy - r * 0.25), (cx, cy + r * 1.05)], fill=col)
def arrow(d, pts, col=RED, w=18):
    d.line(pts, fill=INK, width=w + 12, joint='curve'); d.line(pts, fill=col, width=w, joint='curve')
    (x0, y0), (x1, y1) = pts[-2], pts[-1]; a = math.atan2(y1 - y0, x1 - x0); L = 56
    d.polygon([(x1 + 16 * math.cos(a), y1 + 16 * math.sin(a)), (x1 - L * math.cos(a - 0.55), y1 - L * math.sin(a - 0.55)), (x1 - L * math.cos(a + 0.55), y1 - L * math.sin(a + 0.55))], fill=col, outline=INK, width=6)
def fade(img, y0, y1, alpha0, alpha1, col=INK):  # vertical dark gradient band
    ov = Image.new('RGBA', img.size, col + (0,)); dd = ImageDraw.Draw(ov)
    for y in range(y0, y1): dd.line([(0, y), (img.width, y)], fill=col + (int(alpha0 + (alpha1 - alpha0) * (y - y0) / max(1, y1 - y0 - 1)),))
    return Image.alpha_composite(img.convert('RGBA'), ov)
def vignette(img, k=0.55):
    W, H = img.size; m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse([-W * 0.25, -H * 0.15, W * 1.25, H * 1.15], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(W // 6)); dark = ImageEnhance.Brightness(img).enhance(k); return Image.composite(img, dark, m)
def circle(img, box, D, ring=YEL):
    c = img.crop(box).resize((D, D)); m = Image.new('L', (D, D), 0); ImageDraw.Draw(m).ellipse([0, 0, D - 1, D - 1], fill=255)
    out = Image.new('RGBA', (D + 28, D + 28), (0, 0, 0, 0)); d = ImageDraw.Draw(out)
    d.ellipse([0, 0, D + 27, D + 27], fill=INK); d.ellipse([6, 6, D + 21, D + 21], fill=ring); out.paste(c, (14, 14), m); return out
def ribbon(d, box, col=RED):
    x0, y0, x1, y1 = box; n = (y1 - y0) // 2
    for s, xe in ((-1, x0), (1, x1)):  # folded tails
        xi = xe - s * 30; d.polygon([(xi, y0 + 22), (xi + s * 100, y0 + 22), (xi + s * 70, (y0 + y1) // 2 + 11), (xi + s * 100, y1 + 22), (xi, y1 + 22)], fill=(150, 18, 32), outline=INK, width=6)
    d.rounded_rectangle(box, 18, fill=col, outline=INK, width=8)

# ---------------- vertical 1080x1920 ----------------
k = 1.12; H = HERO.resize((round(1080 * k), round(1920 * k)), Image.LANCZOS)   # uniform scale, no stretching
V = H.crop((round((H.width - 1080) / 2), 40, round((H.width - 1080) / 2) + 1080, 40 + 1920))
V = vignette(ImageEnhance.Contrast(ImageEnhance.Brightness(V).enhance(1.15)).enhance(1.08), 0.6)
V = fade(V, 0, 560, 235, 0); V = fade(V, 1500, 1920, 0, 215).convert('RGB')
d = ImageDraw.Draw(V)
l1, l2 = os.environ.get('L1', '18 PASKO'), os.environ.get('L2', 'WALANG REGALO?')
text(d, (540, 130), l1, fit(l1, 170, 1000), YEL, stroke=12)
text(d, (540, 290), l2, fit(l2, 120, 1000), WHITE, stroke=10)
IPX, IPY = (int(v) for v in os.environ.get('IP', '700,1080').split(','))
ins = circle(SAD, (INS), 330); V.paste(ins, (IPX, IPY), ins)
text(d, (IPX + 177, IPY + 390), os.environ.get('LI', 'IPON PALA!'), 52, WHITE, stroke=7)
arrow(d, [(IPX + 60, IPY + 270), (IPX - 140, IPY + 380), (IPX - 320, IPY + 440)]) if IPY == 1080 else None
ribbon(d, (120, 1690, 960, 1850))
b = os.environ.get('LB', 'ANG HULING SOBRE SA LATA...')
text(d, (540, 1772), b, fit(b, 92, 780), WHITE, stroke=8)
V.save('out/thumbnail_vertical.jpg', quality=93)

# ---------------- YouTube 1280x720 ----------------
Hs = HERO.crop((0, 300, 1080, 1800))
s = 720 / Hs.height; Hs = Hs.resize((round(Hs.width * s), 720), Image.LANCZOS)
L = Image.new('RGB', (1280, 720), INK); L.paste(ImageEnhance.Brightness(Hs).enhance(1.15), (1280 - Hs.width, 0))
L = vignette(L, 0.7)
ov = Image.new('RGBA', (1280, 720), (0, 0, 0, 0)); dd = ImageDraw.Draw(ov)
for x in range(0, 860): dd.line([(x, 0), (x, 720)], fill=INK + (int(250 * min(1, max(0, (860 - x) / 120))),))
L = Image.alpha_composite(L.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(L)
text(d, (360, 110), l1, fit(l1, 120, 660), YEL, stroke=10)
text(d, (360, 225), l2, fit(l2, 86, 660), WHITE, stroke=9)
ins = circle(SAD, (INS), 230); L.paste(ins, (60, 300), ins)
text(d, (189, 575), os.environ.get('LI', 'IPON PALA!'), 38, WHITE, stroke=6)
arrow(d, [(330, 430), (640, 500), (930, 560)], w=14)
ribbon(d, (120, 605, 800, 700))
text(d, (460, 655), b, fit(b, 70, 620), WHITE, stroke=7)
L.save('out/thumbnail_youtube.jpg', quality=93)
print('ok')
