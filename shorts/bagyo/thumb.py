# Thumbnails for "Ako ang Bagyo": out/thumbnail_vertical.jpg (1080x1920) and out/thumbnail_youtube.jpg (1280x720), built from rendered frames.
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import math
F = 'fonts/LuckiestGuy-Regular.ttf'
fr = lambda n: ImageEnhance.Color(Image.open(__import__('os').environ.get('TF', 'frames/f%04d.jpg') % n).convert('RGB')).enhance(1.15)
PAO, DANI = fr(int(__import__('os').environ.get('T1', 3840))), fr(int(__import__('os').environ.get('T2', 5300)))
DANI = ImageEnhance.Brightness(DANI).enhance(1.35)
from PIL import ImageFilter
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

def fitbox(img, box, W, H):  # crop box, scale uniformly into W x H with a blurred copy behind (never stretched)
    c = img.crop(box); k = min(W / c.width, H / c.height); c = c.resize((round(c.width * k), round(c.height * k)))
    bg = img.crop(box).resize((W, round(W * (box[3] - box[1]) / (box[2] - box[0])))).crop((0, 0, W, H)).filter(ImageFilter.GaussianBlur(24))
    bg = ImageEnhance.Brightness(bg).enhance(0.6); bg.paste(c, ((W - c.width) // 2, (H - c.height) // 2)); return bg

# ---- vertical 1080x1920 ----
V = Image.new('RGB', (1080, 1920), INK)
V.paste(fitbox(PAO, (0, 330, 1080, 1210), 1080, 880), (0, 0))
V.paste(fitbox(DANI, (0, 640, 1080, 1520), 1080, 880), (0, 1040))
d = ImageDraw.Draw(V)
d.rectangle([0, 880, 1080, 1040], fill=INK)
t1, t2 = 'NAKITA KO SILANG MAGKASAMA...', 'AKO ANG BAGYO!'
text(d, (540, 922), t1, fit(t1, 96, 1020), (255, 224, 64), stroke=9)
text(d, (540, 1000), t2, fit(t2, 84, 1020), (255, 140, 200), stroke=8)
V.save('out/thumbnail_vertical.jpg', quality=93)

# ---- landscape 1280x720 ----
half = lambda img, box: fitbox(img, box, 640, 720)
L = Image.new('RGB', (1280, 720))
L.paste(half(PAO, (0, 200, 1080, 1415)), (0, 0)); L.paste(half(DANI, (0, 520, 1080, 1735)), (640, 0))
d = ImageDraw.Draw(L)
d.rectangle([632, 0, 648, 720], fill=(255, 255, 255)); d.rectangle([637, 0, 643, 720], fill=INK)
d.rectangle([0, 610, 1280, 720], fill=INK)
text(d, (320, 666), 'SILA', 80, (255, 224, 64), stroke=8); text(d, (960, 666), 'AKO ANG BAGYO', 70, (255, 140, 200), stroke=8)
L.save('out/thumbnail_youtube.jpg', quality=93)
print('ok')
