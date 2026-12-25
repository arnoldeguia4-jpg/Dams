from PIL import Image, ImageDraw, ImageFont
im = Image.open('stills/th/f1330.jpg').convert('RGB'); d = ImageDraw.Draw(im)
def t(y, s, z, c):
    f = ImageFont.truetype('web/LuckiestGuy-Regular.ttf', z); x = (1080 - d.textlength(s, font=f)) / 2
    d.text((x + 9, y + 10), s, font=f, fill='#120f18', stroke_width=15, stroke_fill='#120f18'); d.text((x, y), s, font=f, fill=c, stroke_width=11, stroke_fill='#120f18')
t(110, 'HALF YOUR SIZE', 128, 'white'); t(1520, 'EVERY DAY', 190, '#ffd21f')
im.save('out/thumbnail_shorts.jpg', quality=90)
