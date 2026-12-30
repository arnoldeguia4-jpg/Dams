from PIL import Image,ImageDraw,ImageFont,ImageEnhance
im=ImageEnhance.Color(ImageEnhance.Contrast(Image.open('stills/e/f9000.jpg').convert('RGB')).enhance(1.12)).enhance(1.12)
F=lambda s:ImageFont.truetype('fonts/Nunito-Black.ttf',s); d=ImageDraw.Draw(im)
G=Image.new('L',(1,1920)); [G.putpixel((0,y),int(200*max(0,1-max(0,y-360)/200))) for y in range(1920)]
im.paste(Image.new('RGB',im.size,'#1c3a8a'),(0,0),G.resize(im.size))
for y,t,s,c in((160,'SHE THINKS',118,'white'),(320,"IT'S A BOX",176,'#ffd84a')):
    d.text((547,y+9),t,font=F(s),fill='#120810',anchor='mm',stroke_width=14,stroke_fill='#120810'); d.text((540,y),t,font=F(s),fill=c,anchor='mm',stroke_width=11,stroke_fill='#1c0f1a')
im.save('out/thumbnail_vertical.jpg',quality=90)
