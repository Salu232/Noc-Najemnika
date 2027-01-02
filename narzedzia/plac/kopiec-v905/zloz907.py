# v907: płotek i drewniany pniak stoją PRZED skałą z halabardą (jak w oryginale Sala), resztki starej halabardy za skałą zdjęte, cień pod właściwą skałą
import sys; sys.argv=['x']
import numpy as np,cv2,json
from PIL import Image
import cien907 as c
from r1 import bl,H,W
p45=lambda L:[(560+x/4.5,960+y/4.5) for x,y in L]
def pole(LL,bl_=.5):
    m=np.zeros((H*4,W*4),np.uint8) if False else None
    x0,y0,w,h=540,930,240,220; m=np.zeros((h*8,w*8),np.uint8)
    for L in LL: cv2.fillPoly(m,[np.round(np.array([((x-x0)*8,(y-y0)*8) for x,y in L])).astype(np.int32)],255)
    a=np.zeros((H,W),np.float32); a[y0:y0+h,x0:x0+w]=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)/255.; return a
# 1. stara halabarda z oryginału (wystawała zza skały Atiego): tło skały
ost=pole([p45([(748,-92),(770,-92),(752,60),(750,95),(770,90),(786,64),(806,90),(796,172),(730,266),(700,262),(690,300),(660,300),(676,212),(630,230),(610,182),(618,128),(668,54),(690,70),(688,108),(704,118),(716,60)])])
m8=cv2.dilate((ost>.1).astype(np.uint8),np.ones((3,3),np.uint8)); k=np.clip(c.K,0,255).astype(np.uint8); t=cv2.inpaint(k,m8,4,cv2.INPAINT_TELEA).astype(np.float32)
rz=np.random.default_rng(7).standard_normal((H,W)).astype(np.float32); t+=((bl(rz,.9)*5+bl(rz,3)*16))[...,None]   # ziarno malunku
mm=bl(m8.astype(np.float32),.8)[...,None]; c.K=c.K*(1-mm)+t*mm
# 2. płotek (dwa prawe słupki, trzy żerdzie) i pniak przed skałą
PL=pole([p45(L) for L in ([(386,128),(400,172),(401,245),(403,498),(378,498),(373,240),(373,172)],[(454,143),(468,190),(472,240),(476,330),(474,508),(450,508),(451,330),(442,240),(444,188)],
 [(380,292),(440,300),(499,304),(498,323),(440,318),(380,312)],[(380,335),(440,338),(478,343),(478,358),(440,354),(380,350)],[(335,400),(400,420),(488,437),(488,455),(400,438),(335,421)],
 [(347,514),(366,500),(400,494),(450,495),(480,508),(485,526),(487,640),(420,655),(384,662),(352,626)])])
d=c.d; X,Y,kx,ky=c.X,c.Y,c.kx,c.ky
if __name__=='__main__':
    im=c.zloz(c.nowe()); Image.fromarray(im).save('plyta8.png')
    A=np.asarray(Image.open('atlas.png')); kto=np.load('kto.npy'); P=json.load(open('paski.json')); RK=sorted([p for p in P if p[3]==196],key=lambda p:p[4])
    K=np.clip(c.K,0,255).astype(np.uint8); nowe=[]; 
    for i,p in enumerate(RK):
        u=round((p[4]-X)/kx); v=round((RK[i+1][4]-X)/kx) if i+1<len(RK) else u+p[2]
        if i==0: u0=u
        q=PL[:,u:v]; ys=np.where(q.max(1)>.03)[0]
        if len(ys): a,b=ys[0],ys[-1]+1; nowe.append((u,a,np.dstack([K[a:b,u:v],(q[a:b]*255).astype(np.uint8)]),p[6]+.4))
    # kawałek lewego kamienia, który prześwitywał między słupkami płotka nad pniakiem, schodzi (drzewce zostają: są niżej i dalej w prawo)
    A=A.copy(); p=RK[0]; u=round((p[4]-X)/kx); t0=round((p[5]-Y)/ky)+81; wy=A[p[1]:p[1]+p[3],p[0]:p[0]+p[2]]; wy[max(0,1025-t0):1106-t0,:662-u]=0
    h=max(q[2].shape[0] for q in nowe)+2; E=np.zeros((h,A.shape[1],4),np.uint8); x=0; nP=list(P)
    for u,a,t,z in nowe: E[2:2+t.shape[0],x:x+t.shape[1]]=t; nP.append([x,A.shape[0]+2,t.shape[1],t.shape[0],round(X+u*kx,1),round(Y+(a-81)*ky,1),round(z,1)]); x+=t.shape[1]+2
    nP.sort(key=lambda p:p[6]); A2=np.vstack([A,E]); Image.fromarray(A2).save('atlas7.png'); np.save('kto7.npy',np.vstack([kto,np.zeros((h,A.shape[1]),bool)])); json.dump(nP,open('paski7.json','w')); print(len(P),len(nP),A2.shape,[q[3] for q in nowe],[p[4] for p in RK])
    g=Image.new('RGBA',(W,H-81),(62,62,42,255)); g.alpha_composite(Image.fromarray(im)); b=g.copy(); at=Image.fromarray(A2)
    for p in nP: b.alpha_composite(at.crop((p[0],p[1],p[0]+p[2],p[1]+p[3])),(max(0,round((p[4]-X)/kx)),max(0,round((p[5]-Y)/ky))))
    bx=(560,850,740,1060); f=lambda q:q.convert('RGB').crop(bx).resize((900,1050),3).point(lambda v:int(255*(v/255)**.7))
    o=Image.new('RGB',(1810,1050)); o.paste(f(g),(0,0)); o.paste(f(b),(910,0)); o.save('/tmp/pop/pl.jpg',quality=90)
