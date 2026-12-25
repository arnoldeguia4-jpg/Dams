from PIL import Image, ImageDraw, ImageFont
im = Image.open('frames_v/f1408.jpg').convert('RGB'); d = ImageDraw.Draw(im)
def t(y, s, z, c):
    f = ImageFont.truetype('web/LuckiestGuy-Regular.ttf', z); x = (1080 - d.textlength(s, font=f)) / 2
    d.text((x + 9, y + 10), s, font=f, fill='#120f18', stroke_width=15, stroke_fill='#120f18'); d.text((x, y), s, font=f, fill=c, stroke_width=11, stroke_fill='#120f18')
t(150, '1% STRONGER', 145, 'white'); t(310, 'EVERY DAY', 145, 'white'); t(1500, 'x20,959', 215, '#ffd21f')
im.save('out/thumbnail_shorts.jpg', quality=90)
