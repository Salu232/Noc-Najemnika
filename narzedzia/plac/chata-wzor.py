# Wzory do Gemini (Sal, 26.12: „w tej chacie niby rozwalone a pusto i tak samo ściany równe”): Samotna Chata z zewnątrz i w środku, w jednym kadrze, na zielonym tle.
# python3 chata-wzor.py <katalog wyniku>     kadr w obrazie wz-chata: x 344–1766, y 0–800, powiększony do 2688 × 1512
import sys, json, numpy as np, cv2
from PIL import Image
s=open('gra/rozdzialy/kurhan-wzorce.js',encoding='utf8').read(); w=json.JSONDecoder().raw_decode(s[s.index('{"id":"chata"'):])[0]
z=Image.open('grafika/kurhan/wz-chata-zaslony.webp').convert('RGBA'); b=Image.open('grafika/kurhan/wz-chata.webp').convert('RGBA'); K=(344,0,1766,800); Z=(0,177,64,255)
def zapisz(warstwa,n):
    a=np.asarray(warstwa.crop(K)).astype(np.float32); a[...,:3]*=a[...,3:]/255; a=cv2.resize(a,(2688,1512),interpolation=cv2.INTER_CUBIC).clip(0,255); al=a[...,3:]/255; Image.fromarray((a[...,:3]+np.float32(Z[:3])*(1-al)).clip(0,255).astype(np.uint8)).save(f'{sys.argv[1]}/{n}.png')
o=Image.new('RGBA',b.size)
for p in w['paski'][:25]:
    if p[3]<150: continue
    t=Image.new('RGBA',b.size); t.paste(z.crop((p[0],p[1],p[0]+p[2],p[1]+p[3])),(round((p[4]-w['x'])/w['kx']),round((p[5]-w['y'])/w['ky']))); o.alpha_composite(t)
zapisz(o,'1_z_zewnatrz_teraz')
P=[(1305,145),(1370,28),(1392,28),(1392,10),(1442,12),(1442,48),(1622,106),(1694,185),(1674,198),(1674,274),(1632,302),(1592,328),(1545,356),(1500,334),(1365,272),(1322,247),(1320,165)]
m=np.zeros((b.height,b.width),np.uint8); cv2.fillPoly(m,[np.int32([((x*1.062-1062)*2,y*2.124) for x,y in P])],255); a=np.asarray(b).copy(); a[...,3]=np.minimum(a[...,3],m); zapisz(Image.fromarray(a),'2_w_srodku_teraz')
