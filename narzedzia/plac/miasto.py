# Wypieczone podłoże miasta A2: kamienie (Voronoi w płaszczyźnie ziemi), rynek w kręgach, dróżki pod progi, błoto, kałuże, cienie styku.
# python3 miasto.py miasto.json wyjscie(bez rozszerzenia)
import sys, json, math, random, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from scipy.spatial import Voronoi
D=json.load(open(sys.argv[1])); OUT=sys.argv[2]; random.seed(11)
ISO=.58; X0,Y0,X1,Y1=640,1180,4800,3700; SK=.7; SS=2; K=SK*SS
w,h=int((X1-X0)*K),int((Y1-Y0)*K); w-=w%SS; h-=h%SS
P=lambda x,y,dy=0:((x-X0)*K,(y+dy-Y0)*K)
new=lambda m='L',c=0: Image.new(m,(w,h),c)
blur=lambda m,r:m.resize((w//4,h//4),Image.BILINEAR).filter(ImageFilter.GaussianBlur(r*K/4)).resize((w,h),Image.BILINEAR)
def szum(s,seed):
    r=np.random.default_rng(seed).random((max(2,int(h/s)),max(2,int(w/s)))); return np.asarray(Image.fromarray((r*255).astype(np.uint8)).resize((w,h),Image.BICUBIC))
O=(D['ogien']['x'],D['ogien']['y']); RX=430
B=D['bruk']; tr=[([(p['x'],p['y']) for p in a],B['szerAlei'],1) for a in B['aleje']]+[([(p['x'],p['y']) for p in d['pkt']],B['szerDrozki'],0) for d in B['drozki']]
def gladka(L,r=60):  # zaokrąglone załamania
    if len(L)<3: return L
    o=[L[0]]
    for a,b,c in zip(L,L[1:],L[2:]):
        for t0,(p,q) in ((1,(b,a)),(0,(b,c))): pass
        da,dc=math.dist(a,b),math.dist(b,c); ra,rc=min(r,da*.45)/max(da,1),min(r,dc*.45)/max(dc,1)
        A=(b[0]+(a[0]-b[0])*ra,b[1]+(a[1]-b[1])*ra); C=(b[0]+(c[0]-b[0])*rc,b[1]+(c[1]-b[1])*rc)
        for i in range(7): t=i/6; o.append(((1-t)**2*A[0]+2*t*(1-t)*b[0]+t*t*C[0],(1-t)**2*A[1]+2*t*(1-t)*b[1]+t*t*C[1]))
    return o+[L[-1]]
G=lambda x,y:(x,y/ISO)
pts=[];rodz=[]   # punkty w płaszczyźnie ziemi, rodzaj: 2 rynek, 1 aleja, 0 dróżka, -1 duch
siatka={}
duchy=[]
def dodaj(x,y,r,odst,teraz=0):
    if r<0 and not teraz: duchy.append((x,y)); return
    k=(int(x//40),int(y//40))
    for i in range(-2,3):
        for j in range(-2,3):
            for q in siatka.get((k[0]+i,k[1]+j),()):
                if math.dist((x,y),q)<odst: return
    siatka.setdefault(k,[]).append((x,y)); pts.append((x,y)); rodz.append(r)
ox,oy=G(*O)
# rynek: kręgi wokół ogniska
r=30; nr=0
while r<RX+60:
    n=max(5,round(2*math.pi*r/(40+7*(nr%2)))); f=random.random()
    for i in range(n):
        a=(i+f+random.uniform(-.13,.13))/n*2*math.pi; rr=r+random.uniform(-4,4); lim=RX+16*math.sin(3*a+1)+10*math.sin(7*a)
        dodaj(ox+rr*math.cos(a),oy+rr*math.sin(a),2 if rr<lim else -1,17)
    r+=32+random.uniform(-3,3); nr+=1
for L,sz,gl in tr:
    L=[G(*p) for p in gladka(L)]; dl=sum(math.dist(a,b) for a,b in zip(L,L[1:])); s=0; krok=33 if gl else 30; pol=sz/2*(1.12 if gl else 1.3); nr=0
    while s<dl:
        t=s; 
        for a,b in zip(L,L[1:]):
            d=math.dist(a,b)
            if t<=d and d>0: break
            t-=d
        ux,uy=(b[0]-a[0])/max(d,1e-6),(b[1]-a[1])/max(d,1e-6); cx,cy=a[0]+ux*t,a[1]+uy*t; po=pol*(1+.12*math.sin(s/71)+.07*math.sin(s/23)); st=39 if gl else 35
        q=-po-2*st+(nr%2)*st/2
        while q<po+2*st:
            dodaj(cx-uy*q+random.uniform(-6,6)+ux*random.uniform(-5,5),cy+ux*q+uy*random.uniform(-5,5)+random.uniform(-5,5),(1 if gl else 0) if abs(q)<po else -1,21); q+=st*random.uniform(.85,1.15)
        s+=krok; nr+=1
for x,y in duchy: dodaj(x,y,-1,31,1)
print('kamieni',len(pts))
V=Voronoi(np.array(pts)); kam=[]
for i,p in enumerate(pts):
    if rodz[i]<0: continue
    R=V.regions[V.point_region[i]]
    if -1 in R or len(R)<4: continue
    W=[tuple(V.vertices[j]) for j in R]
    if max(math.dist(q,p) for q in W)>62: continue
    cx=sum(q[0] for q in W)/len(W); cy=sum(q[1] for q in W)/len(W); W.sort(key=lambda q:math.atan2(q[1]-cy,q[0]-cx))
    kam.append((cy,cx,[(cx+(q[0]-cx)*.9+0,cy+(q[1]-cy)*.9) for q in W],rodz[i]))
sas=set()
kam.sort(key=lambda k:k[0])
BAZA=np.array([106,107,101.])
kol=lambda f,c=0:tuple(int(max(0,min(255,v))) for v in BAZA*f+np.array([c,c*.35,-c]))+(255,)
def okragly(W,cx,cy):  # ścięte rogi
    o=[]
    for a,b,c in zip(W[-1:]+W[:-1],W,W[1:]+W[:1]): o+= [(b[0]+(a[0]-b[0])*.24,b[1]+(a[1]-b[1])*.24),(b[0]+(c[0]-b[0])*.24,b[1]+(c[1]-b[1])*.24)]
    return o
bz=szum(170,5).astype(np.float32)/255; 
img=new('RGBA'); d=ImageDraw.Draw(img); maska=new(); dm=ImageDraw.Draw(maska); GR=6
def kamien(cx,cy,W,f,peka=.12):
    W=okragly(W,cx,cy); S=[P(x,y*ISO) for x,y in W]; c=P(cx,cy*ISO); bok=[(x,y+GR*K) for x,y in S]
    d.polygon(bok,fill=(24,24,22,255)); d.line(bok+bok[:1],fill=(14,14,13,255),width=3)
    for (a,b) in zip(S,S[1:]+S[:1]):
        if b[0]<a[0]: d.polygon([a,b,(b[0],b[1]+GR*K),(a[0],a[1]+GR*K)],fill=kol(f*.5))
    ff=f*random.uniform(.84,1.13); cc=random.uniform(-6,5); d.polygon(S,fill=kol(ff,cc)); m=len(S)
    I=[(c[0]+(x-c[0])*.8,c[1]+(y-c[1])*.8) for x,y in S]
    for i in range(m):
        a,b,ia,ib=S[i],S[(i+1)%m],I[i],I[(i+1)%m]; nx,ny=(a[0]+b[0])/2-c[0],(a[1]+b[1])/2-c[1]; t=1+.27*math.tanh(-(nx*.5+ny)/12); d.polygon([a,b,ib,ia],fill=kol(ff*t,cc))
    d.line(S+S[:1],fill=(19,20,18,255),width=3)
    if random.random()<peka: a,b=random.sample(S,2); q=((a[0]+b[0])/2+random.uniform(-8,8),(a[1]+b[1])/2+random.uniform(-5,5)); d.line([a,q,b],fill=(26,26,24,255),width=2)
    dm.polygon(S,fill=255)
for cy,cx,W,r in kam:
    x,y=P(cx,cy*ISO); 
    if not(0<=x<w and 0<=y<h): continue
    v=bz[int(y),int(x)]; 
    if random.random()<(.22 if v<.28 else .03)*(1 if r!=2 else .35): continue     # wyrwy
    kamien(cx,cy,W,{2:1.03,1:.97,0:.95}[r])
siec=np.asarray(blur(maska,34)).astype(np.float32)/255
# luźne kamienie przy brzegach
los=random.Random(3)
for _ in range(2600):
    k=los.choice(kam); a=los.uniform(0,6.28); q=los.uniform(20,95); x,y=k[1]+q*math.cos(a),k[0]+q*math.sin(a); X,Y=P(x,y*ISO)
    if not(0<=X<w and 0<=Y<h) or siec[int(Y),int(X)]>.42 or los.random()<.55: continue
    n=los.randint(5,7); rr=los.uniform(5,14); kamien(x,y,[(x+rr*los.uniform(.7,1.1)*math.cos(i/n*6.283),y+rr*los.uniform(.7,1.1)*math.sin(i/n*6.283)) for i in range(n)],.8,0)
# --- warstwy pod spodem
n1=szum(60,21).astype(np.float32)/255; n2=szum(18,22).astype(np.float32)/255; nz=n1*.6+n2*.4
out=np.zeros((h,w,4),np.float32)
def nad(rgb,a):
    a=np.clip(a,0,1)[...,None]; c=rgb if isinstance(rgb,np.ndarray) else np.array(rgb,np.float32); A=out[...,3:].copy(); na=a+A*(1-a); out[...,:3]=(c*a+out[...,:3]*A*(1-a))/np.maximum(na,1e-4); out[...,3:]=na
pod=np.asarray(blur(maska,30)).astype(np.float32)/255
wR=np.clip(((np.mgrid[0:h,0:w][1]/K+X0-2720)/1900),-1,1)
rm=new(); ImageDraw.Draw(rm).polygon([P(*q) for q in [(820,2440),(2720,1338),(4620,2440),(2720,3542)]],fill=255); rb=np.asarray(blur(rm,30)).astype(np.float32)/255
nad((40,38,30),rb*np.clip((szum(210,31)/255.-.42)*3,0,1)*(.3+nz*.5))                    # wydeptane place na podwórkach
nad((37,31,23),np.clip(pod*1.9*(.45+nz*.95),0,.9))                                         # błoto pod brukiem i na brzegach
dom=new(); dd=ImageDraw.Draw(dom)
for q in D['domy']: dd.polygon([P(p['x'],p['y']) for p in q['w']],fill=255)
db=np.asarray(blur(dom,42)).astype(np.float32)/255; nad((38,33,25),np.clip(db*2.0*(.35+nz*.95),0,.85))
mur=new(); dd=ImageDraw.Draw(mur)
for q in D['mury']:
    for W in q['w']: dd.polygon([P(p['x'],p['y']) for p in W],fill=255)
mb=np.asarray(blur(mur,38)).astype(np.float32)/255; nad((31,28,22),np.clip(mb*2.2*(.35+nz*.9),0,.85))
def plaski(im):
    a=np.asarray(im).astype(np.float32); nad(a[...,:3],a[...,3]/255)
cienb=np.asarray(blur(maska,5)).astype(np.float32)/255; nad((8,8,7),np.roll(cienb,int(7*K),0)*.6)
plaski(img)
# --- mokre: koleiny w głównych alejach i kałuże
kl=new(); dk=ImageDraw.Draw(kl)
for L,sz,gl in tr:
    if not gl: continue
    for o in (-24,24):
        L2=gladka(L); dk.line([P(x+o*.35,y+o*.62) for x,y in L2],fill=255,width=int(11*K),joint='curve')
out[...,:3]*=1-(np.asarray(blur(kl,5)).astype(np.float32)/255*np.clip(nz*1.5-.25,0,1)*.5)[...,None]
ka=new(); dk=ImageDraw.Draw(ka)
for _ in range(20):
    k=los.choice(kam); x,y=k[1]+los.uniform(-40,40),k[0]*ISO+los.uniform(-20,20)
    if math.hypot(x-O[0],(y-O[1])/ISO)<330: continue
    rx=los.uniform(26,62); f=[los.uniform(.65,1.15) for _ in range(9)]
    dk.polygon([P(x+rx*f[i]*math.cos(i/9*6.283),y+rx*.5*f[i]*math.sin(i/9*6.283)) for i in range(9)],fill=255)
kb=np.asarray(blur(ka,7)).astype(np.float32)/255; wm=np.clip((kb-.42)*7,0,1)
brz=np.clip((kb-.25)*5,0,1)*(1-wm); out[...,:3]*=(1-brz*.45)[...,None]
yy=np.mgrid[0:h,0:w][0].astype(np.float32); nieb=.5+.5*np.sin(yy/37+n1*9)
woda=np.stack([24+nieb*24,27+nieb*27,28+nieb*29],-1); nad(woda,wm*.78*np.minimum(1,out[...,3]*1.4))
# --- cienie styku: domy, mury
for m,r,a in ((dom,13,.85),(mur,12,.8)):
    q=np.asarray(blur(m,r)).astype(np.float32)/255; nad((6,6,5),np.clip(q*1.5,0,1)*a*.75)
# --- faktura, mech
zi=szum(5,41).astype(np.float32)/255; pl=(szum(190,42).astype(np.float32)*.6+szum(70,43)*.4)/255
out[...,:3]*=(1+(zi-.5)*.34+(pl-.5)*.5)[...,None]
lum=out[...,:3].mean(-1); mech=np.clip((szum(110,51)/255.*.6+szum(26,52)/255.*.4-.52)*4,0,1)*np.clip((70-lum)/55,.1,1)*.75
out[...,:3]=out[...,:3]*(1-mech[...,None])+np.array([50,58,30.])*(.5+lum[...,None]/130)*mech[...,None]
yy,xx=np.mgrid[0:h,0:w]; kr=np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy))/K; out[...,3]*=np.clip(kr/60,0,1)
out[...,3]*=255; o=Image.fromarray(np.clip(out,0,255).astype(np.uint8)).resize((w//SS,h//SS),Image.LANCZOS)
o.save(OUT+'.webp',quality=84,method=4); b=Image.new('RGB',o.size,(33,36,27)); b.paste(o,(0,0),o); b.save(OUT+'_pod.png'); print(o.size)
