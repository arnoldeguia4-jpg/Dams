# Thumbnails for "Luto ni Nanay" Part 1 and Part 2 (vertical 1080x1920 + YouTube 1280x720 each).
# Built from clean rendered frames (x/th, no watermark). Never stretched: crops keep the aspect. Text in its own band, never over a face.
import os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
F = 'fonts/LuckiestGuy-Regular.ttf'
INK, YEL, RED, WHITE = (18, 12, 22), (255, 214, 64), (214, 34, 52), (255, 255, 255)
pop = lambda im: ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(1.2)).enhance(1.08)

def fit(s, size, maxw):
    while ImageFont.truetype(F, size).getlength(s) > maxw: size -= 2
    return size
def text(d, xy, s, size, fill, maxw, anchor='mm', stroke=10):
    size = fit(s, size, maxw); f = ImageFont.truetype(F, size)
    d.text((xy[0] + 6, xy[1] + 8), s, font=f, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=INK)
def circle(src, box, size, ring=YEL):
    c = src.crop(box).resize((size, size)); m = Image.new('L', (size, size), 0); ImageDraw.Draw(m).ellipse([0, 0, size - 1, size - 1], fill=255)
    out = Image.new('RGBA', (size + 28, size + 28), (0, 0, 0, 0)); d = ImageDraw.Draw(out)
    d.ellipse([0, 0, size + 27, size + 27], fill=INK); d.ellipse([6, 6, size + 21, size + 21], fill=ring)
    out.paste(c, (14, 14), m); return out
def badge(d, xy, s, size, bg=RED):
    f = ImageFont.truetype(F, size); l, t, r, b = d.textbbox((0, 0), s, font=f)
    x, y = xy; d.rounded_rectangle((x, y, x + r - l + 48, y + b - t + 32), 18, fill=bg, outline=INK, width=6)
    d.text((x + 24 - l, y + 16 - t), s, font=f, fill=WHITE)

PARTS = [
    dict(n=1, hero='x/th/f4350.jpg', inset='x/th/f4500.jpg', ibox=(120, 380, 900, 1160), l1='LUTO PALA', l2='NI NANAY?!', ring=YEL),
    dict(n=2, hero='x/th/f9300.jpg', inset='x/th/f9600.jpg', ibox=(30, 260, 1050, 1280), l1='HUWAG NINYONG', l2='BUKSAN \'YAN!', ring=RED),
]
for P in PARTS:
    H, I = pop(Image.open(P['hero'])), pop(Image.open(P['inset']))
    # ---- vertical: title band on top, the face pushed down below it, the inset over the torso (bottom right)
    V = Image.new('RGBA', (1080, 1920), INK + (255,)); V.paste(H.crop((0, 120, 1080, 1700)), (0, 340))
    d = ImageDraw.Draw(V)
    text(d, (540, 120), P['l1'], 150, YEL, 1000); text(d, (540, 265), P['l2'], 150, WHITE, 1000)
    V.alpha_composite(circle(I, P['ibox'], 400, P['ring']), (650, 1420))
    badge(d, (40, 1730), f"PART {P['n']}", 110)
    V.convert('RGB').save(f"out/thumb_part{P['n']}_vertical.jpg", quality=92)
    # ---- YouTube: the face on the left (aspect kept), text and inset on the right
    Y = Image.new('RGBA', (1280, 720), INK + (255,))
    hc = H.crop((0, 60, 1080, 1140)).resize((720, 720)); Y.paste(hc, (0, 0))
    d = ImageDraw.Draw(Y)
    text(d, (1000, 95), P['l1'], 74, YEL, 520, stroke=7); text(d, (1000, 185), P['l2'], 74, WHITE, 520, stroke=7)
    Y.alpha_composite(circle(I, P['ibox'], 300, P['ring']), (840, 250))
    badge(d, (740, 600), f"PART {P['n']}", 60)
    Y.convert('RGB').save(f"out/thumb_part{P['n']}_youtube.jpg", quality=92)
    print('thumb part', P['n'])
