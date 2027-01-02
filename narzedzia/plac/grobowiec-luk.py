# v774 (Sal, 26.12: mur arkad przy Grobowcu urywa się w powietrzu): druga arkada zachodniego muru dobudowana z pierwszej, mur kończy się na słupie.
# python3 grobowiec-luk.py <wz-grobowiec-zaslony.webp> <kurhan-wzorce.js> <wynik.webp> <wynik.js> [podgląd.png]
import sys, json, numpy as np, cv2
from PIL import Image
ZR,JS,WY,JW=sys.argv[1:5]; s=open(JS,encoding='utf8').read(); i0=s.index('{"id":"grobowiec"'); w,dl=json.JSONDecoder().raw_decode(s[i0:]); z=np.asarray(Image.open(ZR).convert('RGBA')).copy()
BX,BY=120,480; Wd,Ht=600,650; D=1.5; P=w['paski']; poz=lambda p:(round((p[4]-w['x'])/w['kx'])-BX,round((p[5]-w['y'])/w['ky'])-BY)
sc=np.zeros((Ht,Wd,4),np.float32)
def naloz(d,t,X,Y):
    h,v=t.shape[:2]; x0,y0,x1,y1=max(0,X),max(0,Y),min(Wd,X+v),min(Ht,Y+h)
    if x1<=x0 or y1<=y0: return
    q=t[y0-Y:y1-Y,x0-X:x1-X].astype(np.float32); a=q[...,3:]/255; b=d[y0:y1,x0:x1]; o=a+b[...,3:]/255*(1-a); b[...,:3]=(q[...,:3]*a+b[...,:3]*b[...,3:]/255*(1-a))/np.maximum(o,1e-3); b[...,3:]=o*255
for p in P[108:120]: naloz(sc,z[p[1]:p[1]+p[3],p[0]:p[0]+p[2]],*poz(p))
pol=lambda L,r=.6:cv2.GaussianBlur(cv2.fillPoly(np.zeros((Ht,Wd),np.uint8),[np.int32(np.round(np.array(L,float)/D*16))],255,cv2.LINE_AA,4),(0,0),r).astype(np.float32)/255
gora=lambda x:290+(x-55)*.324   # górna krawędź muru w podglądzie
DX,DY,K=205,60,.17
def kopia(maska,dx,dy,k):
    zr=sc.copy(); zr[...,3]*=maska; zr[...,:3]*=zr[...,3:]/255; yy,xx=np.mgrid[0:Ht,0:Wd].astype(np.float32); X=xx*D-dx; g=gora(X); Y=(yy*D-dy-g)/(1+k)+g; r=cv2.remap(zr,X/D,Y/D,cv2.INTER_CUBIC,borderValue=0); r[...,3]=r[...,3].clip(0,255); r[...,:3]=(r[...,:3]/np.maximum(r[...,3:]/255,1e-3)).clip(0,255); return r
luk=pol([(150,285),(312,335),(312,436),(284,441),(290,470),(296,514),(224,514),(214,484),(198,450),(176,424),(156,411),(137,407),(124,408),(108,416),(97,438),(95,456),(68,452),(70,428),(84,402),(104,386),(126,378),(150,386)])
kon=pol([(371,370),(430,390),(430,480),(371,466)])
n=np.zeros_like(sc); naloz(n,kopia(pol([(226,412),(286,434),(277,480),(289,513),(246,513),(238,470)]),40,14,0),0,0); naloz(n,kopia(pol([(226,412),(286,434),(277,470),(250,480),(238,470)]),78,24,0),0,0); n[...,3]*=1-pol([(301,540),(306,508),(314,494),(328,484),(341,478),(356,484),(372,492),(380,540)]); naloz(n,kopia(kon,107,33,.04),0,0); L=kopia(luk,DX,DY,K); L[...,3]*=1-pol([(480,380),(700,380),(700,600),(516,600),(516,520),(480,512)]); naloz(n,L,0,0)
# stary, wiszący koniec muru znika z pasków
for p in P[108:120]:
    X,Y=poz(p); m=pol([(362,360),(440,380),(440,486),(362,466)])
    for y in range(max(0,Y),min(Ht,Y+p[3])):
        a,b=max(0,X),min(Wd,X+p[2])
        if b>a: z[p[1]+y-Y,p[0]+a-X:p[0]+b-X,3]=(z[p[1]+y-Y,p[0]+a-X:p[0]+b-X,3]*(1-m[y,a:b])).astype(np.uint8)
y0,y1=245,350; H0=z.shape[0]; dod=np.zeros((y1-y0+4,z.shape[1],4),np.uint8); nowe=[]; ax=0
for a,b,zz in ((180,211,5796.5),(211,243,5800),(243,275,5813),(275,307,5829.1),(307,339,5834.2),(339,372,5834.2)):
    t=n[y0:y1,a:b+1]; dod[2:2+y1-y0,ax:ax+b+1-a]=t.clip(0,255).round().astype(np.uint8); nowe.append([ax,H0+2,b+1-a,y1-y0,round(w['x']+(a+BX)*w['kx'],1),round(w['y']+(y0+BY)*w['ky'],1),zz]+P[116][7:]); ax+=b+5-a
z=np.vstack([z,dod]); Image.fromarray(z).save(WY,quality=92,alpha_quality=100,method=5)
w['paski']=P+nowe; open(JW,'w',encoding='utf8',newline='').write(s[:i0]+json.dumps(w,separators=(',',':'),ensure_ascii=False)+s[i0+dl:]); print('paski',len(P),'->',len(w['paski']),z.shape)
if len(sys.argv)>5:
    o=np.zeros((Ht,Wd,4),np.float32); o[...,:]=(48,50,42,255)
    for p in sorted(P[89:120]+nowe,key=lambda p:p[6]): naloz(o,z[p[1]:p[1]+p[3],p[0]:p[0]+p[2]],*poz(p))
    Image.fromarray(o[...,:3].clip(0,255).astype(np.uint8)).crop((0,120,400,600)).resize((1200,1440),3).save(sys.argv[5])
