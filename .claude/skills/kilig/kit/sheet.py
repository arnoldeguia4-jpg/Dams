# python3 sheet.py -> work/sheet.jpg : every scene image of work/scenes.json in a numbered grid (review before assembling)
import json
from PIL import Image, ImageDraw, ImageFont
S = json.load(open('work/scenes.json'))['scenes']; cols = 5; w, h = 270, 480; rows = (len(S) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * (h + 40)), (20, 16, 22)); d = ImageDraw.Draw(sheet)
F = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf', 22)
for i, s in enumerate(S):
    im = Image.open(s['img']).convert('RGB'); k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)))
    im = im.crop(((im.width - w) // 2, (im.height - h) // 2, (im.width - w) // 2 + w, (im.height - h) // 2 + h))
    x, y = i % cols * w, i // cols * (h + 40); sheet.paste(im, (x, y))
    d.text((x + 8, y + h + 8), f"{i + 1}. {s['start']:.1f}s {s.get('move', 'in')}/{s.get('trans', 'dissolve')}", font=F, fill=(240, 230, 240))
sheet.save('work/sheet.jpg', quality=88); print(f'{len(S)} scenes -> work/sheet.jpg')
