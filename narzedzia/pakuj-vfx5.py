import sys,json,numpy as np;sys.path.insert(0,'.');from tlo import tlo;from PIL import Image
U='/mnt/user-data/uploads/sal/';K=U+'gify/KOMPLET VFX WALKI (STYL BERSERK)/'
wej=[('vfx-atak-specjalny',U+'grafika gemini/vfx_atak_specjalny_sheet (2).jpg',(2,2),None),
 ('vfx-ciecie',K+'vfx_ciecie_01.jpg',(5,1),None),('vfx-mocny-atak',K+'vfx_mocny_atak_01.jpg',(6,1),None),
 ('vfx-parowanie',K+'vfx_parowanie_01.jpg',(5,1),None),('vfx-szarza',K+'vfx_szarza_0.jpg',(5,1),None),
 ('vfx-trafienie-krew',K+'vfx_trafienie_krew_01.jpg',(5,1),None),('vfx-wir',K+'vfx_wir_01.jpg',(5,1),None),
 ('bohater-eksploracja',U+'grafika gemini/Paczka 5/bohater_eksploracja_sheet.jpg',(4,4),['bohater-eks-bok','bohater-eks-gora','bohater-eks-dol','bohater-eks-idle'])]
P4=U+'grafika gemini/Paczkę 4 (Obóz, Wędrowiec i Posłanie)/'
wej+=[('oboz-sen',P4+'bohater_sen_poslanie_01.jpg',(4,1),None),('oboz-poslanie',P4+'poslanie_rozkladanie_01.jpg',(5,1),None),
 ('oboz-kociolek',P4+'oboz_kociolek_zar_01.png',(1,1),['oboz-kociolek']),('oboz-pien',P4+'oboz_pien_topor_01.png',(1,1),['oboz-pien']),
 ('oboz-wedrowiec-siedzi',[__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/wk/f%02d.png'%i for i in range(1,7)],(6,1),['oboz-wedrowiec-siedzi'])]
rzedy=[];meta={}
for n,p,(kx,ky),nazwy in wej:
    if isinstance(p,list): kl=[tlo(f) for f in p]; ch,cw=kl[0].shape[:2]
    else:
        r=tlo(p);H,W,_=r.shape;cw,ch=W//kx,H//ky
        kl=[r[j*ch:(j+1)*ch,i*cw:(i+1)*cw] for j in range(ky) for i in range(kx)]
    grupy=[kl] if not nazwy else [kl] if len(nazwy)==1 else [kl[j*kx:(j+1)*kx] for j in range(ky)]
    for gi,g in enumerate(grupy):
        al=np.max([f[...,3] for f in g],0)>20
        ys=np.flatnonzero(al.any(1));xs=np.flatnonzero(al.any(0))
        y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
        if nazwy: # postać: wspólna podstawa, kadr symetryczny w poziomie
            m=max(cw//2-x0,x1-cw//2);x0,x1=max(0,cw//2-m),min(cw,cw//2+m)
        else:
            cy,cx=ch//2,cw//2;m=max(cy-y0,y1-cy);y0,y1=max(0,cy-m),min(ch,cy+m);m=max(cx-x0,x1-cx);x0,x1=max(0,cx-m),min(cw,cx+m)
        h=200 if n.startswith('oboz') else 256;s=h/(y1-y0);w=max(8,round((x1-x0)*s))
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
