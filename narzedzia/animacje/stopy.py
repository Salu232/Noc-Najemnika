# Miara do planu animacji (25.12): ile stopy skaczą w pionie między klatkami i czy pętla chodu się domyka. Niczego nie zmienia.
# python3 stopy.py <eks.json z klatki-wrogow.js>. dół: rozrzut najniższego punktu sylwetki względem kotwicy (jednostki świata); szew: różnica ostatnia→pierwsza podzielona przez średnią między sąsiadami (1 = bez szwu)
import json,sys,os,numpy as np
from PIL import Image
W=json.load(open(sys.argv[1]))['W']; G='/home/user/noc/grafika/'
for n,w in W.items():
    p=G+n+'.webp'
    if not os.path.exists(p): print(n,'brak obrazu'); continue
    A=np.asarray(Image.open(p).convert('RGBA'))[...,3]; K=w['KLATKI']; sk=w['SKALA']; wyn=[]
    for an,l in w['ANIMACJE'].items():
        if not an.startswith('chod'): continue
        dol=[];pl=[]
        for k in l:
            q=K[k]; x,y,ww,h=[int(q[i]) for i in ('x','y','w','h')]; m=A[y:y+h,x:x+ww]>110; r=np.where(m.sum(1)>2)[0]; dol.append((r[-1]+1-q['ay']*h)*sk)
            c=np.zeros((420,520),bool); ox=int(260-q['ax']*ww); oy=int(390-q['ay']*h); a0,b0=max(0,oy),max(0,ox); a1,b1=min(420,oy+h),min(520,ox+ww); c[a0:a1,b0:b1]=m[a0-oy:a1-oy,b0-ox:b1-ox]; pl.append(c)
        d=[np.logical_xor(pl[i],pl[(i+1)%len(pl)]).sum() for i in range(len(pl))]; wyn.append(f"{an}: {len(l)} kl., dół {max(dol)-min(dol):.1f}, szew {d[-1]/(np.mean(d[:-1])+1):.2f}")
    print(n,'|',' ; '.join(wyn))
