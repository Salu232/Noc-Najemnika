# ryc.py <plik> <id>: rycina z bialego tla na sam tusz z przezroczystoscia, 2,3:1, 900 px
import sys; from PIL import Image; import numpy as np
f,i=sys.argv[1:3]; im=Image.open(f).convert('RGB'); L=np.asarray(im.convert('L')).astype(float)
ys,xs=np.where(L<200); x0,x1=np.percentile(xs,[.1,99.9]); y0,y1=np.percentile(ys,[.1,99.9])
w=x1-x0; h=y1-y0; m=.03*w; x0-=m;x1+=m;y0-=m;y1+=m; w=x1-x0;h=y1-y0; R=2.3
if w/h>R: d=(w/R-h)/2; y0-=d;y1+=d
else: d=(h*R-w)/2; x0-=d;x1+=d
c=Image.new('RGB',im.size,'white'); b=tuple(int(v) for v in (x0,y0,x1,y1))
W,H=b[2]-b[0],b[3]-b[1]; t=Image.new('RGB',(W,H),'white'); t.paste(im,(-b[0],-b[1])); t=t.resize((900,round(900/R)),Image.LANCZOS)
a=np.asarray(t).astype(float); l=a.mean(2); al=np.clip((250-l)/(250-45),0,1); k=np.zeros((*l.shape,4),np.uint8)
k[...,0]=52;k[...,1]=30;k[...,2]=18;k[...,3]=(al*255).astype(np.uint8)
Image.fromarray(k).save(f'grafika/ryciny/{i}.webp',quality=82,method=6)
