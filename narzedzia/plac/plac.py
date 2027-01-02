# Wypieczone podłoże dziedzińca A3: płyty w osiach izo, pierścień wyniesiony nad teren, stopnie w dół, aleja, przetarcia i mech.
import numpy as np, random, math, json
from PIL import Image, ImageDraw, ImageFilter, ImageChops
random.seed(7); rng=np.random.default_rng(7)
C=math.sqrt(.5); ISO=.58
W,E,N,NT=700,640,400,400          # brzegi pierścienia: zach., wsch., płd., ściana tarasu
E0,E1,N0=552,484,304              # górna krawędź stopni: zach., wsch., płd.
T,R,ILE=30,15,3                   # stopień: szerokość, wysokość, ile
AW,AL=150,860; WYN=15             # aleja: pół szerokości, koniec; wyniesienie placu nad teren
SK=0.8; SS=2; K=SK*SS
def q(e,n): return ((e+n)*C,(e-n)*C*ISO)
pts=[q(-W,NT),q(E,NT),q(-W,-N),q(E,-N),q(-AW,-AL),q(AW,-AL)]
X0=min(p[0] for p in pts)-90; Y0=min(p[1] for p in pts)-60; X1=max(p[0] for p in pts)+90; Y1=max(p[1] for p in pts)+90
w,h=int((X1-X0)*K),int((Y1-Y0)*K); w-=w%SS; h-=h%SS
def P(e,n,dy=0): x,y=q(e,n); return ((x-X0)*K,(y+dy-Y0)*K)
new=lambda m='RGBA',c=0: Image.new(m,(w,h),c)
def mask(poly): m=new('L'); ImageDraw.Draw(m).polygon(poly,fill=255); return m
szum=lambda s,seed: (lambda r: np.asarray(Image.fromarray((r*255).astype(np.uint8)).resize((w,h),Image.BICUBIC)).astype(np.float32)/255)(np.random.default_rng(seed).random((max(2,h//s),max(2,w//s))))
BAZA=np.array([104,106,94.])
def kol(f,cie=0): 
    c=BAZA*f+np.array([cie,cie*.3,-cie]); return tuple(int(max(0,min(255,v))) for v in c)+(255,)
def plyta(d,pol,f,rel=1,pek=.35):   # malowana płyta: wypełnienie, jasna krawędź od NW, ciemna od SE, kontur tuszem, pęknięcia
    c=kol(f*random.uniform(.9,1.1),random.uniform(-3,3)); d.polygon(pol,fill=c)
    cx=sum(p[0] for p in pol)/len(pol); cy=sum(p[1] for p in pol)/len(pol); m=len(pol)
    ins=[(cx+(x-cx)*.93,cy+(y-cy)*.93) for x,y in pol]
    for i in range(m):
        a,b=pol[i],pol[(i+1)%m]; ia,ib=ins[i],ins[(i+1)%m]; nx,ny=(a[0]+b[0])/2-cx,(a[1]+b[1])/2-cy
        s=-(nx*.55+ny*1.0); t=1+.2*rel*math.tanh(s/18)
        d.polygon([a,b,ib,ia],fill=kol(f*t))
    if random.random()<pek:
        i=random.randrange(m); a,b=pol[i],pol[(i+1)%m]; t=random.uniform(.25,.75); x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t
        j=(i+random.choice([1,2,2]))%m; a,b=pol[j],pol[(j+1)%m]; t=random.uniform(.25,.75); X,Y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t
        L=[(x,y)]+[(x+(X-x)*k/4+random.uniform(-7,7),y+(Y-y)*k/4+random.uniform(-4,4)) for k in (1,2,3)]+[(X,Y)]
        d.line([(u,v+2) for u,v in L],fill=kol(f*1.2),width=2); d.line(L,fill=(18,19,17,255),width=3)
    d.line(pol+[pol[0]],fill=(20,21,19,255),width=4,joint='curve')
def bruk(d,e0,e1,n0,n1,dy,f,rzad=62,wzdluz='e',g=2.6,pek=.35,j=3):
    a0,a1,b0,b1=(e0,e1,n0,n1) if wzdluz=='e' else (n0,n1,e0,e1)
    b=b0
    while b<b1-1:
        hh=rzad*random.uniform(.82,1.2); hh=b1-b if b1-b-hh<rzad*.45 else hh; a=a0-random.uniform(0,60)
        while a<a1:
            L=random.choice([.8,1.1,1.4,1.8])*rzad if rzad>40 else random.uniform(58,118); A0,A1=max(a,a0),min(a+L,a1); a+=L
            if A1-A0<9: continue
            J=lambda:random.uniform(-j,j)
            r=[(A0+g+J(),b+g+J()),(A1-g+J(),b+g+J()),(A1-g+J(),b+hh-g+J()),(A0+g+J(),b+hh-g+J())]
            if random.random()<.22:   # ułamany róg
                k=random.randrange(4); p,q1,q2=r[k],r[k-1],r[(k+1)%4]; t=random.uniform(.15,.35)
                r=r[:k]+[(p[0]+(q1[0]-p[0])*t,p[1]+(q1[1]-p[1])*t),(p[0]+(q2[0]-p[0])*t,p[1]+(q2[1]-p[1])*t)]+r[k+1:]
            pol=[P(x,y,dy) if wzdluz=='e' else P(y,x,dy) for x,y in r]; plyta(d,pol,f,1,pek)
        b+=hh
def pas(d,a,b,dy,wys,f,L=66):   # pionowe lico z bloków między punktami (e,n)
    n=max(1,round(math.dist(a,b)/L)); t=0
    ks=[0]+sorted((i+random.uniform(-.25,.25))/n for i in range(1,n))+[1]
    for u,v in zip(ks,ks[1:]):
        p=(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u); r=(a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v)
        A,B=P(*p,dy),P(*r,dy); pol=[A,B,(B[0],B[1]+wys*K),(A[0],A[1]+wys*K)]
        d.polygon(pol,fill=kol(f*random.uniform(.88,1.1))); d.line([(A[0],A[1]+3),(B[0],B[1]+3)],fill=kol(f*1.45),width=3); d.line(pol+[A],fill=(15,16,15,255),width=4)
def wklej(baza,war,m): baza.paste(Image.composite(war,baza,m) if False else war,(0,0),ImageChops.multiply(m,war.getchannel('A')))
def cien(img,m,al): # przyciemnij przez maskę L
    a=np.asarray(img).astype(np.float32); k=1-np.asarray(m).astype(np.float32)/255*al; a[...,:3]*=k[...,None]; return Image.fromarray(a.astype(np.uint8))
ziemia=(38,37,32,255)
# --- aleja (poziom terenu)
al=new(); d=ImageDraw.Draw(al); d.polygon([P(-AW,-N+20),P(AW,-N+20),P(AW,-AL),P(-AW,-AL)],fill=ziemia)
bruk(d,-AW+16,AW-16,-AL,-N+10,0,.92,60,'e')
for s in (-1,1):   # krawężniki alei: bloki 16 szer., 9 wys.
    e=s*(AW-8); n=-AL
    while n<-N:
        L=random.uniform(48,80); m=min(n+L,-N); H=9
        top=[P(e-8,n+1.5,-H),P(e-8,m-1.5,-H),P(e+8,m-1.5,-H),P(e+8,n+1.5,-H)]
        d.polygon([top[3],top[2],(top[2][0],top[2][1]+H*K),(top[3][0],top[3][1]+H*K)],fill=kol(.5)); d.polygon([top[0],top[3],(top[3][0],top[3][1]+H*K),(top[0][0],top[0][1]+H*K)],fill=kol(.62))
        plyta(d,top,1.12,1,.1); n+=L
am=new('L',0); ImageDraw.Draw(am).polygon([P(-AW-12,-N+10),P(AW+12,-N+10),P(AW+12,-AL),P(-AW-12,-AL)],fill=255)
# --- plac (pierścień)
pl=new(); d=ImageDraw.Draw(pl); ob=[P(-W,-N,-WYN),P(-W,NT+40,-WYN),P(E,NT+40,-WYN),P(E,-N,-WYN)]
# lica wyniesienia od SE i SW; przy alei dwa niskie stopnie
pas(d,(E,-N),(E,NT+40),-WYN,WYN,.42); pas(d,(-W,-N),(E,-N),-WYN,WYN,.6)
d.polygon(ob,fill=ziemia)
bruk(d,-W+18,-E0-24,-N+18,NT+40,-WYN,1.0,64,'n'); bruk(d,E1+24,E-18,-N+18,NT+40,-WYN,1.0,64,'n'); bruk(d,-E0-24,E1+24,-N+18,-N0-24,-WYN,1.0,60,'e')
for a,b,wz in [((-W,-W+18),(-N,NT+40),'n'),((E-18,E),(-N,NT+40),'n'),((-W,E),(-N,-N+18),'e')]: bruk(d,a[0],a[1],b[0],b[1],-WYN,1.16,18 if wz=='e' else 18,wz,1.2,.12,1.2)   # krawężnik placu
for a,b,wz in [((-E0-24,-E0),(-N0,NT+40),'n'),((E1,E1+24),(-N0,NT+40),'n'),((-E0-24,E1+24),(-N0-24,-N0),'e')]: bruk(d,a[0],a[1],b[0],b[1],-WYN,1.2,24,wz,1.2,.12,1)   # obrzeże zapadliska
# --- zapadlisko
def otw(i,dy): return [P(-E0+i*T,-N0+i*T,dy),P(-E0+i*T,NT+200,dy),P(E1-i*T,NT+200,dy),P(E1-i*T,-N0+i*T,dy)]
clip=mask(otw(0,-WYN))
for i in range(ILE):
    dy=-WYN+i*R; war=new(); d=ImageDraw.Draw(war)
    pas(d,(-E0+i*T,-N0+i*T),(-E0+i*T,NT+200),dy,R,.42)
    j=i+1; top=dy+R; a,b,c0=-E0+i*T,E1-i*T,-N0+i*T
    d.polygon([(P(a,c0,top)),P(a,NT+200,top),P(b,NT+200,top),P(b,c0,top)],fill=ziemia)
    if j<ILE+1:
        bruk(d,a,a+T,c0,NT+200,top,1.02-.05*i,T,'n',1.2,.2,1.2); bruk(d,b-T,b,c0,NT+200,top,.98-.05*i,T,'n',1.2,.2,1.2); bruk(d,a+T,b-T,c0,c0+T,top,1.0-.05*i,T,'e',1.2,.2,1.2)
    if i==ILE-1: d.polygon([P(a+T,c0+T,top),P(a+T,NT+200,top),P(b-T,NT+200,top),P(b-T,c0+T,top)],fill=ziemia); bruk(d,a+T,b-T,c0+T,NT+200,top,.86,72,'e',2.6,.45)
    wklej(pl,war,clip)
    # cień rzucany przez stopień na następny (od NW) i pod bliższą krawędzią
    m=new('L'); dm=ImageDraw.Draw(m); dm.line([P(a,c0-20,top+4),P(a,NT+200,top+4)],fill=255,width=int(20*K)); m=ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(5*K)),clip); pl=cien(pl,m,.62)
    m=new('L'); dm=ImageDraw.Draw(m); dm.line([P(b,c0,dy),P(b,NT+200,dy)],fill=255,width=int(9*K)); dm.line([P(a,c0,dy),P(b,c0,dy)],fill=255,width=int(9*K)); m=ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(2.2*K)),clip); pl=cien(pl,m,.75)
    if i<ILE-1: clip=ImageChops.multiply(clip,mask(otw(j,top)))
dno=ImageChops.multiply(clip,mask(otw(ILE,-WYN+ILE*R)))
m=new('L'); dm=ImageDraw.Draw(m); D=-WYN+ILE*R; dm.line([P(-E0+ILE*T,-N0,D),P(-E0+ILE*T,NT+200,D)],fill=255,width=int(90*K)); m=ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(26*K)),dno); pl=cien(pl,m,.6)
m=new('L'); dm=ImageDraw.Draw(m); dm.line([P(-W,NT),P(E,NT)],fill=255,width=int(56*K)); m=m.filter(ImageFilter.GaussianBlur(15*K)); pl=cien(pl,m,.7)   # styk ze ścianą tarasu
pm=mask([P(-W,-N),P(-W,-N,-WYN),P(-W,NT,-WYN),P(E,NT,-WYN),P(E,-N,-WYN),P(E,-N)]) ; pm=ImageChops.lighter(pm,mask([P(-W,-N,-WYN),P(-W,NT+20,-WYN),P(E,NT+20,-WYN),P(E,-N,0),P(-W,-N,0)]))
pm=ImageChops.lighter(pm,mask([P(E,-N,-WYN),P(E,NT+20,-WYN),P(E,NT+20,0),P(E,-N,0)]))
# --- stopnie z alei na plac
sch=new(); d=ImageDraw.Draw(sch)
for i,(n,dy) in enumerate([(-N-52,-5),(-N-26,-10)]):
    pas(d,(-AW+16,n),(AW-16,n),dy,6,.6); bruk(d,-AW+16,AW-16,n,n+28,dy,1.1,28,'e',1.2,.15,1)
al.alpha_composite(sch)
# cień placu na terenie i alei
g=new('L'); dg=ImageDraw.Draw(g); dg.line([P(-W,-N,4),P(E,-N,4),P(E,NT,4)],fill=255,width=int(30*K),joint='curve'); g=g.filter(ImageFilter.GaussianBlur(9*K))
al=cien(al,g,.45)
# --- złożenie z postrzępionym brzegiem
nz=szum(46,3)*.55+szum(15,4)*.45
def strzep(m,r,prog=.5):
    b=np.asarray(m.filter(ImageFilter.GaussianBlur(r*K))).astype(np.float32)/255; return np.clip((b+(nz-.5)*.9-prog)*9+.5,0,1)
out=np.zeros((h,w,4),np.float32)
def nad(rgba,a):
    global out; c=np.asarray(rgba).astype(np.float32); a=a[...,None]; A=out[...,3:]; na=a+A*(1-a); out[...,:3]=np.where(na>0,(c[...,:3]*a+out[...,:3]*A*(1-a))/np.maximum(na,1e-4),0); out[...,3:]=na
sk=ImageChops.lighter(pm,am); sk=np.asarray(sk.filter(ImageFilter.GaussianBlur(20*K))).astype(np.float32)/255; nad(new('RGBA',(26,24,19,255)),np.clip(sk*1.25*(.55+nz*.7),0,.82))   # błoto i cień dookoła
nad(new('RGBA',(5,5,5,255)),np.asarray(ImageChops.lighter(g,new('L'))).astype(np.float32)/255*.6)
ama=strzep(am,9,.42)*np.asarray(am).astype(np.float32)/255
E_,N_=None,None
yy,xx=np.mgrid[0:h,0:w].astype(np.float32); u=xx/K+X0; v=(yy/K+Y0)/ISO; ee=(u+v)/2/C; nn=(u-v)/2/C
bl=np.clip(1-np.abs(nn+585)/75,0,1)*(.35+nz*.9); kon=np.clip((nn+AL)/170+(nz-.5)*1.3,0,1); ama*=np.clip(1-bl*.85,0,1)*kon
nad(al,ama)
pma=np.asarray(pm).astype(np.float32)/255; brz=strzep(pm,7,.33); srod=((ee>-W+34)&(ee<E-34)&(nn>-N+34)).astype(np.float32); pma*=np.maximum(brz,srod); nad(pl,pma)
# --- faktura: ziarno malarskie z posadzki tarasu, plamy, mech
ta=np.asarray(Image.open('taras.png').convert('L').crop((470,560,610,660))).astype(np.float32); 
zi=szum(5,11)*.5+szum(3,12)*.5; pl2=szum(150,13)*.6+szum(60,14)*.4
out[...,:3]*=(1+(zi-.5)*.34+(pl2-.5)*.42)[...,None]
lum=out[...,:3].mean(-1); mech=np.clip((szum(90,21)*.6+szum(24,22)*.4-.53)*4,0,1)*np.clip((62-lum)/50,.12,1)*.8
out[...,:3]=out[...,:3]*(1-mech[...,None])+np.array([52,60,30.])*(.5+lum[...,None]/130)*mech[...,None]
out[...,3]*=255; o=Image.fromarray(np.clip(out,0,255).astype(np.uint8)).resize((w//SS,h//SS),Image.LANCZOS)
o.save('plac.png'); o.save('plac.webp',quality=88,method=4); print(o.size,'X0,Y0',X0,Y0,'skala',SK)
json.dump({'x0':X0,'y0':Y0,'sk':SK,'w':o.width,'h':o.height},open('plac.json','w'))
b=Image.new('RGB',o.size,(30,32,24)); b.paste(o,(0,0),o); b.save('plac_pod.png')
