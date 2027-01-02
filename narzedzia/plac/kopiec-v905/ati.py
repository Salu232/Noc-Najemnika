import json,numpy as np
from PIL import Image
d=json.load(open('/home/user/kop/stare.json')); at=Image.open('/tmp/v904/grafika/kurhan/wz-kopiec-zaslony5.webp').convert('RGBA')
def warstwa(rzad,W=2688,H=1582):
    im=Image.new('RGBA',(W,H))
    for p in d['paski']:
        if p[1] in rzad: 
            t=Image.new('RGBA',(W,H)); im.paste(at.crop((p[0],p[1],p[0]+p[2],p[1]+p[3])),(round((p[4]-d['x'])/d['kx']),round((p[5]-d['y'])/d['ky'])+81))
    return im
if __name__=='__main__':
    print(sorted({p[1] for p in d['paski']}))
    b=Image.open('r2.png').convert('RGBA'); f=warstwa((950,)); c=b.copy(); c.alpha_composite(f); g=Image.new('RGBA',b.size,(150,60,60,255)); g.alpha_composite(f)
    o=Image.new('RGB',(1500,1000)); o.paste(c.convert('RGB').crop((500,1230,1250,1540)).resize((1500,620)),(0,0)); o.paste(g.convert('RGB').crop((640,1300,1120,1500)).resize((900,375)),(0,622)); o.point(lambda v:int(255*(v/255)**.75)).save('t1.jpg',quality=92)
