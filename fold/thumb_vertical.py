from PIL import Image, ImageDraw, ImageFont
im = Image.open('frames_v/f1318.jpg').convert('RGB'); d = ImageDraw.Draw(im)
def t(y, s, z, c):
    f = ImageFont.truetype('web/LuckiestGuy-Regular.ttf', z); x = (1080 - d.textlength(s, font=f)) / 2
    d.text((x + 9, y + 10), s, font=f, fill='#120f18', stroke_width=15, stroke_fill='#120f18'); d.text((x, y), s, font=f, fill=c, stroke_width=11, stroke_fill='#120f18')
t(1335, '42 FOLDS', 210, '#ffd21f'); t(1575, 'HITS THE MOON', 126, 'white')
im.save('out/thumbnail_shorts.jpg', quality=90)
