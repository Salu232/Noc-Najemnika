from PIL import Image, ImageDraw, ImageChops
im=Image.open('taras.png')
def tnij(x0,x1,ga,gb,nazwa):
    m=Image.new('L',(im.width*2,im.height*2),0); d=lambda x:460+.598*x+3
    ImageDraw.Draw(m).polygon([(2*x,2*y) for x,y in [(x0,ga),(x1,gb),(x1,d(x1)),(x0,d(x0))]],fill=255); m=m.resize(im.size,Image.LANCZOS)
    o=im.copy(); o.putalpha(ImageChops.multiply(m,im.getchannel('A'))); bb=o.getchannel('A').getbbox(); o=o.crop((x0,bb[1],x1,bb[3])); o.save(nazwa); print(nazwa,o.size,'dol lewy',d(x0)-bb[1],'prawy',d(x1)-bb[1]); return o
a=tnij(858,1078,804,924,'taras-murek.png'); b=tnij(45,120,326,367,'taras-murek-krotki.png')
B=Image.new('RGB',(1000,820),(70,20,70)); 
for o,x in ((a,0),(b,680)): z=o.resize((o.width*3,o.height*3)); B.paste(z,(x,0),z)
B.save('m.png')
