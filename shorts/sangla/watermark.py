"""python3 watermark.py [out.png] -> transparent 1080x1920 PNG: faint "This video is owned by Dams Studio"
running up the right edge (rotated), away from faces and the middle of the frame.
finish.sh overlays it on every video (WATERMARK=0 to skip)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1080, 1920
TEXT = os.environ.get('WM_TEXT', 'This video is owned by Dams Studio')
ALPHA = float(os.environ.get('WM_ALPHA', '0.32'))   # faint
out = sys.argv[1] if len(sys.argv) > 1 else 'out/watermark.png'
font = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts/LuckiestGuy-Regular.ttf'), 34)

l, t, r, b = font.getbbox(TEXT)
tw, th = r - l + 16, b - t + 16
strip = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
sh = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
ImageDraw.Draw(sh).text((8 - l, 8 - t), TEXT, font=font, fill=(0, 0, 0, int(255 * ALPHA * 0.9)))
strip.alpha_composite(sh.filter(ImageFilter.GaussianBlur(3)))   # soft shadow so it reads on light and dark
ImageDraw.Draw(strip).text((8 - l, 8 - t), TEXT, font=font, fill=(255, 255, 255, int(255 * ALPHA)))
strip = strip.rotate(90, expand=True)                            # reads bottom -> top

img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
img.alpha_composite(strip, (W - strip.width - 14, (H - strip.height) // 2 + 260))  # right edge, a bit below middle
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
img.save(out)
print(out)
