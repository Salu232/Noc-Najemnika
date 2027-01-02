# v710: klatki → przycięte i ciasno ułożone arkusze grafika/kurhan/echo-<scena>.webp + spis gra/echa-klatki.js ([x, y, szer, wys, od lewej celi, od góry celi])
import numpy as np, json, sys, os
from PIL import Image
from pozy import S
G='/home/user/noc/grafika/kurhan/'; SC={'jezioro':['jezioro'],'brama':['brama'],'kosciol':['kosciol'],'rynek':['rynekC','rynekB','rynekD','rynekP'],'chata':['chata']}
def uloz(kl,szer=2048):
    pr=[k.getbbox() or (0,0,1,1) for k in kl]; kol=sorted(range(len(kl)),key=lambda i:-(pr[i][3]-pr[i][1])); x=y=h=0; poz=[None]*len(kl)
    for i in kol:
        w,hh=pr[i][2]-pr[i][0]+2,pr[i][3]-pr[i][1]+2
        if x+w>szer: x,y,h=0,y+h,0
        poz[i]=(x,y); x+=w; h=max(h,hh)
    o=Image.new('RGBA',(szer,y+h))
    for i,k in enumerate(kl): o.paste(k.crop(pr[i]),poz[i])
    return o,[[*poz[i],pr[i][2]-pr[i][0],pr[i][3]-pr[i][1],pr[i][0],pr[i][1]] for i in range(len(kl))]
def czysc(k): a=np.asarray(k).copy(); a[a[...,3]<10]=0; return Image.fromarray(a)
stary=S+'/upadek.webp'; A=Image.open(stary).convert('RGBA'); SP={'mlyn':({},[czysc(A.crop((i%10*330,i//10*320,i%10*330+330,i//10*320+320))) for i in range(76)])}
for n,pl in SC.items():
    kl=[]; sp={}
    for p in pl:
        z=np.load(f'{S}/k_{p}.npz')
        for k in z.files: sp[k if n!='rynek' or k not in sp else k]=[len(kl),len(z[k])]; kl+=[czysc(Image.fromarray(q)) for q in z[k]]
    SP[n]=(sp,kl)
js=['// v710: robione przez narzedzia/echa/atlas.py, nie poprawiać ręcznie. klatki: [x, y, szer, wys w arkuszu, przesunięcie w celi 330×320]; ciagi: nazwa → [pierwsza klatka, ile].','export const ARKUSZE = {']
for n,(sp,kl) in SP.items(): o,r=uloz(kl); o.save(f'{G}echo-{n}.webp',quality=86,method=4); print(n,len(kl),o.size,os.path.getsize(f'{G}echo-{n}.webp')//1024,'KB'); js.append(f"  {n}: {{ ciagi: {json.dumps(sp)}, klatki: {json.dumps(r,separators=(',',':'))} }},")
open('/home/user/noc/gra/echa-klatki.js','w').write('\n'.join(js+['};',''])); 
