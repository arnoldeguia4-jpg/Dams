from PIL import Image,ImageDraw,ImageFont,ImageEnhance
im=ImageEnhance.Contrast(Image.open('stills/th/f9000.jpg').convert('RGB')).enhance(1.1)
F=lambda s:ImageFont.truetype('fonts/Nunito-Black.ttf',s)
d=ImageDraw.Draw(im)
for y,t,s,c in((150,'SINISINGIL AKO',108,'white'),(300,'NG NANAY KO?!',118,'#ffd84a')):
    d.text((547,y+9),t,font=F(s),fill='#120810',anchor='mm',stroke_width=14,stroke_fill='#120810'); d.text((540,y),t,font=F(s),fill=c,anchor='mm',stroke_width=12,stroke_fill='#1c0f1a')
im.save('out/thumbnail_vertical.jpg',quality=90)
