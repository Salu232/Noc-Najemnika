# v724 (Sal 25.12: „siadanie tyłem wygląda, jakby zapadał się pod ziemię”): przy ognisku bez kłody bohater klęka tyłem do nas z tego samego filmu, co na bliższej kłodzie.
# W filmie prawą stopę zasłaniała kłoda (od klatki 12). Tu dostaje but z klatki 11, dopasowany do cholewy. Wynik: grafika/bohater-kloda-ziemia.webp (ten sam układ klatek).
import numpy as np
from PIL import Image
from scipy import ndimage as nd
G='/home/user/noc/grafika/'; CW,CH=266,343
A=Image.open(G+'bohater-kloda-tyl.webp').convert('RGBA'); N=A.width//CW*(A.height//CH)
kl=lambda n:A.crop((n%8*CW,n//8*CH,n%8*CW+CW,n//8*CH+CH))
Z=np.asarray(kl(11)).astype(float); wz=Z[232:262,158:196]   # cholewa z pierwszą klamrą
def gdzie(F,prog):
    b=(1e9,0,0)
    for dy in range(prog[0],prog[1]):
        for dx in range(-6,24):
            c=F[232+dy:262+dy,158+dx:196+dx]
            if c.shape!=wz.shape: continue
            w=(wz[...,3:]>120); d=(np.abs(c[...,:3]-wz[...,:3])*w).sum()/w.sum()+np.abs(c[...,3:]-wz[...,3:]).mean()*0.6
            if d<b[0]: b=(d,dx,dy)
    return b
O=Image.new('RGBA',A.size); Y,X=np.mgrid[0:CH,0:CW]; stary=(0,0)
for n in range(41):
    im=kl(n)
    if n>=12:
        F=np.asarray(im).astype(float); d,dx,dy=gdzie(F,(max(0,stary[1]-4),min(52,stary[1]+22))) if n<28 else (0,)+stary
        if n>=20: dx,dy=stary          # noga już stoi
        stary=(dx,dy); print(n,round(d),dx,dy,end=' | ')
        but=np.zeros_like(F); m=(Y>=250)&(X>=150)&(X<=206); zr=np.where(m[...,None],Z,0); l,k=nd.label(zr[...,3]>30); zr*=nd.binary_dilation(l==1+int(np.argmax(nd.sum(zr[...,3]>30,l,range(1,k+1)))),iterations=2)[...,None]
        but=nd.shift(zr,(dy,dx,0),order=0)
        F[(Y>=252+dy)&(X>=150+dx)&(X<=235)]=0            # resztka ucięta kłodą
        a=but[...,3:]/255; F[...,:3]=but[...,:3]*a+F[...,:3]*(1-a); F[...,3:]=np.maximum(but[...,3:],F[...,3:]*(1-a)); l,k=nd.label(F[...,3]>30); w=nd.sum(F[...,3]>30,l,range(1,k+1)); F[...,3]*=~np.isin(l,[i+1 for i in range(k) if w[i]<60]); im=Image.fromarray(F.clip(0,255).astype('uint8'))
    O.paste(im,(n%8*CW,n//8*CH))
O.save(G+'bohater-kloda-ziemia.webp',quality=90,method=5)
