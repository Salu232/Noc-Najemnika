# składa planszę (wz-kopiec6) i paski (wz-kopiec-zaslony6) + podgląd złożenia
import numpy as np,cv2,json
from PIL import Image
from r1 import mp,bl,u8,H,W
import rzeczy; from rzeczy import maska
from ati import warstwa
d=json.load(open('stare.json')); X,Y,kx,ky=d['x'],d['y'],d['kx'],d['ky']
K=np.asarray(Image.open('r3.png').convert('RGB')).astype(np.float32); a=np.load('a3.npy')
ra=bl(np.load('rant.npy').astype(np.float32),.8)[...,None]; K=K*(1-ra)+cv2.erode(K,np.ones((3,3),np.uint8))*ra   # cienkie gałązki i źdźbła bez jasnej obwódki z mgły
# cienie przy ziemi: skały, namiot i płot Atiego oraz pal stoją na ziemi, nie wiszą
sh=np.zeros((H,W),np.float32); yy,xx=np.mgrid[:H,:W].astype(np.float32)
for L,g,m in (([(190,1338),(225,1349),(300,1352),(345,1342),(385,1330)],9,.5),([(108,1256),(180,1280),(260,1262)],8,.4),([(345,1170),(400,1206),(440,1210),(500,1180),(575,1142)],8,.45),([(645,1122),(700,1134),(770,1134),(835,1118)],9,.5),([(962,1265),(1010,1290),(1080,1293),(1150,1290),(1200,1262)],9,.5),([(735,876),(790,886),(850,868)],7,.4),
  ([(672,1478),(712,1480)],7,.5),([(790,1480),(870,1480),(930,1470),(990,1452),(1050,1422),(1094,1392)],8,.5)):
    t=np.zeros((H,W),np.uint8); cv2.polylines(t,[np.array(L,np.int32)],False,255,g,cv2.LINE_AA); sh=np.maximum(sh,bl(t.astype(np.float32)/255,4)*m*1.25)
na=1-(1-a)*(1-sh); c=(K*(a*(1-sh))[...,None]+np.array([13,13,9])*(na-a*(1-sh))[...,None])/np.maximum(na,1e-3)[...,None]
im=np.dstack([np.clip(c,0,255),na*255]).astype(np.uint8); im[im[...,3]<3]=0; im=im[81:]; Image.fromarray(im).save('plyta.png')
# paski
P=[]
def pas(L,t,c,al,zf,szer):
    xs=np.where(al.max(0)>10)[0]; l,r=xs[0],xs[-1]+1; n=max(1,int(round((r-l)/szer))); e=np.linspace(l,r,n+1).round().astype(int)
    for u,v in zip(e[:-1],e[1:]):
        v2=min(r,v+1); ys=np.where(al[:,u:v2].max(1)>10)[0]
        if not len(ys): continue
        q,b=ys[0],ys[-1]+1; P.append((L+u,t+q,np.dstack([c[q:b,u:v2],al[q:b,u:v2]]).clip(0,255).astype(np.uint8),zf(L+(u+v)/2)))
li=lambda q:(lambda x:float(np.interp(x,[p[0] for p in q],[p[1] for p in q])))
RZ={'kamien':(li([(1155,946),(1230,961),(1262,965),(1300,953),(1350,938)]),33),'klodaA':(li([(1658,927),(1706,912),(1738,897),(1770,883),(1802,868),(1846,854)]),32),'pienA':(lambda x:904,999),'kikut':(lambda x:796,999),'klodaB':(li([(1918,815),(1966,852),(1998,882),(2030,895),(2088,916)]),32),'klodaC':(li([(2037,780),(2198,784),(2377,790)]),32),'pienB':(lambda x:858,999),'drzewo':(lambda x:667,999),'glaz':(lambda x:1165,999),'sosna':(lambda x:1363,999),
 'law1':(li([(502,1228),(566,1213),(631,1197)]),33),'law2':(li([(491,1318),(560,1347),(628,1355)]),33),'law3':(li([(744,1353),(790,1360),(884,1313)]),33),'gl1':(lambda x:1509,999),'gl2':(lambda x:1510,999)}
for k,(zf,sz) in RZ.items():
    m=maska(k); m=np.where(m>.03,m,0)
    ys,xs=np.where(m>.03); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    if k in('gl1','gl2'): m=np.maximum(m,0)*np.clip((1500-yy)/10+np.interp(xx[0],np.arange(W),bl(np.random.default_rng(3).standard_normal((1,W)).astype(np.float32),1.5)[0]*1.2)[None],0,1)
    pas(x0,y0,K[y0:y1,x0:x1],(m[y0:y1,x0:x1]*255),zf,sz)
at=Image.open('/tmp/v904/grafika/kurhan/wz-kopiec-zaslony5.webp').convert('RGBA'); ATI=[]
for p in d['paski']:
    if p[1]>=686: ATI.append((p,np.asarray(at.crop((p[0],p[1],p[0]+p[2],p[1]+p[3])))))
Q=[(X+x*kx,Y+(y-81)*ky,im_,Y+(z-81)*ky,0) for x,y,im_,z in P]+[(p[4],p[5],q,p[6],1) for p,q in ATI]
Q.sort(key=lambda p:-p[2].shape[0]); AW=2048; x=y=rz=0; poz=[]
for p in Q:
    h,w=p[2].shape[:2]
    if x+w+2>AW: x=0; y+=rz+2; rz=0
    poz.append((x,y)); x+=w+2; rz=max(rz,h)
A=np.zeros((y+rz,AW,4),np.uint8); paski=[]; kto=np.zeros((y+rz,AW),bool)
for p,(sx,sy) in zip(Q,poz):
    h,w=p[2].shape[:2]; A[sy:sy+h,sx:sx+w]=p[2]; kto[sy:sy+h,sx:sx+w]=p[4]; paski.append([int(sx),int(sy),int(w),int(h)]+[round(float(e),1) for e in (p[0],p[1],p[3])])
paski.sort(key=lambda p:p[6]); Image.fromarray(A).save('atlas.png'); np.save('kto.npy',kto); json.dump(paski,open('paski.json','w')); print(len(paski),A.shape,im.shape)
# podgląd
b=Image.new('RGBA',(W,H-81),(62,62,42,255)); b.alpha_composite(Image.fromarray(im)); Ai=Image.fromarray(A)
for p in paski: b.alpha_composite(Ai.crop((p[0],p[1],p[0]+p[2],p[1]+p[3])),(max(0,round((p[4]-X)/kx)),max(0,round((p[5]-Y)/ky))))
b=b.convert('RGB').point(lambda v:int(255*(v/255)**.85)); b.save('zl.png'); b.crop((40,780,1240,1501)).save('t1.jpg',quality=91)
