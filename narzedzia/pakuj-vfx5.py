import sys,json,numpy as np;sys.path.insert(0,'.');from tlo import tlo;from PIL import Image
U='/mnt/user-data/uploads/sal/';K=U+'gify/KOMPLET VFX WALKI (STYL BERSERK)/'
wej=[('vfx-atak-specjalny',U+'grafika gemini/vfx_atak_specjalny_sheet.jpg',(2,2),None),('vfx-ladowanie',U+'grafika gemini/vfx_ladowanie_ataku_sheet.jpg',(2,2),None),
 ('vfx-ciecie',K+'vfx_ciecie_01.jpg',(5,1),None),('vfx-mocny-atak',K+'vfx_mocny_atak_01.jpg',(6,1),None),
 ('vfx-parowanie',K+'vfx_parowanie_01.jpg',(5,1),None),('vfx-szarza',K+'vfx_szarza_0.jpg',(5,1),None),
 ('vfx-trafienie-krew',K+'vfx_trafienie_krew_01.jpg',(5,1),None),('vfx-wir',K+'vfx_wir_01.jpg',(5,1),None)]
P4=U+'grafika gemini/Paczkę 4 (Obóz, Wędrowiec i Posłanie)/'
wej+=[('oboz-sen',P4+'bohater_sen_sheet.jpg',(4,1),None),('oboz-poslanie',P4+'poslanie_rozkladanie_01.jpg',(5,1),None),('oboz-poslanie-bryla',U+'grafika gemini/poslanie_bryla.jpg',(1,1),['oboz-poslanie-bryla']),
 ('oboz-kociolek',P4+'oboz_kociolek_zar_01.png',(1,1),['oboz-kociolek']),('oboz-pien',P4+'oboz_pien_topor_01.png',(1,1),['oboz-pien']),
 ('oboz-wedrowiec-siedzi',[__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/wk/f%02d.png'%i for i in range(1,7)],(6,1),['oboz-wedrowiec-siedzi'])]
def tusz(path,prog=0.07):   # tusz na jednolitym tle albo szachownicy: alfa z przyciemnienia względem lokalnego tła (dym zostaje półprzezroczysty)
    a=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    smp=np.concatenate([a[:120,:120].reshape(-1,3),a[:120,-120:].reshape(-1,3),a[-120:,:120].reshape(-1,3),a[-120:,-120:].reshape(-1,3)])
    L=smp.mean(1); c0=smp[L<=np.percentile(L,8)].mean(0); c1=smp[L>=np.percentile(L,92)].mean(0)
    v=c1-c0; n=max(np.dot(v,v),1e-3); t=np.clip(((a-c0)@v)/n,0,1); B=c0+t[...,None]*v
    A=np.max(np.maximum((B-a)/np.maximum(B,1),(a-B)/np.maximum(255-B,60)),2)
    A=np.clip((A-prog)/(1-prog),0,1)
    C=np.clip((a-(1-A[...,None])*B)/np.maximum(A[...,None],0.05),0,255)
    return np.dstack([C,A*255]).astype(np.uint8)
def szachownica(path,tol=16):   # postać szara jak szachownica: tło to spójny obszar obu kolorów kratki połączony z brzegiem
    from scipy import ndimage
    a=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    smp=a[:200,:200].reshape(-1,3); L=smp.mean(1); c0=smp[L<=np.percentile(L,10)].mean(0); c1=smp[L>=np.percentile(L,90)].mean(0)
    v=c1-c0; t=((a-c0)@v)/np.dot(v,v); B=c0+np.clip(t,0,1)[...,None]*v
    m=(np.linalg.norm(a-B,axis=2)<tol)&(t>-0.2)&(t<1.2)   # cały pas szarości między kratkami (też rozmyte brzegi kratek)
    lab,_=ndimage.label(m); brz=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    al=(~np.isin(lab,list(brz))).astype(np.float32)
    al=ndimage.binary_opening(al>0.5,iterations=2).astype(np.float32)   # bez okruchów JPEG na kratce
    al=ndimage.gaussian_filter(al,1.0); al=np.clip((al-0.2)/0.6,0,1)
    return np.dstack([a,al*255]).astype(np.uint8)
TUSZ={'vfx-atak-specjalny','vfx-ladowanie'}
rzedy=[];meta={}
for n,p,(kx,ky),nazwy in wej:
    if isinstance(p,list): kl=[tlo(f) for f in p]; ch,cw=kl[0].shape[:2]
    else:
        r=tusz(p,0.16 if n=='vfx-atak-specjalny' else 0.07) if n in TUSZ else szachownica(p) if n=='oboz-sen' else tlo(p,30,50) if n=='oboz-poslanie-bryla' else tlo(p);H,W,_=r.shape;cw,ch=W//kx,H//ky
        if n=='oboz-poslanie-bryla':   # brzeg cienia bez jasnej obwódki po szachownicy: półprzezroczyste piksele ciemne
            m=r[...,3]<235; r[m,:3]=np.minimum(r[m,:3],np.array([42,36,32],np.uint8))
        kl=[r[j*ch:(j+1)*ch,i*cw:(i+1)*cw].copy() for j in range(ky) for i in range(kx)]
        if n=='oboz-sen':   # v351: Najemnik w arkuszu snu przesuwa się o ~14 px na klatkę: wyrównać wszystkie klatki do wspólnego środka sylwetki
            sr=[np.argwhere(f[...,3]>128).mean(0) for f in kl]; cel=np.mean(sr,0); nowe=[]
            for f,c in zip(kl,sr):
                dy,dx=np.round(cel-c).astype(int); g=np.zeros_like(f); H2,W2=f.shape[:2]
                g[max(0,dy):H2+min(0,dy),max(0,dx):W2+min(0,dx)]=f[max(0,-dy):H2-max(0,dy),max(0,-dx):W2-max(0,dx)]; nowe.append(g)
            kl=nowe
        if n in TUSZ and kx>1:
            for f in kl: f[:14,:,3]=0;f[-14:,:,3]=0;f[:,:14,3]=0;f[:,-14:,3]=0
    grupy=[kl] if not nazwy else [kl] if len(nazwy)==1 else [kl[j*kx:(j+1)*kx] for j in range(ky)]
    for gi,g in enumerate(grupy):
        al=np.max([f[...,3] for f in g],0)>20
        ys=np.flatnonzero(al.any(1));xs=np.flatnonzero(al.any(0))
        y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
        if nazwy: # postać: wspólna podstawa, kadr symetryczny w poziomie
            m=max(cw//2-x0,x1-cw//2);x0,x1=max(0,cw//2-m),min(cw,cw//2+m)
        else:
            cy,cx=ch//2,cw//2;m=max(cy-y0,y1-cy);y0,y1=max(0,cy-m),min(ch,cy+m);m=max(cx-x0,x1-cx);x0,x1=max(0,cx-m),min(cw,cx+m)
        h=200 if n.startswith('oboz') and n!='oboz-poslanie-bryla' else 260 if n=='oboz-poslanie-bryla' else 384 if n in TUSZ else 256;s=h/(y1-y0);w=max(8,round((x1-x0)*s))
        fr=[Image.fromarray(f[y0:y1,x0:x1],'RGBA').resize((w,h),Image.LANCZOS) for f in g]
        rzedy.append(((nazwy[gi] if nazwy else n),fr,w,h))
SW=max(len(fr)*w for _,fr,w,h in rzedy);SH=sum(h+4 for *_,h in rzedy)
print(SW,SH)
ark=Image.new('RGBA',(SW,SH),(0,0,0,0));y=0;out={}
for n,fr,w,h in rzedy:
    for i,f in enumerate(fr): ark.paste(f,(i*w,y))
    out[n]=['pakiet-5',0,y,w*len(fr),h,len(fr)];y+=h+4
ark.save('/home/user/noc/grafika/vfx/pakiet-5.webp','WEBP',quality=88,method=6)
json.dump(out,open('p5.json','w'));print(json.dumps(out))
