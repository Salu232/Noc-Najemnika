import numpy as np,cv2
from PIL import Image
from r1 import bl,H,W,mp,xx,yy
import rzeczy
d=np.load('runy.npz'); R,Z=d['R'],d['Z']; K=np.asarray(Image.open('r3.png').convert('RGB')).astype(np.float32)/255
b=(slice(632,1143),slice(914,1619))
def warstwa(M,szer,tekst):
    rd=np.clip(bl(M,.55)*1.35,0,1)[...,None]; h1=np.clip(bl(M,3.2)*1.5,0,1)[...,None]; h2=np.clip(bl(M,13)*szer,0,1)[...,None]
    c=rd*np.array([232,196,255])+h1*(1-rd)*np.array([150,58,214])+h2*(1-rd)*np.array([86,34,138])*(.55+1.1*K.mean(2,keepdims=True)*2)
    return c+tekst
def zapisz(c,n):
    c=np.clip(c[b],0,255); a=c.max(2); im=np.dstack([np.where(a[...,None]>1,c/np.maximum(a,1)[...,None]*255,0),a]).astype(np.uint8); Image.fromarray(im).save(n)
sw=np.exp(-(((xx-1270)/190)**2+((yy-930)/105)**2)**1.3)[...,None]*K*np.array([150,62,214])*.95
kam=rzeczy.maska('kamien')[...,None]
zapisz(warstwa(R,2.2,sw)*(1-kam*.999)+warstwa(Z,3.,0)*0,'runa6.png')
dol=np.clip((yy-800)/160,0,1)[...,None]; zapisz((warstwa(Z,3.,0)+K*np.array([120,48,176])*dol*.8)*kam,'runak6.png')
p=Image.open('/tmp/v904/grafika/kurhan/wz-kopiec-plyta.webp').convert('RGBA'); q=np.asarray(p).astype(np.float32); h,w=q.shape[:2]
# dół płyty bez rozpływania: kamień odbity z części pełnej, przy ziemi ciemny styk
pe=166; c=q[...,:3].copy(); c[pe:]=np.roll(c[118:118+h-pe],37,1); al=q[...,3].copy(); al[115:]=np.maximum(al[115:],al[112:115].mean(0)[None])
xs=np.arange(w); dolna=np.interp(xs+1563,[1572,1613,1656],[742,761,776])-592; od=dolna[None]-np.arange(h)[:,None]; c*=np.clip(.35+od/16,.35,1)[...,None]; g=c.mean(2,keepdims=True); c=(c*.45+g*.55)*np.array([1.03,1.0,.88])*.86   # mniej niebieska, w barwie głazów
bok=np.clip(.45+(np.arange(w)-9)/13,.45,1)[None]*np.clip(.55+(93-np.arange(w))/12,.55,1)[None]; gor=np.clip(.35+(np.arange(h)[:,None]-np.interp(xs,[11,104],[4,35])[None])/30,.35,1); c*=(bok*gor)[...,None]
Image.fromarray(np.dstack([c,al]).clip(0,255).astype(np.uint8)).save('plyta6.png')
def war(n):
    im=np.asarray(Image.open(n).convert('RGBA')).astype(float); return im[...,:3]*im[...,3:]/255
G='/tmp/v904/grafika/kurhan/wz-kopiec-'; t=K[b]*255*.4; o=np.hstack([t+(war(G+'runa.webp')+war(G+'runak.webp'))*.85,t+(war('runa6.png')+war('runak6.png'))*.85]); i=Image.fromarray(o.clip(0,255).astype(np.uint8)); k=Image.new('RGB',(i.width,i.height+400)); k.paste(i,(0,0)); pp=Image.open('plyta6.png').resize((216,388)); k.paste(pp,(0,512),pp); k.save('t1.jpg',quality=90)
