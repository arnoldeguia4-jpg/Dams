from PIL import Image,ImageDraw,ImageFont,ImageEnhance
im=ImageEnhance.Contrast(Image.open('stills/f/f9000.jpg').convert('RGB')).enhance(1.1)
F=lambda s:ImageFont.truetype('fonts/Nunito-Black.ttf',s)
G=Image.new('L',(1,1920)); [G.putpixel((0,y),int(225*max(0,1-max(0,y-520)/330))) for y in range(1920)]
im.paste(Image.new('RGB',im.size,'#2a1450'),(0,0),G.resize(im.size)); d=ImageDraw.Draw(im)
for y,t,s,c in((120,'Episode 1',64,'#ffe08a'),(270,'KILALA KO PO',138,'white'),(440,'BA KAYO?!',178,'#ffd84a')):
    d.text((547,y+9),t,font=F(s),fill='#120810',anchor='mm',stroke_width=13,stroke_fill='#120810'); d.text((540,y),t,font=F(s),fill=c,anchor='mm',stroke_width=11,stroke_fill='#1c0f1a')
im.save('out/thumbnail_vertical.jpg',quality=90)
