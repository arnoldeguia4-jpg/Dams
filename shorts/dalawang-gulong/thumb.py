# Thumbnails for "Maling Send": out/thumbnail_vertical.jpg (1080x1920) and out/thumbnail_youtube.jpg (1280x720), built from rendered frames.
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import math
F = 'fonts/LuckiestGuy-Regular.ttf'
fr = lambda n: ImageEnhance.Color(Image.open('frames/f%04d.jpg' % n).convert('RGB')).enhance(1.15)
SCR, DAN, BEA = fr(7420), fr(7142), fr(7590)
INK = (20, 14, 24)
def text(d, xy, s, size, fill, anchor='mm', stroke=12):
    f = ImageFont.truetype(F, size)
    d.text((xy[0] + 7, xy[1] + 9), s, font=f, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=INK)
def fit(s, size, maxw):
    while ImageFont.truetype(F, size).getlength(s) > maxw: size -= 4
    return size
def arrow(d, pts, col=(232, 48, 44), w=22):
    d.line(pts, fill=INK, width=w + 14, joint='curve'); d.line(pts, fill=col, width=w, joint='curve')
    (x0, y0), (x1, y1) = pts[-2], pts[-1]; a = math.atan2(y1 - y0, x1 - x0); L = 62
    d.polygon([(x1 + 18 * math.cos(a), y1 + 18 * math.sin(a)), (x1 - L * math.cos(a - 0.55), y1 - L * math.sin(a - 0.55)), (x1 - L * math.cos(a + 0.55), y1 - L * math.sin(a + 0.55))], fill=col, outline=INK, width=7)
def split(W, H, left, right, slant=120):
    out = right.resize((W, H)); m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(0, 0), (W // 2 + slant, 0), (W // 2 - slant, H), (0, H)], fill=255)
    out.paste(left.resize((W, H)), (0, 0), m); d = ImageDraw.Draw(out); d.line([(W // 2 + slant, 0), (W // 2 - slant, H)], fill=(255, 255, 255), width=16); d.line([(W // 2 + slant, 0), (W // 2 - slant, H)], fill=INK, width=6); return out

# ---- vertical 1080x1920 ----
SCR = fr(7352)
V = Image.new('RGB', (1080, 1920))
V.paste(SCR.crop((0, 300, 1080, 1060)), (0, 0))
bot = Image.new('RGB', (1080, 1160)); bot.paste(BEA.crop((100, 330, 760, 1490)), (420, 0))
m = Image.new('L', (1080, 1160), 0); ImageDraw.Draw(m).polygon([(0, 0), (660, 0), (420, 1160), (0, 1160)], fill=255)
bot.paste(DAN.crop((200, 760, 1080, 1920)), (0, 0), m.crop((0, 0, 880, 1160)))
db = ImageDraw.Draw(bot); db.line([(660, 0), (420, 1160)], fill=(255, 255, 255), width=16); db.line([(660, 0), (420, 1160)], fill=INK, width=6)
V.paste(bot, (0, 760))
d = ImageDraw.Draw(V)
d.rectangle([0, 700, 1080, 880], fill=INK)
text(d, (540, 120), 'MALING SEND', fit('MALING SEND', 170, 1000), (255, 224, 64))
text(d, (540, 795), 'INILABAS SA MISMONG KASAL!', fit('INILABAS SA MISMONG KASAL!', 110, 1030), (255, 70, 80), stroke=9)
V.save('out/thumbnail_vertical.jpg', quality=93)

# ---- landscape 1280x720 ----
def half(img, box): return img.crop(box).resize((640, 720))
L = split(1280, 720, Image.new('RGB', (1280, 720)), Image.new('RGB', (1280, 720)), slant=0)
L = Image.new('RGB', (1280, 720))
L.paste(half(DAN, (150, 1010, 790, 1730)), (0, 0)); L.paste(half(BEA, (110, 420, 750, 1140)), (640, 0))
d = ImageDraw.Draw(L)
d.rectangle([632, 0, 648, 720], fill=(255, 255, 255)); d.rectangle([637, 0, 643, 720], fill=INK)
text(d, (640, 85), 'MALING SEND', 128, (255, 224, 64), stroke=11)
d.rectangle([0, 600, 1280, 720], fill=INK)
text(d, (640, 662), 'INILABAS SA MISMONG KASAL!', fit('INILABAS SA MISMONG KASAL!', 92, 1230), (255, 70, 80), stroke=8)
L.save('out/thumbnail_youtube.jpg', quality=93)
print('ok')
