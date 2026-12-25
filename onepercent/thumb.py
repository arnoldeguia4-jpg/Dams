from PIL import Image, ImageDraw, ImageFont
im = Image.open('stills/th/f1405.jpg').convert('RGB').crop((0, 140, 1440, 950)).resize((1280, 720), Image.LANCZOS)
d = ImageDraw.Draw(im); F = lambda s: ImageFont.truetype('web/LuckiestGuy-Regular.ttf', s)
def t(xy, s, z, c):
    x, y = xy; d.text((x + 7, y + 8), s, font=F(z), fill='#120f18', stroke_width=12, stroke_fill='#120f18'); d.text(xy, s, font=F(z), fill=c, stroke_width=9, stroke_fill='#120f18')
t((45, 60), '1% STRONGER', 98, 'white'); t((45, 175), 'EVERY DAY', 98, 'white'); t((45, 520), 'x20,959', 150, '#ffd21f')
im.save('out/thumbnail_youtube.jpg', quality=90)
