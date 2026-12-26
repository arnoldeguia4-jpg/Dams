from PIL import Image,ImageDraw,ImageFont,ImageEnhance
im=ImageEnhance.Contrast(Image.open('stills/e/f9000.jpg').convert('RGB')).enhance(1.08)
F=lambda s:ImageFont.truetype('fonts/Nunito-Black.ttf',s)
def txt(I,xy,t,s,c,a='mm'):
    d=ImageDraw.Draw(I); d.text((xy[0]+7,xy[1]+9),t,font=F(s),fill='#120810',anchor=a,stroke_width=14,stroke_fill='#120810'); d.text(xy,t,font=F(s),fill=c,anchor=a,stroke_width=12,stroke_fill='#1c0f1a')
def arrow(I,p,q):
    import math; d=ImageDraw.Draw(I); a=math.atan2(q[1]-p[1],q[0]-p[0])
    for w,c,e in((44,'#1c0f1a',14),(24,'#ff3040',0)):
        b=(q[0]-50*math.cos(a),q[1]-50*math.sin(a)); d.line([p,b],fill=c,width=w); h=78+e*1.6; t=(q[0]+e*math.cos(a),q[1]+e*math.sin(a)); d.polygon([t]+[(t[0]-h*math.cos(a+k),t[1]-h*math.sin(a+k)) for k in(.6,-.6)],fill=c)
v=im.copy(); txt(v,(540,190),'SINO ANG',150,'white'); txt(v,(540,350),'NASA LOOB?',142,'#ffd84a'); arrow(v,(420,470),(690,810)); v.save('out/thumbnail_vertical.jpg',quality=90)
w,h=im.size; c=im.crop((0,500,1080,1108+0)).resize((1280,720)); c.save('out/thumbnail_youtube.jpg',quality=90)
