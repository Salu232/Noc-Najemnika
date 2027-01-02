import numpy as np
from PIL import Image,ImageFilter,ImageOps
r=Image.open('/home/user/noc/grafika/rekwizyty.webp').convert('RGBA').crop((630,1524,895,1733))
r=ImageOps.mirror(r); r=r.convert('RGBa').resize((265*3,209*3),Image.LANCZOS)
r=r.rotate(20,Image.BICUBIC,expand=True).convert('RGBA')   # z ok. 38 st. na ok. 18 st.
a=np.asarray(r).astype(float)
# cienkie gałęzie precz: otwarcie morfologiczne maski
m=Image.fromarray((a[...,3]>110).astype('uint8')*255)
o=m.filter(ImageFilter.MinFilter(25)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.6))
a[...,3]=np.minimum(a[...,3],np.asarray(o).astype(float))
ys,xs=np.where(a[...,3]>40);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];H,W=a.shape[:2];print(W,H)
yy,xx=np.mgrid[0:H,0:W]
# światło ognia od lewej-dołu, chłodny cień z prawej
rgb=a[...,:3]*np.array([.80,.80,.74]); u=np.clip(1-xx/W/0.75,0,1)
# dolna krawędź pnia w każdej kolumnie -> błoto i cień własny
mk=a[...,3]>80; bot=np.where(mk.any(0),H-1-np.argmax(mk[::-1],axis=0),0); top=np.where(mk.any(0),np.argmax(mk,axis=0),0)
k=np.ones(61)/61; bs=np.convolve(np.pad(bot,30,mode='edge'),k,'valid'); q=np.clip((yy-top[None])/np.maximum(1,(bot-top))[None],0,1)
rgb*= (1.05-.45*q**2)[...,None]
rgb+= (u*np.clip(.35+q,0,1)*(rgb.mean(2)/110))[...,None]*np.array([46,22,4])
d=np.clip((yy-(bs[None]-34))/30,0,1)*(.6+.4*np.sin(xx/9.)*np.sin(xx/23.))
bl=np.array([44,38,28.]); d=np.clip(d,0,1)[...,None]; rgb=rgb*(1-.75*d)+bl*.75*d
a[...,:3]=np.clip(rgb,0,255); a[...,3]*=1-.55*np.clip((yy-(bs[None]-10))/12,0,1)
P=60;out=Image.new('RGBA',(W+2*P,H+2*P)); sh=Image.new('L',out.size,0); s=Image.fromarray((mk*255).astype('uint8')); sh.paste(s,(P+6,P+16)); 
# cień tylko przy ziemi
sa=np.asarray(sh.filter(ImageFilter.GaussianBlur(15))).astype(float)*.8
cz=np.zeros(sa.shape+(4,));cz[...,:3]=(12,11,9);cz[...,3]=sa
out=Image.fromarray(cz.astype('uint8'));L=Image.new('RGBA',out.size);L.paste(Image.fromarray(a.astype('uint8')),(P,P));out=Image.alpha_composite(out,L)
out=out.resize((out.width//2,out.height//2),Image.LANCZOS);print(out.size);out.save('/home/user/noc/grafika/bagno/kloda-ognisko.webp',quality=90,method=6)
