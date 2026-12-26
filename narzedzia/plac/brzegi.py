# v774 (Sal, 26.12: „widać te wtopienia”, „wszystko wtopione mgłą psuje klimat”): twarde, poszarpane brzegi obrazów lokacji Kurhanu zamiast rozmycia.
# Brzeg idzie po kamieniach i źdźbłach (jasność rysunku decyduje, co wystaje), kolor przy brzegu schodzi do koloru ziemi gry, a woda, w którą wpływa strumień, zostaje miękka.
# python3 brzegi.py <dane.json: str, odn, jez, wz> <katalog wejścia> <katalog wyjścia> id…
import sys, json, numpy as np, cv2
from PIL import Image
D=json.load(open(sys.argv[1])); WE,WY=sys.argv[2:4]; W={w['id']:w for w in D['wz']}
ZIEMIA=np.array([62,62,49.])   # kolor ziemi gry w skali obrazów (RGB), zmierzony na zrzutach dziesięciu lokacji
MGLA={'kopiec':(3.4,330),'cmentarz':(4.6,220),'grobowiec':(2.4,150)}   # id: próg gładkości, jak głęboko
CHMURY={'wisielec':.85,'cmentarz':.6,'kopiec':.7,'menhiry':.4}   # ile malowanej mgły zdjąć ze środka
st=lambda p,q,v:(lambda k:k*k*(3-2*k))(np.clip((v-p)/(q-p),0,1)); G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def brzeg(id):
    w=W[id]; a=np.asarray(Image.open(f'{WE}/wz-{id}.webp').convert('RGBA')).astype(np.float32); H,Sz=a.shape[:2]; r=np.random.default_rng(774)
    szum=lambda s:cv2.resize(r.random((int(H/s)+3,int(Sz/s)+3)).astype(np.float32),(Sz,H),interpolation=cv2.INTER_CUBIC)-.5
    rgb=a[...,:3]; al=a[...,3]/255; P=lambda q:[int(round((q[0]-w['x'])/w['kx'])),int(round((q[1]-w['y'])/w['ky']))]
    woda=np.zeros((H,Sz),np.uint8)
    cv2.polylines(woda,[np.int32([P(q) for q in D['str']])],False,255,int(230/w['kx']))
    for o in D['odn']: cv2.polylines(woda,[np.int32([P(q) for q in o['pkt']])],False,255,int((2*o['p']+70)/w['kx'])) if o['pkt'] else 0
    if D['jez']: cv2.fillPoly(woda,[np.int32([P(q) for q in D['jez']])],255)
    woda=G(woda.astype(np.float32)/255,14)
    lum=rgb@np.float32([.3,.59,.11]); L=G(lum,1); sr=G(L*al,14)/np.maximum(G(al,14),.05); od=np.sqrt(G((L-sr)**2*al,14)/np.maximum(G(al,14),.05)); h=np.clip((L-sr)/np.maximum(od,5)*.28,-.5,.5)
    # malowana mgła przy samym brzegu (gładka plama bez kresek, połączona z zewnętrzem) odchodzi cała, żeby nie została z twardą krawędzią
    if id in MGLA:
        gl,zas=MGLA[id]; det=np.sqrt(G((L-G(L,5))**2,9)); ziarno=(al<.5); pas=cv2.distanceTransform((~ziarno).astype(np.uint8),cv2.DIST_L2,5)<zas
        kand=(((det<gl)&pas)|ziarno).astype(np.uint8); kand=cv2.morphologyEx(kand,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); _,lb,_,_=cv2.connectedComponentsWithStats(kand); zew=np.isin(lb,np.unique(lb[ziarno&(kand>0)]))&(kand>0)
        al=np.minimum(al,1-G(zew.astype(np.float32),5)*(1-woda))
    pol=G(al,2); d=pol+(h*.55+szum(46)*.42+szum(17)*.22)*st(1.0,.9,pol); tw=st(.56,.66,d)*(al>.12)
    # odcięte okruchy przy brzegu znikają
    n,lb,s,_=cv2.connectedComponentsWithStats((tw>.5).astype(np.uint8)); maly=np.isin(lb,1+np.where(s[1:,4]<260)[0]); tw[maly&(lb>0)]=0
    n,lb,s,_=cv2.connectedComponentsWithStats((tw<=.5).astype(np.uint8)); maly=np.isin(lb,1+np.where(s[1:,4]<160)[0])&(al>.3); tw[maly]=1
    tw=G(tw,.7); odl=cv2.distanceTransform((tw>.5).astype(np.uint8),cv2.DIST_L2,5); bl=np.exp(-(odl/95)**1.5)[...,None]
    wa=np.maximum(al,.02)[...,None]; nis=np.dstack([G(rgb[...,i]*al,38)/np.maximum(G(al,38),.05) for i in range(3)]); m=np.clip(ZIEMIA/np.maximum(nis,8),.5,1.35); 
    if id in CHMURY:   # jasne, szare, gładkie plamy w środku: kolor schodzi do ziemi, rysunek pod spodem dostaje kontrast
        nl=nis.mean(2); sat=(nis.max(2)-nis.min(2))/np.maximum(nl,1); c=CHMURY[id]*G(st(62,84,nl)*st(.42,.26,sat),9)[...,None]; mc=np.clip(ZIEMIA*1.12/np.maximum(nis,8),.45,1); szcz=rgb-np.dstack([G(rgb[...,i],9) for i in range(3)])
        rgb=rgb*(1+(mc-1)*c)+szcz*c*.9; nis=nis*(1+(mc-1)*c); m=np.clip(ZIEMIA/np.maximum(nis,8),.5,1.35)
    R=rgb*(1+(m-1)*bl*.9)
    R*=(1-.45*np.exp(-(odl/2.2)**2))[...,None]   # cienka ciemna kreska na samym brzegu, jak kontur tuszem
    k=woda[...,None]; A=tw*(1-woda)+al*woda; R=R*(1-k)+rgb*k; return np.dstack([R,A*255]).clip(0,255).round().astype(np.uint8),a
for id in sys.argv[4:]:
    b,a=brzeg(id); Image.fromarray(b).save(f'{WY}/wz-{id}.webp',quality=92,alpha_quality=100,method=4); print(id,'miękkie przed',round(float(((a[...,3]>12)&(a[...,3]<243)).mean()),3),'po',round(float(((b[...,3]>12)&(b[...,3]<243)).mean()),3))
